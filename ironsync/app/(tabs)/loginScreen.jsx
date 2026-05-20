import { View, Text, TextInput, Pressable, Image } from "react-native";
import { useRouter, Link } from "expo-router";
import { useState } from "react";

import Toast from "react-native-toast-message";
import { useAuthStore } from "../../stores/authStore.js";
import { Stack } from "expo-router";
import api from "../../services/api";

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
    if (username === "" || password === "") {
      resetInputFields()
      Toast.show({
        type: "error",
        text1: "ERROR",
        text2: "Completa todos los campos",
      });
      return;
    }

    try {
      const { data } = await api.post("/users/login", {
        username,
        password,
      });

      login(data.token);

      Toast.show({
        type: "success",
        text1: "Correcto",
        text2: data.message,
      });

      resetInputFields()

      router.push("/feedScreen");
    } catch (error) {
      resetInputFields()
      console.log(error);

      if (error.response) {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: error.response.data.errors?.[0]?.mensaje || error.response.data.message,
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Error conectando con el servidor",
        });
      }
    }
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