import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Icon from "react-native-vector-icons/FontAwesome";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ProfileScreen from "../Screens/ProfileScreen";
import MyCourseScreen from "../Screens/MyCourseScreen";

import UploadCourseScreen from "../Screens/UploadCourseScreen"; // Import the UploadCourseScreen
import { PRIMARY } from "../Utils/Colors";
import HomeScreen from "../Screens/HomeScreen";
import BrainyBotScreen from "../Screens/BrainyBotScreen";
const Tab = createBottomTabNavigator();

export default function TabNavigation({ route }) {
  const { userRole } = route.params;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: PRIMARY,
        tabBarInactiveTintColor: "gray",
      }}
    >
      <Tab.Screen
        name="HomeScreen"
        component={HomeScreen}
        options={{
          tabBarLabel: "Home",
          tabBarIcon: ({ color, size }) => (
            <Icon name="home" color={color} size={size} />
          ),
        }}
      />

      <Tab.Screen
        name="BrainyBotScreen"
        component={BrainyBotScreen}
        options={{
          tabBarLabel: "BrainyBot",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="robot" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="MyCourseScreen"
        component={MyCourseScreen}
        options={{
          tabBarLabel: "My Courses",
          tabBarIcon: ({ color, size }) => (
            <Icon name="book" color={color} size={size} />
          ),
        }}
      />
      {userRole === "teacher" ? (
        <Tab.Screen
          name="UploadCourseScreen"
          component={UploadCourseScreen}
          options={{
            tabBarLabel: "Upload Course",
            tabBarIcon: ({ color, size }) => (
              <Icon name="upload" color={color} size={size} />
            ),
          }}
        />
      ) : null}
      <Tab.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Icon name="user" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
