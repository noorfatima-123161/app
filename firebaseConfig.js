import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";

// Firebase configuration object
const firebaseConfig = {
  apiKey: "AIzaSyDjgmvMVE8tHcQQJCPqTqS_qXxaOehgNsU", // From your google-services.json
  authDomain: "reacttcf-46a93.firebaseapp.com", // Derived from your project_id in google-services.json
  projectId: "reacttcf-46a93", // Your Firebase project ID
  storageBucket: "reacttcf-46a93.appspot.com", // From your google-services.json
  messagingSenderId: "997854212615", // From your google-services.json
  appId: "1:997854212615:android:43eacede5bf6b820ad70a2", // From your google-services.json// The app id associated with your Firebase project
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

const firestore = getFirestore(app);

export { auth, firestore };
