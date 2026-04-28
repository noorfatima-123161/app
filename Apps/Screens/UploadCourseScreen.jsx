import React, { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  SafeAreaView,
  Modal,
  FlatList,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  Timestamp,
} from "firebase/firestore";

import Colors from "../Utils/Colors";

export default function UploadCourseScreen({ navigation }) {
  const [banner, setBanner] = useState(null);
  const [courseName, setCourseName] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCategoryName, setSelectedCategoryName] =
    useState("Select a category");
  const [authorName, setAuthorName] = useState("");
  const [totalChapters, setTotalChapters] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [chapters, setChapters] = useState([]);

  const firestore = getFirestore();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const querySnapshot = await getDocs(collection(firestore, "Category"));
        const categoriesData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          name: doc.data().name,
        }));
        setCategories(categoriesData);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const handleImagePicker = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Permission to access media library is required!"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setBanner(result.assets[0].uri);
    }
  };

  const handleAddChapter = () => {
    setChapters([
      ...chapters,
      {
        chapterName: "",
        chapterNumber: "",
        chapterDescription: "",
        chapterYoutubeUrl: "",
      },
    ]);
  };

  const isValidYouTubeUrl = (url) => {
    const regex = /^(https?\:\/\/)?(www\.youtube\.com|youtu\.be)\/.+$/;
    return regex.test(url);
  };

  const handleChapterChange = (index, field, value) => {
    const newChapters = [...chapters];

    // Validate only the YouTube URL field
    if (field === "chapterYoutubeUrl") {
      if (value.trim() !== "" && !isValidYouTubeUrl(value)) {
        Alert.alert("Invalid URL", "Please enter a valid YouTube video link.");
        return;
      }
    }

    newChapters[index][field] = value;
    setChapters(newChapters);
  };

  const handleUploadCourse = async () => {
    const lastChapter = chapters[chapters.length - 1];
    try {
      await addDoc(collection(firestore, "chapters"), {
        ...lastChapter,
        courseName,
        createdAt: new Date(),
      });
      Alert.alert("Success", "Chapter saved successfully!");
    } catch (error) {
      console.error("Error uploading chapter:", error);
      Alert.alert("Error", `Failed to save chapter: ${error.message}`);
    }

    if (chapters.length !== parseInt(totalChapters, 10)) {
      Alert.alert(
        "Error",
        `The number of chapters added (${chapters.length}) does not match the total chapters (${totalChapters}).`
      );
      return;
    }
    try {
      console.log("Uploading course with data:", {
        name: courseName,
        description,
        authorName,
        totalChapters: parseInt(totalChapters, 10),
        banner,
        categoryId: selectedCategory,
        chapters,
        createdAt: Timestamp.now(),
      });

      await addDoc(collection(firestore, "courses"), {
        name: courseName,
        description,
        authorName,
        totalChapters: parseInt(totalChapters, 10),
        banner,
        categoryId: selectedCategory,
        chapters,
        createdAt: Timestamp.now(),
      });

      Alert.alert("Success", "Course uploaded successfully!");
      navigation.navigate("HomeScreen");
    } catch (error) {
      console.error("Error uploading course:", error);
      Alert.alert("Error", "Failed to upload course. Please try again.");
    }
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={() => {
        setSelectedCategory(item.id);
        setSelectedCategoryName(item.name);
        setModalVisible(false);
      }}
    >
      <Text style={styles.categoryItemText}>{item.name}</Text>
    </TouchableOpacity>
  );

  const isUploadDisabled = () => {
    if (
      !courseName ||
      !description ||
      !selectedCategory ||
      !authorName ||
      !totalChapters ||
      chapters.length !== parseInt(totalChapters, 10)
    ) {
      return true;
    }

    for (const chapter of chapters) {
      if (
        !chapter.chapterName ||
        !chapter.chapterNumber ||
        !chapter.chapterDescription ||
        !chapter.chapterYoutubeUrl
      ) {
        return true;
      }
    }
    return false;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20} // adjust if header exists
      >
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Add New Course</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.bannerContainer}>
              <View style={styles.bannerFrame}>
                {banner ? (
                  <Image source={{ uri: banner }} style={styles.bannerImage} />
                ) : (
                  <Text style={styles.placeholderText}>No Banner Uploaded</Text>
                )}
              </View>
              <TouchableOpacity
                onPress={handleImagePicker}
                style={styles.imagePicker}
              >
                <Text style={styles.imagePickerText}>
                  {banner ? "Change Banner" : "Upload Banner"}
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Course Name"
              value={courseName}
              onChangeText={setCourseName}
            />

            <TextInput
              style={styles.input}
              placeholder="Description"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <TouchableOpacity
              style={styles.categoryPicker}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.categoryPickerText}>
                {selectedCategoryName}
              </Text>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Author Name"
              value={authorName}
              onChangeText={setAuthorName}
            />

            <TextInput
              style={styles.input}
              placeholder="Total Chapters"
              value={totalChapters}
              onChangeText={setTotalChapters}
              keyboardType="numeric"
            />
            {chapters.length < parseInt(totalChapters, 10) && (
              <TouchableOpacity
                onPress={handleAddChapter}
                style={styles.addButton}
              >
                <Text style={styles.addButtonText}>Add Chapter</Text>
              </TouchableOpacity>
            )}
            {chapters.map((chapter, index) => (
              <View key={index} style={styles.chapterContainer}>
                <Text style={styles.chapterTitle}>Chapter {index + 1}</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Chapter Name"
                  value={chapter.chapterName}
                  onChangeText={(value) =>
                    handleChapterChange(index, "chapterName", value)
                  }
                />
                <TextInput
                  style={styles.input}
                  placeholder="Chapter Number"
                  value={chapter.chapterNumber}
                  onChangeText={(value) =>
                    handleChapterChange(index, "chapterNumber", value)
                  }
                  keyboardType="numeric"
                />
                <TextInput
                  style={styles.input}
                  placeholder="Chapter Description"
                  value={chapter.chapterDescription}
                  onChangeText={(value) =>
                    handleChapterChange(index, "chapterDescription", value)
                  }
                  multiline
                />
                <TextInput
                  style={styles.input}
                  placeholder="Chapter YouTube URL"
                  value={chapter.chapterYoutubeUrl}
                  onChangeText={(value) =>
                    handleChapterChange(index, "chapterYoutubeUrl", value)
                  }
                />
              </View>
            ))}

            <TouchableOpacity
              onPress={handleUploadCourse}
              style={[
                styles.uploadButton,
                isUploadDisabled() && { backgroundColor: "#ccc" },
              ]}
              disabled={isUploadDisabled()}
            >
              <Text style={styles.uploadButtonText}>Upload Course</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <FlatList
                data={categories}
                renderItem={renderCategoryItem}
                keyExtractor={(item) => item.id}
              />
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
  },
  header: {
    marginBottom: 20,
    backgroundColor: Colors.PRIMARY,
    padding: 30,
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  content: {
    padding: 20,
    marginTop: 30,
  },
  bannerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  bannerFrame: {
    width: 150,
    height: 150,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
  },
  bannerImage: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  placeholderText: {
    color: "#ccc",
    fontSize: 16,
  },
  input: {
    width: "100%",
    padding: 12,
    marginVertical: 10,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#ccc",
  },
  categoryPicker: {
    width: "100%",
    padding: 12,
    marginVertical: 10,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#ccc",
    justifyContent: "center",
  },
  categoryPickerText: {
    fontSize: 16,
    color: "#000",
  },
  imagePicker: {
    backgroundColor: Colors.PRIMARY,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    width: "40%",
  },
  imagePickerText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  chapterContainer: {
    marginBottom: 20,
  },
  chapterTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  saveButton: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  addButton: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  uploadButton: {
    backgroundColor: "#ff3b30",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  uploadButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 20,
    alignItems: "center",
  },
  categoryItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    width: "100%",
  },
  categoryItemText: {
    fontSize: 16,
  },
  closeButton: {
    marginTop: 20,
    backgroundColor: Colors.PRIMARY,
    padding: 10,
    borderRadius: 8,
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
