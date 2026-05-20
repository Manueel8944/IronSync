import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import TabBar from "../../components/TabBar";
import { useState } from "react";
import { Stack, useRouter } from "expo-router";

export default function WorkoutScreen() {
  const router = useRouter();

  const [selectedExercise, setSelectedExercise] = useState(null);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerTitle: "Entreno" }} />

      {/* BOTÓN PARA BUSCAR EJERCICIO */}
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/findExercise",
            params: {
              from: "workout",
            },
          })
        }
        style={styles.button}
      >
        <Text style={styles.buttonText}>
          + Añadir ejercicio
        </Text>
      </Pressable>

      {/* MOSTRAR SELECCIONADO */}
      {selectedExercise ? (
        <View style={styles.selectedCard}>
          <Text style={styles.title}>
            Seleccionado:
          </Text>

          <Text style={styles.name}>
            {selectedExercise.nombre}
          </Text>

          <Pressable
            onPress={() =>
              router.push({
                pathname: `/viewExercise/${selectedExercise._id}`,
                params: {
                  from: "workout",
                },
              })
            }
            style={styles.viewButton}
          >
            <Text style={styles.viewText}>
              Ver ejercicio
            </Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.empty}>
          No hay ejercicio seleccionado
        </Text>
      )}
      <TabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090302",
    padding: 16,
  },

  button: {
    backgroundColor: "#c9ee01",
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
  },

  buttonText: {
    textAlign: "center",
    fontWeight: "800",
  },

  selectedCard: {
    backgroundColor: "#151515",
    padding: 16,
    borderRadius: 12,
  },

  title: {
    color: "#aaa",
  },

  name: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    marginVertical: 10,
  },

  viewButton: {
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 10,
  },

  viewText: {
    color: "#fff",
    textAlign: "center",
  },

  empty: {
    color: "#777",
  },
});