import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from "react-native";
import { collection, query, orderBy, getDocs } from "firebase/firestore";
import { firestore } from "../../firebaseConfig"; // ✅ match export name
import Colors from "../Utils/Colors";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const SeeAllScreen = ({ route, navigation }) => {
  const { title, type } = route.params;
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const renderCourseTile = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate("CourseDetail", { course: item })}
    >
      <View style={styles.courseTile}>
        <Image source={{ uri: item.banner }} style={styles.courseImage} />
        <Text style={styles.courseName}>{item.name}</Text>
        {item.averageRating ? (
          <Text style={styles.ratingText}>
            ⭐ {item.averageRating.toFixed(1)}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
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

  const fetchData = async () => {
    setLoading(true);
    try {
      let q;

      if (type === "latest") {
        q = query(
          collection(firestore, "courses"),
          orderBy("createdAt", "desc")
        );
      } else if (type === "popular") {
        q = query(
          collection(firestore, "courses"),
          orderBy("averageRating", "desc")
        );
      } else if (type === "categories") {
        q = collection(firestore, "Category");
      }

      const snapshot = await getDocs(q);
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setData(items);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [type]);

  const renderItem = ({ item }) =>
    type === "categories"
      ? renderCategoryItem({ item })
      : renderCourseTile({ item });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>

          <Text style={styles.header}>{title}</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#b332ef" />
        ) : (
          <FlatList
            data={data}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            numColumns={2}
            columnWrapperStyle={{ justifyContent: "space-between" }}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",

    paddingTop: 16,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: Colors.PRIMARY,
    padding: 25,
  },

  header: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  listContainer: {
    paddingBottom: 16,
  },

  courseTile: {
    width: "175",
    // marginRight: 15,
    margin: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.Border,
    overflow: "hidden",
    backgroundColor: Colors.Tile,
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
    color: Colors.Ptext,
  },
  ratingText: {
    paddingHorizontal: 10,
    marginBottom: 10,
    fontSize: 12,
    color: Colors.Rtext,
    fontWeight: "bold",
  },
  categoriesList: {
    paddingBottom: 25,
    marginHorizontal: 50,
    marginTop: 20,
    alignItems: "center",
  },
  categoryContainer: { marginRight: 1 },
  categoryImage: { width: 60, height: 60, borderRadius: 8, marginBottom: 5 },
  categoryName: { fontSize: 14, fontWeight: "bold" },
});
export default SeeAllScreen;
