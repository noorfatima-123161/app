import "dotenv/config";

export default {
  expo: {
    name: "reacttcf",
    slug: "reacttcf",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      package: "com.anonymous.reacttcf",
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    plugins: ["expo-build-properties", "expo-secure-store"],
    extra: {
      eas: {
        projectId: "33741b6b-ca36-495d-8373-7f9e3ea5a50c",
      },
      GEMINI_API_KEY: "AIzaSyAi1T_jB8h4I-oPIFc7a47qevn4perfnPU",
    },
  },
};
