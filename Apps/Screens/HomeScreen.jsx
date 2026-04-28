import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TextInput,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../Utils/Colors";
import { auth, firestore } from "../../firebaseConfig";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";

export default function HomeScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [latestCourses, setLatestCourses] = useState([]);

  const [popularCourses, setPopularCourses] = useState([]);
  const [user, setUser] = useState({
    name: "User",
    imageUrl: "https://via.placeholder.com/150",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCourses, setFilteredCourses] = useState([]);

  useEffect(() => {
    const fetchPopularCourses = () => {
      try {
        const q = query(
          collection(firestore, "courses"),
          orderBy("averageRating", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
          const coursesData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setPopularCourses(coursesData);
        });

        return unsubscribe;
      } catch (error) {
        console.error("Error fetching popular courses in real time:", error);
      }
    };
    const setupUserListener = () => {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      const userDocRef = doc(firestore, "users", currentUser.uid);
      const unsubscribe = onSnapshot(
        userDocRef,
        (docSnap) => {
          if (docSnap.exists()) {
            const userData = docSnap.data();
            setUser({
              name: userData.name || "User",
              imageUrl: userData.imageUrl || "https://via.placeholder.com/150",
            });
          }
        },
        (error) => {
          console.error("Error listening to user data:", error);
        }
      );

      return unsubscribe;
    };

    const fetchCategories = async () => {
      try {
        const querySnapshot = await getDocs(collection(firestore, "Category"));
        const categoriesData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCategories(categoriesData);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    const latestUnsub = onSnapshot(
      query(collection(firestore, "courses"), orderBy("createdAt", "desc")),
      (snapshot) => {
        const coursesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setLatestCourses(coursesData);
      }
    );
    const popularUnsub = onSnapshot(
      query(collection(firestore, "courses"), orderBy("averageRating", "desc")),
      (snapshot) => {
        const coursesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPopularCourses(coursesData);
      }
    );

    const userUnsub = setupUserListener();
    fetchCategories();
    fetchPopularCourses();

    return () => {
      latestUnsub();
      popularUnsub();
      userUnsub && userUnsub();
    };
  }, []);

  const filterCourses = (text) => {
    setSearchQuery(text);

    if (!text) {
      setFilteredCourses([]);
      return;
    }

    const filtered = latestCourses.filter((course) =>
      course.name?.toLowerCase().includes(text.toLowerCase())
    );

    // Ensure unique course IDs
    const uniqueCourses = Array.from(
      new Map(filtered.map((course) => [course.id, course])).values()
    );

    setFilteredCourses(uniqueCourses);
  };

  const renderCourseTile = ({ item }) => (
    <TouchableOpacity
      style={styles.courseTile}
      onPress={() => navigation.navigate("CourseDetail", { course: item })}
    >
      <View style={styles.courseTile}>
        <Image source={{ uri: item.banner }} style={styles.courseImage} />
        <Text style={styles.courseName}>{item.name}</Text>
        <Text style={styles.authorName}>Instructor:{item.authorName}</Text>
        {item.averageRating ? (
          <Text style={styles.ratingText}>
            ⭐ {item.averageRating.toFixed(1)}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
  const renderSearchCourseTile = ({ item }) => (
    <View style={{ width: "48%", marginBottom: 20 }}>
      <TouchableOpacity
        style={styles.searchcourseTile}
        onPress={() => navigation.navigate("CourseDetail", { course: item })}
        activeOpacity={0.8}
      >
        <Image source={{ uri: item.banner }} style={styles.searchcourseImage} />
        <Text style={styles.searchcourseName} numberOfLines={1}>
          {item.name}
        </Text>
        {item.averageRating ? (
          <Text style={styles.searchratingText} numberOfLines={1}>
            ⭐ {item.averageRating.toFixed(1)}
          </Text>
        ) : null}
      </TouchableOpacity>
    </View>
  );
  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.categoryContainer}
      onPress={() =>
        navigation.navigate("CategoryCourses", {
          categoryId: item.id,
          categoryName: item.name,
        })
      }
    >
      <View style={styles.categoriesList}>
        <Image source={{ uri: item.icon }} style={styles.categoryImage} />
        <Text style={styles.categoryName}>{item.name}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Image source={{ uri: user.imageUrl }} style={styles.userImage} />
            <Text style={styles.headerText}>Hi, {user.name}</Text>
          </View>
          <View style={styles.searchBarContainer}>
            <Ionicons
              name="search"
              size={20}
              color="#ccc"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchBar}
              placeholder="Search courses..."
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                filterCourses(text);
              }}
            />
          </View>
        </View>
        {searchQuery ? (
          <>
            <Text style={styles.sectionTitle}>Search Results</Text>
            <FlatList
              key={`search-grid`} // Force re-render if needed
              data={filteredCourses}
              keyExtractor={(item) => `search-${item.id}`}
              renderItem={renderSearchCourseTile}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={{ justifyContent: "space-between" }}
              contentContainerStyle={styles.searchcoursesList}
              showsVerticalScrollIndicator={false}
            />
          </>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Categories</Text>
            <FlatList
              key="categories-list"
              data={categories}
              renderItem={renderCategoryItem}
              keyExtractor={(item) => `cat-${item.id}`}
              horizontal
              showsHorizontalScrollIndicator={false}
            />

            <Text style={styles.sectionTitle}>Latest Courses</Text>
            <FlatList
              key="latest-list"
              data={latestCourses}
              renderItem={renderCourseTile}
              keyExtractor={(item) => `latest-${item.id}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.coursesList}
            />
            <Text style={styles.sectionTitle}>Popular Courses</Text>
            <FlatList
              key="popular-list"
              data={popularCourses}
              renderItem={renderCourseTile}
              keyExtractor={(item) => `popular-${item.id}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.coursesList}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flexGrow: 1,

    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: Colors.PRIMARY,
    padding: 20,
    // borderBottomRightRadius: 60,
    borderTopRightRadius: 100,

    marginBottom: 20,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 20,
  },
  userImage: { width: 50, height: 50, borderRadius: 25, marginRight: 10 },
  headerText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  searchIcon: { marginRight: 10 },
  searchBar: { flex: 1, paddingVertical: 5 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,

    marginHorizontal: 10,
  },
  categoriesList: {
    paddingBottom: 25,
    marginHorizontal: 10,
    marginTop: 10,
    alignItems: "center",
  },
  categoryContainer: { marginRight: 1 },
  categoryImage: { width: 60, height: 60, borderRadius: 8, marginBottom: 5 },
  categoryName: { fontSize: 14, fontWeight: "bold" },
  coursesList: { padding: 10, marginBottom: 15 },
  courseTile: {
    width: 180,
    marginRight: 15,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#E9E6F1",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },

  courseImage: {
    width: "100%",
    height: 120,
    resizeMode: "cover",
  },

  courseName: {
    padding: 10,
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  authorName: {
    paddingLeft: 10,
    paddingBottom: 10,
    fontSize: 16,
    fontWeight: "300",
    color: "#333",
  },
  ratingText: {
    paddingHorizontal: 10,
    marginBottom: 10,
    fontSize: 16,
    color: "#555",
    fontWeight: "500",
  },
  searchcoursesList: {
    paddingHorizontal: 30,
  },
  searchcourseTile: {
    height: 180,

    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#E9E6F1",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  searchcourseImage: {
    width: "100%",
    height: 120,
  },
  searchcourseName: {
    padding: 10,
    fontWeight: "bold",
    fontSize: 14,
  },
  searchratingText: {
    paddingLeft: 10,
    paddingBottom: 8,
    fontSize: 12,
    color: "#777",
  },
});
