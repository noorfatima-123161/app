import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

// Screens
import LoginScreen from "./Apps/Screens/LoginScreen";
import SignupScreen from "./Apps/Screens/SignupScreen";
import UploadCourseScreen from "./Apps/Screens/UploadCourseScreen";
import TabNavigation from "./Apps/Navigations/TabNavigation";
import CourseDetailScreen from "./Apps/Screens/CourseDetailScreen";
import ChapterDetailScreen from "./Apps/Screens/ChapterDetailScreen";
import OnboardingScreen from "./Apps/Screens/OnboardingScreen";
import CategoryCoursesScreen from "./Apps/Screens/CategoryCoursesScreen";
import HomeScreen from "./Apps/Screens/HomeScreen";

// Firebase config
import { auth, firestore } from "./firebaseConfig";

const Stack = createStackNavigator();

export default function App() {
  const [userRole, setUserRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          const userDoc = await getDoc(doc(firestore, "users", user.uid));
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role);
            setIsAuthenticated(true);
          }
        } else {
          setIsAuthenticated(false);
          setUserRole(null);
        }
      } catch (error) {
        console.error("Error during auth state check:", error);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleOnboardingComplete = () => {
    setIsOnboardingCompleted(true);
  };

  const AuthStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen name="SignupScreen" component={SignupScreen} />
    </Stack.Navigator>
  );

  const AppStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="TabNavigation"
        component={TabNavigation}
        initialParams={{ userRole }}
      />
      <Stack.Screen name="UploadCourseScreen" component={UploadCourseScreen} />
      <Stack.Screen name="CourseDetail" component={CourseDetailScreen} />
      <Stack.Screen name="ChapterDetail" component={ChapterDetailScreen} />
      <Stack.Screen name="CategoryCourses" component={CategoryCoursesScreen} />
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
    </Stack.Navigator>
  );

  if (isLoading) return null; // or loading screen

  return (
    <NavigationContainer>
      {!isOnboardingCompleted ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Onboarding">
            {(props) => (
              <OnboardingScreen
                {...props}
                onComplete={handleOnboardingComplete}
              />
            )}
          </Stack.Screen>
        </Stack.Navigator>
      ) : isAuthenticated ? (
        <AppStack />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}
