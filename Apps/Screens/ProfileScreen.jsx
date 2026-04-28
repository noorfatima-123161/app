import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
  Modal,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { auth, firestore } from "../../firebaseConfig";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import {
  updateEmail,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import Colors from "../Utils/Colors";

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState({});
  const [imageUrl, setImageUrl] = useState(null);
  const [editingField, setEditingField] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalValue, setModalValue] = useState("");
  const [currentField, setCurrentField] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [imageModalVisible, setImageModalVisible] = useState(false);

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser) return;

    const userDocRef = doc(firestore, "users", currentUser.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        setImageUrl(data.imageUrl);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleImagePicker = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      alert("Permission to access camera roll is required!");
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!pickerResult.canceled) {
      const selectedUri = pickerResult.assets[0].uri;
      setImageUrl(selectedUri);

      // update Firestore
      const userDocRef = doc(firestore, "users", currentUser.uid);
      await updateDoc(userDocRef, {
        imageUrl: selectedUri,
      });
    }
  };

  const handleEditField = (field) => {
    setCurrentField(field);
    setModalValue(userData[field] || "");
    setModalVisible(true);
  };

  const handleSaveField = async () => {
    try {
      if (currentField === "password") {
        const user = auth.currentUser;

        if (!showNewPassword) {
          // Step 1: Verify current password
          const credential = EmailAuthProvider.credential(
            user.email,
            modalValue
          );
          await reauthenticateWithCredential(user, credential);
          setShowNewPassword(true);
          setModalValue(""); // Clear old password input
        } else {
          // Step 2: Update to new password
          await updatePassword(user, newPassword);
          alert("Password updated successfully!");
          resetModalState();
          setModalVisible(false);
        }
      } else {
        // Handle other fields like name/email
        const userDocRef = doc(firestore, "users", auth.currentUser.uid);
        await updateDoc(userDocRef, { [currentField]: modalValue });

        if (currentField === "email") {
          await updateEmail(auth.currentUser, modalValue);
        }

        alert(`${currentField} updated successfully!`);
        resetModalState();
        setModalVisible(false);
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };
  const resetModalState = () => {
    setModalValue("");
    setNewPassword("");
    setShowNewPassword(false);
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (error) {
      Alert.alert("Error", "Failed to logout");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Profile</Text>

        <TouchableOpacity onPress={() => setImageModalVisible(true)}>
          <Image
            source={{ uri: imageUrl || "https://via.placeholder.com/150" }}
            style={styles.profileImage}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleImagePicker}>
          <Text style={styles.changePhotoText}>Change Profile Picture</Text>
        </TouchableOpacity>

        {/* Name */}
        <View style={styles.infoRow}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{userData.name}</Text>
          <TouchableOpacity onPress={() => handleEditField("name")}>
            <Text style={styles.changeText}>Change</Text>
          </TouchableOpacity>
        </View>

        {/* Email */}
        <View style={styles.infoRow}>
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{currentUser?.email}</Text>
          <TouchableOpacity onPress={() => handleEditField("email")}>
            <Text style={styles.changeText}>Change</Text>
          </TouchableOpacity>
        </View>

        {/* Password */}
        <View style={styles.infoRow}>
          <Text style={styles.label}>Password:</Text>
          <Text style={styles.value}>••••••••</Text>
          <TouchableOpacity onPress={() => handleEditField("password")}>
            <Text style={styles.changeText}>Change</Text>
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* Edit Modal */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => {
            setModalVisible(false);
            resetModalState();
          }}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {currentField === "password"
                  ? showNewPassword
                    ? "Enter New Password"
                    : "Verify Current Password"
                  : `Change ${
                      currentField === "name" ? "Username" : currentField
                    }`}
              </Text>

              {currentField === "password" ? (
                <>
                  {!showNewPassword ? (
                    <TextInput
                      style={styles.modalInput}
                      value={modalValue}
                      onChangeText={setModalValue}
                      placeholder="Enter current password"
                      secureTextEntry
                    />
                  ) : (
                    <TextInput
                      style={styles.modalInput}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      placeholder="Enter new password"
                      secureTextEntry
                    />
                  )}
                </>
              ) : (
                <TextInput
                  style={styles.modalInput}
                  value={modalValue}
                  onChangeText={setModalValue}
                  placeholder={`Enter new ${currentField}`}
                />
              )}

              <View style={styles.modalButtons}>
                <TouchableOpacity onPress={handleSaveField}>
                  <Text style={styles.modalSave}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    resetModalState();
                  }}
                >
                  <Text style={styles.modalCancel}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        <Modal
          visible={imageModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setImageModalVisible(false)}
        >
          <View style={styles.fullscreenContainer}>
            <TouchableOpacity
              style={styles.fullscreenBackground}
              onPress={() => setImageModalVisible(false)}
              activeOpacity={1}
            >
              <Image
                source={{ uri: imageUrl || "https://via.placeholder.com/150" }}
                style={styles.fullscreenImage}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setImageModalVisible(false)}
            >
              <Text style={styles.cancelText}>Close</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flexGrow: 1,

    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: Colors.PRIMARY,
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "left",
    padding: 25,
    color: "#fff",
  },
  profileImage: {
    marginTop: 20,
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: "center",
  },
  changePhotoText: {
    textAlign: "center",
    color: "#007bff",
    marginTop: 8,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    flexWrap: "wrap",
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  label: {
    fontWeight: "bold",
    width: 90,
    fontSize: 16,
  },
  value: {
    flex: 1,
    color: "#333",
    fontSize: 16,
  },
  changeText: {
    color: "#007bff",
  },
  logoutButton: {
    backgroundColor: "#ff3b30",
    padding: 12,
    marginTop: 40,
    marginHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
  },
  logoutText: {
    color: "#fff",
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalSave: {
    color: "#28a745",
    fontWeight: "bold",
  },
  modalCancel: {
    color: "#dc3545",
    fontWeight: "bold",
  },
  fullscreenContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
    justifyContent: "center",
    alignItems: "center",
  },

  fullscreenBackground: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  fullscreenImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },

  cancelButton: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    elevation: 5,
  },

  cancelText: {
    color: "#333",
    fontWeight: "bold",
    fontSize: 16,
  },
});
