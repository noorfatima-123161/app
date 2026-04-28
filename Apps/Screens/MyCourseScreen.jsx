import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import { auth, firestore } from "../../firebaseConfig";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import Colors from "../Utils/Colors";

export default function MyCourseScreen({ navigation }) {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const paddedEnrolledCourses = [...enrolledCourses];
  if (paddedEnrolledCourses.length % 2 !== 0) {
    paddedEnrolledCourses.push({ id: "dummy", isPlaceholder: true });
  }

  useEffect(() => {
    const fetchEnrolledCourses = async () => {
      const userId = auth.currentUser?.uid;
      if (!userId) return;

      try {
        const enrollmentSnapshot = await getDocs(
          collection(firestore, "users", userId, "enrollments")
        );

        const coursePromises = enrollmentSnapshot.docs.map(async (docSnap) => {
          const courseId = docSnap.id;
          const courseRef = doc(firestore, "courses", courseId);
          const courseDoc = await getDoc(courseRef);
          return {
            id: courseDoc.id,
            ...courseDoc.data(),
          };
        });

        const courseList = await Promise.all(coursePromises);
        setEnrolledCourses(courseList);
      } catch (error) {
        console.error("Error fetching enrolled courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrolledCourses();
  }, []);

  const renderCourseTile = ({ item }) => {
    if (item.isPlaceholder) {
      return <View style={{ flex: 1, margin: 8 }} />; // Empty space filler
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

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={Colors.PRIMARY} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.header}>My Courses</Text>

      {enrolledCourses.length === 0 ? (
        <Text style={styles.noCoursesText}>
          You are not enrolled in any courses.
        </Text>
      ) : (
        <FlatList
          key={"2-columns"}
          data={paddedEnrolledCourses}
          keyExtractor={(item) => item.id}
          renderItem={renderCourseTile}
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

  header: {
    padding: 25,
    fontWeight: "bold",
    fontSize: 20,
    color: "#fff",
    marginBottom: 20,
    backgroundColor: Colors.PRIMARY,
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
