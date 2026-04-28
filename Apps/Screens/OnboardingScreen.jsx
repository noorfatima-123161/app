import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
} from "react-native";
import Colors from "../Utils/Colors";

export default function OnboardingScreen({ onComplete }) {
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

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Animated.Image
        source={require("./../../assets/Nerd-amico.png")}
        style={[styles.image, { opacity, transform: [{ translateY }] }]}
      />
      <Animated.View
        style={[styles.content, { opacity, transform: [{ translateY }] }]}
      >
        <Text style={styles.title}>Welcome To</Text>
        <Text style={styles.appName}>Taleem Connect</Text>
        <Text style={styles.description}>
          Your ultimate platform for online learning and education. Join us to
          explore a wide range of courses and resources.
        </Text>
        <TouchableOpacity onPress={onComplete} style={styles.button}>
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: Colors.BACKGROUND,
  },
  image: {
    width: 300,
    height: 300,
    marginBottom: 20,
  },
  content: {
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.PRIMARY,
  },
  appName: {
    fontSize: 32,
    fontWeight: "bold",
    color: Colors.PRIMARY,
    marginVertical: 10,
  },
  description: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  button: {
    backgroundColor: Colors.PRIMARY,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    width: "80%",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
