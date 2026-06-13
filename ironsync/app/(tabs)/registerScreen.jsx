import { View, Text, TextInput, Pressable, Image } from "react-native";
import { useRouter, Link } from "expo-router";
import { useState } from "react";

import Toast from "react-native-toast-message";
import { useAuthStore } from "../../stores/authStore.js";
import { Stack } from "expo-router";
import BackHeader from "../../components/BackHeader";

export default function Register() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login)
  const register = useAuthStore((state) => state.register);

  const [username, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function resetInputFields() {
    setUserName("");
    setEmail("");
    setPassword("");
  }

  const handleRegister = async () => {
    if (!username || !email || !password) {
      resetInputFields();

      Toast.show({
        type: "error",
        text1: "ERROR",
        text2: "Por favor, completa todos los campos",
      });

      return;
    }

    try {
      const result = await register(username, email, password);

      Toast.show({
        type: "success",
        text1: "Cuenta creada",
        text2: result.message,
      });

      resetInputFields();

      await login(username, password);
      router.push("/feedScreen");
    } catch (error) {
      resetInputFields();

      Toast.show({
        type: "error",
        text1: "Error",
        text2:
          error.response?.data?.errors?.[0]?.mensaje ||
          error.response?.data?.message ||
          "Error en el registro",
      });
    }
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
        onChangeText={setUserName}
        placeholderTextColor="#d8d8d8"
        style={{ backgroundColor: "#6e6e68", color: "white", borderWidth: 1, padding: 10, borderRadius: 20 }}
      />

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#d8d8d8"
        style={{ backgroundColor: "#6e6e68", color: "white", borderWidth: 1, padding: 10, borderRadius: 20 }}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholderTextColor="#d8d8d8"
        style={{ backgroundColor: "#6e6e68", color: "white", borderWidth: 1, padding: 10, borderRadius: 20 }}
      />

      <Pressable
        onPress={handleRegister}
        style={{ backgroundColor: "#c9ee01", padding: 12, borderRadius: 20 }}
      >
        <Text style={{ color: "black", textAlign: "center" }}>
          Crear cuenta
        </Text>
      </Pressable>

      <Text style={{ textAlign: "center", marginTop: 10, color: "white" }}>
          ¿Ya tienes cuenta? <Link style={{ color: "#b6b6b4" }} href="/loginScreen">Inicia sesión</Link>
      </Text>
    </View>
  );
}