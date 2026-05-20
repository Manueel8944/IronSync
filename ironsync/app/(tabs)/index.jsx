import { View, Text, TextInput, Pressable, Image, StyleSheet } from "react-native";
import { useRouter, Link } from "expo-router";
import { useState } from "react";
import { AntDesign, FontAwesome, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack } from "expo-router";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    console.log("Login:", email, password);

    router.push("/registerScreen");
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20, gap: 10, backgroundColor: "#090302" }}>
      <Stack.Screen 
        options={{ 
          headerTitle: "",
          headerLeft: () => null
        }} 
      />

      <Image
      source={require("../../assets/images/ironsync.webp")}
      style={{ width: 250, height: 250, alignSelf: "center" }}
      />

      <Pressable
        onPress={() => router.push("/loginScreen")}
        style={{ backgroundColor: "#c9ee01", padding: 12, borderRadius: 20 }}
      >
        <Text style={{ color: "black", textAlign: "center" }}>
          Iniciar sesión
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/registerScreen")}
        style={{ backgroundColor: "#727272", padding: 12, borderRadius: 20 }}
      >
        <Text style={{ color: "white", textAlign: "center" }}>
          Registrarse
        </Text>
      </Pressable>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>o continúa con</Text>
        <View style={styles.dividerLine} />
      </View>

      <View style={styles.socialRow}>
        <Pressable style={styles.socialBtn}>
          <Ionicons name="logo-google" size={18} color="rgba(255,255,255,0.6)" />
          <Text style={styles.socialBtnText}>Google</Text>
        </Pressable>

        <Pressable style={styles.socialBtn}>
          <Ionicons name="logo-apple" size={18} color="rgba(255,255,255,0.6)" />
          <Text style={styles.socialBtnText}>Apple</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  dividerText: {
    fontSize: 11,
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 1,
  },
  socialRow: {
    flexDirection: "row",
    gap: 12,
  },
  socialBtn: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
  },
  socialBtnText: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
  }
});