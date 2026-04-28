import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { doc, onSnapshot, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, firestore } from "../../firebaseConfig";

const { width } = Dimensions.get("window");

export default function CourseDetailScreen({ route }) {
  const { course } = route.params;
  const navigation = useNavigation();

  const [completedChapters, setCompletedChapters] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [rating, setRating] = useState(0);
  const totalChapters = course.chapters?.length || 0;
  const completedCount = completedChapters.length;
  const progressPercentage =
    totalChapters > 0 ? (completedCount / totalChapters) * 100 : 0;

  useEffect(() => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    const progressRef = doc(
      firestore,
      "users",
      userId,
      "completedChapters",
      course.id
    );

    const unsubscribe = onSnapshot(progressRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const completed = Object.keys(data).filter((key) => data[key] === true);
        setCompletedChapters(completed);
      } else {
        setCompletedChapters([]);
      }
    });

    return () => unsubscribe(); // Clean up listener on unmount
  }, []);
  useEffect(() => {
    const checkEnrollment = async () => {
      const userId = auth.currentUser?.uid;
      if (!userId || !course?.id) return;

      try {
        const enrollmentRef = doc(
          firestore,
          "users",
          userId,
          "enrollments",
          course.id
        );
        const docSnap = await getDoc(enrollmentRef);

        const enrolled = docSnap.exists();
        console.log("Enrolled status:", enrolled);
        setIsEnrolled(enrolled);

        if (enrolled) {
          const data = docSnap.data();
          if (data.rating) {
            setRating(data.rating);
          }
        }
      } catch (err) {
        console.error("Enrollment check failed:", err);
      }
    };

    checkEnrollment();
  }, [course?.id]);

  const handleEnroll = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    try {
      const enrollmentRef = doc(
        firestore,
        "users",
        userId,
        "enrollments",
        course.id
      );

      await setDoc(enrollmentRef, {
        courseId: course.id,
        enrolledAt: new Date(),
      });

      setIsEnrolled(true);
    } catch (error) {
      console.error("Enrollment failed:", error);
    }
  };
  const handleRating = async (star) => {
    const userId = auth.currentUser?.uid;
    if (!userId || !course?.id) return;

    const userRatingRef = doc(
      firestore,
      "users",
      userId,
      "enrollments",
      course.id
    );

    const courseRef = doc(firestore, "courses", course.id);

    try {
      await setDoc(userRatingRef, { rating: star }, { merge: true });
      setRating(star);

      const courseSnap = await getDoc(courseRef);
      if (courseSnap.exists()) {
        const data = courseSnap.data();
        const prevAvg = data.averageRating || 0;
        const prevCount = data.ratingCount || 0;

        const newTotal = prevAvg * prevCount + star;
        const newCount = prevCount + 1;
        const newAvg = newTotal / newCount;

        await updateDoc(courseRef, {
          averageRating: newAvg,
          ratingCount: newCount,
        });
      } else {
        await setDoc(
          courseRef,
          {
            averageRating: star,
            ratingCount: 1,
          },
          { merge: true }
        );
      }
    } catch (error) {
      console.error("Rating failed:", error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={{ position: "relative" }}>
          <Image source={{ uri: course.banner }} style={styles.banner} />

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack("TabNavigation")}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {!isEnrolled ? (
          <TouchableOpacity onPress={handleEnroll} style={styles.enrollButton}>
            <Text style={styles.enrollText}>Enroll in this Course</Text>
          </TouchableOpacity>
        ) : (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginVertical: 5,
              marginHorizontal: 5,
              backgroundColor: "#E9E1FF",
              padding: 20,
              borderRadius: 20,
            }}
          >
            {/* Left side: Enrolled label */}
            <Text style={styles.enrolledLabel}> You are enrolled</Text>

            {/* Right side: Rating */}
            <View style={{ alignItems: "flex-start", marginTop: "16" }}>
              <Text style={{ fontSize: 14, fontWeight: "bold" }}>
                Rate this course:
              </Text>
              <View style={{ flexDirection: "row", marginTop: 4 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => handleRating(star)}
                    style={{ marginLeft: 4 }}
                  >
                    <Text style={{ fontSize: 20 }}>
                      {star <= rating ? "⭐" : "☆"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
        <View style={styles.progressContainer}>
          <Text style={styles.progressLabel}>
            Progress: {completedCount}/{totalChapters} chapters (
            {progressPercentage.toFixed(0)}%)
          </Text>
          <View style={styles.progressBarBackground}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercentage}%` },
              ]}
            />
          </View>
        </View>
        <Text style={styles.authortitle}>Instructor: {course.authorName}</Text>
        <Text style={styles.title}>{course.name}</Text>
        <Text style={styles.description}>{course.description}</Text>

        <Text style={styles.sectionTitle}>Chapters:</Text>
        {course.chapters?.length > 0 ? (
          course.chapters.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.chapterItem}
              onPress={() =>
                navigation.navigate("ChapterDetail", {
                  chapter: item,
                  chapterIndex: index,
                  courseId: course.id,
                })
              }
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={styles.chapterTitle}>
                  {index + 1}. {item.chapterName}
                </Text>
                {completedChapters.includes(item.chapterName) && (
                  <Text style={{ color: "green", fontWeight: "bold" }}>
                    ✓ Completed
                  </Text>
                )}
              </View>
              <Text style={styles.chapterDesc}>{item.chapterDescription}</Text>
            </TouchableOpacity>
          ))
        ) : (
          <Text style={{ marginTop: 10, color: "gray" }}>
            No chapters available.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  container: {
    flexGrow: 1,
    paddingHorizontal: 1,
    marginHorizontal: 1,
    backgroundColor: "#fff",
    paddingTop: 1,
  },
  banner: {
    width: width,
    height: 200,

    alignSelf: "center",
    resizeMode: "cover",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 16,
    color: "#222",
    marginHorizontal: 10,
  },
  authortitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 16,
    color: "#b332ef",
    marginHorizontal: 10,
  },
  description: {
    fontSize: 16,
    marginTop: 8,
    color: "#555",
    marginHorizontal: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 24,
    color: "#333",
    marginHorizontal: 10,
  },
  chapterItem: {
    backgroundColor: "#f2f2f2",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    marginHorizontal: 10,
  },
  chapterTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },
  chapterDesc: {
    fontSize: 14,
    color: "#555",
    marginTop: 4,
  },
  enrollButton: {
    backgroundColor: "#b332ef",
    padding: 20,
    borderRadius: 8,
    margin: 10,
  },
  enrollText: {
    color: "white",
    textAlign: "center",
  },
  enrolledLabel: {
    color: "green",
    fontWeight: "bold",
    fontSize: 16,
    marginTop: 16,
  },
  progressContainer: {
    margin: 20,
  },

  progressLabel: {
    fontSize: 14,
    marginBottom: 5,
    color: "#333",
    fontWeight: "500",
  },

  progressBarBackground: {
    height: 15,
    backgroundColor: "#e0e0e0",
    borderRadius: 5,
    overflow: "hidden",
  },

  progressBarFill: {
    height: "100%",
    backgroundColor: "#4CAF50", // green
    borderRadius: 5,
  },
  backButton: {
    position: "absolute",
    top: 30,
    left: 10,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 8,
    borderRadius: 20,
    zIndex: 10,
  },
});
