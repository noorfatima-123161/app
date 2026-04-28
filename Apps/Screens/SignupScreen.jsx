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
import { RadioButton } from "react-native-paper";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { Feather } from "@expo/vector-icons";
import { doc, setDoc } from "firebase/firestore";
import { useNavigation } from "@react-navigation/native";
import { auth, firestore } from "../../firebaseConfig"; // ✅ Correct Firebase import
import Colors from "../Utils/Colors";

export default function SignupScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("student");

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

  // Email Signup
  const handleEmailSignup = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      await setDoc(doc(firestore, "users", user.uid), {
        name,
        email: user.email,
        role,
      });
    } catch (error) {
      Alert.alert("Signup Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.header, { opacity, transform: [{ translateY }] }]}
      >
        <Text style={styles.title}>Sign Up</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.inputContainer,
          { opacity, transform: [{ translateY }] },
        ]}
      >
        {/* Name Input */}
        <TextInput
          style={styles.input}
          placeholder="Name"
          value={name}
          onChangeText={setName}
        />

        {/* Email Input */}
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* Password Input with Eye */}
        <View style={styles.passwordInputWrapper}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!passwordVisible}
          />
          <Feather
            name={passwordVisible ? "eye" : "eye-off"}
            size={20}
            color="#888"
            onPress={() => setPasswordVisible(!passwordVisible)}
          />
        </View>

        {/* Confirm Password Input with Eye */}
        <View style={styles.passwordInputWrapper}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!confirmPasswordVisible}
          />
          <Feather
            name={confirmPasswordVisible ? "eye" : "eye-off"}
            size={20}
            color="#888"
            onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
          />
        </View>

        {/* Role Selection */}
        <View style={styles.radioContainer}>
          <Text style={styles.radioLabel}>Role:</Text>
          <RadioButton.Group
            onValueChange={(newValue) => setRole(newValue)}
            value={role}
          >
            <RadioButton.Item label="Student" value="student" />
            <RadioButton.Item label="Teacher" value="teacher" />
          </RadioButton.Group>
        </View>

        {/* Sign Up with Email Button */}
        <TouchableOpacity onPress={handleEmailSignup} style={styles.button}>
          <Text style={styles.buttonText}>Sign Up with Email</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate("LoginScreen")}
          style={styles.linkButton}
        >
          <Text style={styles.linkButtonText}>
            Already have an account? Log In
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
    padding: 20,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: Colors.PRIMARY,
  },
  inputContainer: {
    width: "100%",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginVertical: 10,
    fontSize: 16,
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

  passwordInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
  },

  radioContainer: {
    width: "100%",
    marginVertical: 10,
  },
  radioLabel: {
    fontSize: 16,
    marginBottom: 10,
  },
  button: {
    width: "100%",
    padding: 15,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 8,
    marginVertical: 10,
    alignItems: "center",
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
  },
});
