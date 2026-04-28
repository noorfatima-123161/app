import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { collection, query, where, getDocs } from "firebase/firestore";
import { firestore } from "../../firebaseConfig";
import Colors from "../Utils/Colors";
import { Ionicons } from "@expo/vector-icons";

export default function CategoryCoursesScreen({ route, navigation }) {
  const { categoryId, categoryName } = route.params;
  const [courses, setCourses] = useState([]);
  const paddedCourses = [...courses];
  if (courses.length % 2 !== 0) {
    paddedCourses.push({ id: "dummy", isPlaceholder: true });
  }

  useEffect(() => {
    const fetchCategoryCourses = async () => {
      try {
        const q = query(
          collection(firestore, "courses"),
          where("categoryId", "==", categoryName)
        );
        const snapshot = await getDocs(q);
        const courseList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCourses(courseList);
      } catch (err) {
        console.error("Error fetching category courses:", err);
      }
    };

    fetchCategoryCourses();
  }, [categoryId]);

  const renderCourse = ({ item }) => {
    if (item.isPlaceholder) {
      return <View style={{ flex: 1, margin: 8 }} />;
    }

    return (
      <TouchableOpacity
        style={styles.courseTile}
        onPress={() => navigation.navigate("CourseDetail", { course: item })}
      >
        <Image source={{ uri: item.banner }} style={styles.courseImage} />
        <Text style={styles.courseTitle}>{item.name}</Text>
        {item.averageRating ? (
          <Text style={styles.rating}>⭐ {item.averageRating.toFixed(1)}</Text>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack("TabNavigation")}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.header}>{categoryName} Courses</Text>
      </View>

      {courses.length === 0 ? (
        <Text style={styles.noCoursesText}>
          You are not enrolled in any courses.
        </Text>
      ) : (
        <FlatList
          key={"2-columns"}
          data={paddedCourses}
          keyExtractor={(item) => item.id}
          renderItem={renderCourse}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={{ justifyContent: "space-between" }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },

  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: Colors.PRIMARY,
    padding: 25,
  },

  header: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 10,
  },
  list: {
    paddingHorizontal: 10,
  },
  courseTile: {
    flex: 1,
    margin: 8,
    backgroundColor: "#F6F0FD",
    borderRadius: 8,
    overflow: "hidden",
  },

  courseImage: {
    width: "100%",
    height: 120,
    borderRadius: 8,
  },
  courseTitle: {
    fontSize: 18,

    fontWeight: "600",
    marginVertical: 8,
    paddingHorizontal: 5,
  },
  rating: {
    fontSize: 16,
    color: "#444",
    paddingHorizontal: 5,
    marginBottom: 10,
  },
  noCoursesText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "gray",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
