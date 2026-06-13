import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import TabBar from "../../components/TabBar";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useRoutinesStore } from "../../stores/routinesStore";

export default function RoutinesScreen() {
  const router = useRouter();
  const { routines, loadRoutines, deleteRoutine, loading } = useRoutinesStore();
  const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => {
    loadRoutines().finally(() => setInitialLoad(false));
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteRoutine(id);
    } catch (err) {
      console.log(err);
    }
  };

  const renderRoutine = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>

          {!!item.description && (
            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>
          )}

          <View style={styles.metaRow}>
            <View style={styles.metaDot} />
            <Text style={styles.metaText}>
              {item.exercises?.length || 0} ejercicios
            </Text>
          </View>
        </View>

        {item.isAiGenerated && (
          <View style={styles.aiTag}>
            <Text style={styles.aiText}>AI</Text>
          </View>
        )}
        <View
          style={[
            styles.difficultyTag,
            item.difficulty === "Facil" && {
              backgroundColor: "#1e2600",
              borderColor: "#c9ee01",
              color: "#c9ee01",
            },
            item.difficulty === "Intermedio" && {
              backgroundColor: "#2a1f00",
              borderColor: "#ffb300",
              color: "#ffb300",
            },
            item.difficulty === "Avanzado" && {
              backgroundColor: "#2a0000",
              borderColor: "#ff4d4d",
              color: "#ff4d4d",
            },
          ]}
        >
          <Text
            style={[
              styles.difficultyText,
              item.difficulty === "Facil" && {
                color: "#c9ee01",
              },
              item.difficulty === "Intermedio" && {
                color: "#ffb300",
              },
              item.difficulty === "Avanzado" && {
                color: "#ff4d4d",
              },
            ]}
          >
            {item.difficulty}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [
            styles.chipButton,
            pressed && styles.pressed,
          ]}
          onPress={() =>
            router.push({
              pathname: "/routines/manageRoutine",
              params: { id: item._id },
            })
          }
        >
          <Ionicons name="create-outline" size={15} color="#aaa" />
          <Text style={styles.chipText}>Editar</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.chipButton,
            pressed && styles.pressed,
          ]}
          onPress={() => handleDelete(item._id)}
        >
          <Ionicons name="trash-outline" size={15} color="#ff5c5c" />
          <Text style={[styles.chipText, { color: "#ff5c5c" }]}>Eliminar</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          onPress={() =>
            router.push({
              pathname: "/workout/start",
              params: { routineId: item._id },
            })
          }
        >
          <Ionicons name="play" size={14} color="#090302" />
          <Text style={styles.primaryText}>Entrenar</Text>
        </Pressable>
      </View>
    </View>
  );

  return (

    // header
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.subtitle}>RUTINAS</Text>
          <Text style={styles.title}>Tus rutinas</Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
          onPress={() => router.push("/routines/manageRoutine")}
        >
          <Ionicons name="add" size={22} color="#090302" />
        </Pressable>
      </View>
      
      {initialLoad ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#c9ee01" />
        </View>
      ) : (
        <FlatList
          data={routines}
          keyExtractor={(item) => item._id}
          renderItem={renderRoutine}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            routines.length === 0
              ? styles.emptyListContent
              : { paddingBottom: 120 }
          }
          refreshing={loading}
          onRefresh={loadRoutines}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>Sin rutinas</Text>
              <Text style={styles.emptyText}>
                Crea tu primera rutina para empezar a entrenar.
              </Text>
              <Pressable
                style={({ pressed }) => [
                  styles.emptyButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push("/routines/manageRoutine")}
              >
                <Ionicons name="add" size={18} color="#090302" />
                <Text style={styles.emptyButtonText}>Crear rutina</Text>
              </Pressable>
            </View>
          }
        />
      )}
      <TabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 80,
    flex: 1,
    backgroundColor: "#090302",
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  subtitle: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 0,
  },
  title: {
    color: "#fff",
    fontSize: 35,
    fontWeight: "800",
    marginTop: 2,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-end",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#151515",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: "#222",
  },
  topRow: {
    flexDirection: "row",
    marginBottom: 14,
    gap: 12,
  },
  name: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  description: {
    color: "#666",
    fontSize: 12,
    marginBottom: 10,
    lineHeight: 18,
  },
  difficultyTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 0.5,
    marginBottom: 8,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: "700",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#c9ee01",
    opacity: 0.7,
  },
  metaText: {
    color: "#555",
    fontSize: 11,
    fontWeight: "500",
  },
  aiTag: {
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  aiText: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  chipButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 11,
    borderRadius: 12,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  chipText: {
    color: "#aaa",
    fontSize: 12,
    fontWeight: "600",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#c9ee01",
    marginLeft: "auto",
  },
  primaryText: {
    color: "#090302",
    fontSize: 12,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.65,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 10,
  },
  emptyTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  emptyText: {
    color: "#555",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
    backgroundColor: "#c9ee01",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: "#090302",
    fontSize: 14,
    fontWeight: "700",
  },
});
