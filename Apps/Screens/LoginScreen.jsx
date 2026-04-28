import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigation } from "@react-navigation/native";
import { auth, firestore } from "../../firebaseConfig"; // ✅ use shared config
import Colors from "../Utils/Colors";
import { Feather } from "@expo/vector-icons";

export default function LoginScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);

  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    Animated.timing(translateY, {
      toValue: 0,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password.");
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      // (Optional) fetch role from Firestore
      const docRef = doc(firestore, "users", user.uid);
      const userDoc = await getDoc(docRef);

      if (userDoc.exists()) {
        const role = userDoc.data().role;
        Alert.alert("Success", `Welcome back, ${role}!`);

        // Navigate based on role
        // navigation.navigate("HomeScreen"); // Or different screen based on role
      } else {
        Alert.alert("Error", "User data not found.");
      }
    } catch (error) {
      Alert.alert("Login Failed enter valid credentials");
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.header, { opacity, transform: [{ translateY }] }]}
      >
        <Text style={styles.headerText}>Login</Text>
      </Animated.View>
      <Animated.View
        style={[
          styles.inputContainer,
          { opacity, transform: [{ translateY }] },
        ]}
      >
        <View style={styles.passwordInputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        <View style={styles.passwordInputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!passwordVisible}
          />
          <Feather
            name={passwordVisible ? "eye" : "eye-off"}
            size={20}
            color="#888"
            style={styles.eyeIcon}
            onPress={() => setPasswordVisible(!passwordVisible)}
          />
        </View>

        <TouchableOpacity onPress={handleLogin} style={styles.button}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate("SignupScreen")}
          style={styles.linkButton}
        >
          <Text style={styles.linkButtonText}>
            Don't have an account? SignUp
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.BACKGROUND,
  },
  header: {
    marginBottom: 40,
  },
  headerText: {
    fontSize: 32,
    fontWeight: "bold",
    color: Colors.PRIMARY,
  },
  inputContainer: {
    width: "80%",
  },
  input: {
    width: "100%",
    padding: 15,
    marginVertical: 10,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: Colors.PRIMARY,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  linkButtonText: {
    color: "#0000FF",
    fontSize: 16,
    textAlign: "center",
    marginTop: 10,
  },
  passwordInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginVertical: 10,
  },

  input: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
  },

  eyeIcon: {
    padding: 5,
  },
});
