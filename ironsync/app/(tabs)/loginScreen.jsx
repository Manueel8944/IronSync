import { View, Text, TextInput, Pressable, Image } from "react-native";
import { useRouter, Link } from "expo-router";
import { useState } from "react";

import Toast from "react-native-toast-message";
import { useAuthStore } from "../../stores/authStore.js";
import { Stack } from "expo-router";
import BackHeader from "../../components/BackHeader";

export default function Login() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login)

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function resetInputFields() {
    setUsername("");
    setPassword("");
  }

  const handleLogin = async () => {
    if (!username || !password) {
      Toast.show({
        type: "error",
        text1: "ERROR",
        text2: "Completa todos los campos",
      });
      return;
    }

    const result = await login(username, password);

    if (!result.success) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: result.message,
      });
      return;
    }

    Toast.show({
      type: "success",
      text1: "Correcto",
      text2: result.message,
    });

    resetInputFields();
    router.push("/feedScreen");
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20, gap: 10, backgroundColor: "#090302" }}>
      <BackHeader />

      <Image
      source={require("../../assets/images/ironsync.webp")}
      style={{ width: 250, height: 250, alignSelf: "center" }}
      />

      <TextInput
        placeholder="Nombre de usuario"
        value={username}
        onChangeText={setUsername}
        placeholderTextColor="#d8d8d8"
        style={{ backgroundColor: "#6e6e68", color: "white", borderWidth: 1, padding: 10, borderRadius: 20 }}
      />

      <TextInput
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholderTextColor="#d8d8d8"
        style={{ backgroundColor: "#6e6e68", color: "white", borderWidth: 1, padding: 10, borderRadius: 20 }}
      />

      <Pressable
        onPress={handleLogin}
        style={{ backgroundColor: "#c9ee01", padding: 12, borderRadius: 20 }}
      >
        <Text style={{ color: "black", textAlign: "center" }}>
          Iniciar sesión
        </Text>
      </Pressable>

        <Text style={{ textAlign: "center", marginTop: 10, color: "white" }}>
          ¿No tienes cuenta? <Link style={{ color: "#b6b6b4" }} href="/registerScreen">Regístrate</Link>
        </Text>
    </View>
  );
}