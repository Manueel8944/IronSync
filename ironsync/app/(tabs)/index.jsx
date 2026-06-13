import { View, Text, TextInput, Pressable, Image, StyleSheet } from "react-native";
import { useRouter, Link } from "expo-router";
import { useState } from "react";
import { AntDesign, FontAwesome, FontAwesome5, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack } from "expo-router";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    router.push("/registerScreen");
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20, gap: 10, backgroundColor: "#090302" }}>

      {/* logo */}
      <Image
        source={require("../../assets/images/ironsync.webp")}
        style={{ width: 300, height: 200, alignSelf: "center"}}
      />

      <View style={styles.welcomeContainer}>
        <View style={styles.yellowLine} />
        <Text style={styles.sloganText}>
          TU CAMINO. TU RITMO. TUS RESULTADOS.
        </Text>
      </View>

      {/* columnas de caracteridticas */}
      <View style={styles.featuresRow}>
        <View style={styles.featureColumn}>
          <MaterialCommunityIcons name="dumbbell" size={28} color="#c9ee01" />
          <Text style={styles.featureTitle}>ENTRENA</Text>
          <Text style={styles.featureSubtitle}>CON PROPÓSITO</Text>
        </View>

        <View style={styles.dividerVertical} />

        <View style={styles.featureColumn}>
          <FontAwesome5 name="trending-up" size={24} color="#c9ee01" />
          <Text style={styles.featureTitle}>SUPERA</Text>
          <Text style={styles.featureSubtitle}>TUS LÍMITES</Text>
        </View>

        <View style={styles.dividerVertical} />

        <View style={styles.featureColumn}>
          <FontAwesome name="trophy" size={28} color="#c9ee01" />
          <Text style={styles.featureTitle}>ALCANZA</Text>
          <Text style={styles.featureSubtitle}>TU MEJOR VERSIÓN</Text>
        </View>
      </View>

      {/* botones principales */}
      <Pressable
        onPress={() => router.push("/loginScreen")}
        style={{ backgroundColor: "#c9ee01", padding: 12, borderRadius: 20, marginTop: 10 }}
      >
        <Text style={{ color: "black", textAlign: "center", fontWeight: "bold" }}>
          Iniciar sesión
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/registerScreen")}
        style={{ backgroundColor: "#333", padding: 12, borderRadius: 20 }}
      >
        <Text style={{ color: "white", textAlign: "center", fontWeight: "bold" }}>
          Registrarse
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  welcomeContainer: {
    alignItems: "center",
    marginVertical: 15,
  },
  yellowLine: {
    width: 40,
    height: 3,
    backgroundColor: "#c9ee01",
    marginVertical: 10,
  },
  sloganText: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.5,
    textAlign: "center",
  },
  featuresRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginVertical: 20,
    paddingHorizontal: 10,
  },
  featureColumn: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  featureTitle: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 5,
    letterSpacing: 0.5,
  },
  featureSubtitle: {
    color: "rgba(255, 255, 255, 0.5)",
    fontSize: 8,
    fontWeight: "600",
    textAlign: "center",
  },
  dividerVertical: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
});