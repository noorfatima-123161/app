import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  Modal,
  Pressable,
} from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { useRoute } from "@react-navigation/native";
import { auth, firestore } from "../../firebaseConfig";
import { doc, setDoc } from "firebase/firestore";
import Constants from "expo-constants";
import Colors from "../Utils/Colors";
import { Ionicons } from "@expo/vector-icons";

const GEMINI_API_KEY = Constants.expoConfig?.extra?.GEMINI_API_KEY;

export default function ChapterDetailScreen({ navigation }) {
  const { chapter, chapterIndex, courseId } = useRoute().params;
  const [quizData, setQuizData] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [result, setResult] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const unanswered = selectedAnswers.length !== quizData.length;
  const GEMINI_API_KEY = Constants.expoConfig?.extra?.GEMINI_API_KEY;

  const getYoutubeVideoId = (url) => {
    const regex = /(?:\?v=|\/embed\/|\.be\/)([^&\n?#]+)/;
    const match = url.match(regex);
    return match?.[1] || "";
  };

  const handleOptionSelect = (questionIndex, optionText) => {
    const selectedLetter = optionText.split(".")[0]; // "A" from "A. Z"
    const updatedAnswers = [...selectedAnswers];
    updatedAnswers[questionIndex] = selectedLetter;
    setSelectedAnswers(updatedAnswers);
  };

  const handleQuizComplete = async () => {
    setLoadingQuiz(true);
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `
You are an intelligent quiz generator.

Generate 5 multiple-choice questions for a chapter titled: "${chapter.chapterName}"
Content: "${chapter.chapterDescription}"

Instructions:
- Each question must have exactly one correct answer.
- Include 4 options (A, B, C, D).
- Clearly mark the correct answer.
- Make sure the correct answer is factually accurate.

Return ONLY a valid JSON array like:
[
  {
    "question": "What is 2 + 2?",
    "options": ["A. 3", "B. 4", "C. 5", "D. 6"],
    "answer": "B"
  }
]
                  `,
                  },
                ],
              },
            ],
          }),
        }
      );

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      if (!rawText) {
        throw new Error("Empty response from Gemini.");
      }

      const cleanText = rawText.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleanText);

      const isValidQuiz = (quiz) =>
        Array.isArray(quiz) &&
        quiz.every(
          (q) =>
            q.options.length === 4 &&
            ["A", "B", "C", "D"].includes(q.answer) &&
            q.options.some((opt) => opt.startsWith(`${q.answer}. `))
        );

      if (!isValidQuiz(parsed)) {
        throw new Error("Invalid quiz format.");
      }

      setQuizData(parsed);
      setResult(null);
    } catch (error) {
      console.error("Quiz generation failed:", error);
      Alert.alert("Quiz Error", "Could not generate quiz. Please try again.");
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!quizData || quizData.length === 0) return;

    let correctCount = 0;
    quizData.forEach((q, index) => {
      if (selectedAnswers[index] === q.answer) {
        correctCount++;
      }
    });

    const percentage = (correctCount / quizData.length) * 100;
    const passed = percentage >= 30;

    setResult({ passed, percentage });
    setShowResultModal(true);

    // Save progress if passed
    if (passed) {
      const userId = auth.currentUser?.uid;
      if (userId) {
        try {
          const progressRef = doc(
            firestore,
            "users",
            userId,
            "completedChapters",
            courseId
          );
          await setDoc(
            progressRef,
            { [chapter.chapterName]: true },
            { merge: true }
          );
          console.log("Progress saved for", chapter.chapterName);
        } catch (error) {
          console.error("Error saving progress:", error);
        }
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>

        <Text style={styles.header}>Chapter Details</Text>
      </View>
      <ScrollView style={styles.container}>
        <YoutubePlayer
          height={200}
          play={false}
          videoId={getYoutubeVideoId(chapter.chapterYoutubeUrl)}
        />
        <Text style={styles.title}>{chapter.chapterName}</Text>
        <Text style={styles.description}>{chapter.chapterDescription}</Text>

        <TouchableOpacity
          onPress={handleQuizComplete}
          style={styles.quizButton}
        >
          <Text style={styles.quizText}>Take Quiz</Text>
        </TouchableOpacity>

        {loadingQuiz && <ActivityIndicator size="large" color="blue" />}

        {quizData.map((q, i) => (
          <View key={i} style={styles.questionBlock}>
            <Text style={styles.questionText}>{q.question}</Text>
            {q.options.map((opt, j) => (
              <TouchableOpacity
                key={j}
                onPress={() => handleOptionSelect(i, opt)}
                style={[
                  styles.option,
                  selectedAnswers[i] === opt.split(".")[0] &&
                    styles.selectedOption,
                ]}
              >
                <Text>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {quizData.length > 0 && (
          <TouchableOpacity
            onPress={handleSubmitQuiz}
            style={[styles.submitButton, unanswered && { opacity: 0.5 }]}
            disabled={unanswered}
          >
            <Text style={styles.submitText}>Submit Answers</Text>
          </TouchableOpacity>
        )}

        <Modal
          visible={showResultModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowResultModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {result?.passed ? "🎉 Congratulations!" : "❌ Test Failed"}
              </Text>
              <Text style={styles.modalText}>
                You scored {result?.percentage.toFixed(0)}%
              </Text>

              <Pressable
                onPress={() => setShowResultModal(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  container: {
    flexGrow: 1,

    backgroundColor: "#fff",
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
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 16,
    marginHorizontal: 20,
  },
  description: {
    fontSize: 16,
    marginTop: 8,
    color: "#555",
    marginHorizontal: 20,
  },
  quizButton: {
    backgroundColor: "blue",
    padding: 10,
    borderRadius: 8,
    marginTop: 20,
    marginHorizontal: 20,
  },
  quizText: { color: "white", textAlign: "center" },
  questionBlock: { marginTop: 20 },
  questionText: { fontWeight: "bold" },
  option: {
    padding: 8,
    backgroundColor: "#eee",
    borderRadius: 5,
    marginTop: 5,
  },
  selectedOption: { backgroundColor: "#cce5ff" },
  submitButton: {
    backgroundColor: "green",
    padding: 10,
    borderRadius: 8,
    marginTop: 20,
  },
  submitText: { color: "white", textAlign: "center" },
  resultText: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 20,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalText: {
    fontSize: 16,
    marginBottom: 20,
  },
  closeButton: {
    backgroundColor: "blue",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  closeButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
