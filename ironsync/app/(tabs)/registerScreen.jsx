import { View, Text, TextInput, Pressable, Image } from "react-native";
import { useRouter, Link } from "expo-router";
import { useState } from "react";

import axios from "axios";
import Toast from "react-native-toast-message";

export default function Register() {
  const router = useRouter();

  const [username, setuserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    if (username === "" || email === "" || password === "") {
      Toast.show({
        type: "error",
        text1: "ERROR",
        text2: "Por favor, completa todos los campos",
      });
      return;
    }

    try {
      const response = await axios.post(
        "http://192.168.1.49:3000/api/users/register",
        {
          username,
          email,
          password,
        }
      );

      Toast.show({
        type: "success",
        text1: "OK",
        text2: response.data.message,
      });

      router.push("/loginScreen");
    } catch (error) {
      console.log(error);

      if (error.response) {
        Toast.show({
          type: "error",
          text1: "ERROR",
          text2: error.response.data.errors?.[0]?.mensaje || error.response.data.message,
        });
      } else {
        Toast.show({
          type: "error",
          text1: "ERROR",
          text2: "Error conectando con el servidor",
        });
      }
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20, gap: 10, backgroundColor: "#090302" }}>
      <Image
      source={require("../../assets/images/ironsync.webp")}
      style={{ width: 250, height: 250, alignSelf: "center" }}
      />

      <TextInput
        placeholder="Nombre de usuario"
        value={username}
        onChangeText={setuserName}
        placeholderTextColor="#d8d8d8"
        style={{ backgroundColor: "#6e6e68", color: "white", borderWidth: 1, padding: 10, borderRadius: 20 }}
      />

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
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