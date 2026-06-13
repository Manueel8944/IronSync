import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState, useCallback } from "react";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import DraggableFlatList, {
  ScaleDecorator,
} from "react-native-draggable-flatlist";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { useRoutinesStore } from "../../../stores/routinesStore";
import { useExercisesStore } from "../../../stores/exercisesStore";

import Toast from "react-native-toast-message";
import BackHeader from "../../../components/BackHeader";

const DIFFICULTIES = ["Facil", "Intermedio", "Avanzado"];
const difficultyColors = {
  Facil: "#c9ee01",
  Intermedio: "#ffb300",
  Avanzado: "#ff4d4d",
};

export default function manageRoutineScreen() {
  const router = useRouter();
  const { id, addExerciseId } = useLocalSearchParams();
  const isEditing = !!id;

  const { routines, createRoutine, updateRoutine, loading } =
    useRoutinesStore();
  const {
    exercises: allExercises,
    pendingExerciseId,
    clearPendingExerciseId,
  } = useExercisesStore();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("Facil");
  const [exercises, setExercises] = useState([]);

  useEffect(() => {
    if (isEditing) {
      const routine = routines.find((r) => r._id === id);
      if (routine) {
        setName(routine.name);
        setDescription(routine.description || "");
        setDifficulty(routine.difficulty || "Facil");
        setExercises(
          (routine.exercises || []).map((ex) => ({
            ...ex,
            key: ex._id || String(Math.random()),
          })),
        );
      }
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      const exerciseIdToAdd = addExerciseId || pendingExerciseId;
      if (exerciseIdToAdd) {
        const exercise = allExercises.find((e) => e._id === exerciseIdToAdd);
        if (exercise) {
          setExercises((prev) => [
            ...prev,
            {
              exerciseId: exercise,
              sets: 3,
              reps: 10,
              rest: 90,
              key: `${exercise._id}-${Date.now()}`,
            },
          ]);
        }
        if (addExerciseId) router.setParams({ addExerciseId: undefined });
        if (pendingExerciseId) clearPendingExerciseId();
      }
    }, [addExerciseId, pendingExerciseId, allExercises]),
  );

  const handleRemoveExercise = (key) =>
    setExercises((prev) => prev.filter((ex) => ex.key !== key));

  const handleUpdateExercise = (key, field, value) =>
    setExercises((prev) =>
      prev.map((ex) => (ex.key === key ? { ...ex, [field]: value } : ex)),
    );

  const handleSave = async () => {
    if (!name.trim()) {
      Toast.show({
        type: "error",
        text1: "ERROR",
        text2: "Nombre requerido. Añade un nombre a la rutina.",
      });
      return;
    }
    const payload = {
      name: name.trim(),
      description: description.trim(),
      difficulty,
      exercises: exercises.map(({ key, exerciseId, name, ...rest }) => ({
        ...rest,
        exerciseId: exerciseId?._id,
        name: exerciseId?.nombre,
      })),
    };
    try {
      if (isEditing) {
        await updateRoutine(id, payload);
      } else {
        await createRoutine(payload);
      }
      Toast.show({
        type: "success",
        text1: "Correcto",
        text2: "Rutina guardada correctamente.",
      });
      router.back();
    } catch (err) {
      Toast.show({
        type: "error",
        text1: "Error al guardar la rutina",
        text2: err.response?.data?.message || err.message,
      });
    }
  };

  const goToFindExercise = () =>
    router.push({
      pathname: "/(shared)/findExercise",
      params: { returnTo: "manageRoutine", routineId: id },
    });

  const ListHeader = (
    <View>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.subtitle}>
            {isEditing ? "EDITAR RUTINA" : "CREAR RUTINA"}
          </Text>
          <Text style={styles.title}>
            {isEditing ? "Editar rutina" : "Nueva rutina"}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>INFORMACIÓN</Text>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>NOMBRE</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Ej. Push"
          placeholderTextColor="#333"
        />
      </View>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>DESCRIPCIÓN (opcional)</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          value={description}
          onChangeText={setDescription}
          placeholder="Añade una descripción..."
          placeholderTextColor="#333"
          multiline
          numberOfLines={3}
        />
      </View>

      <Text style={[styles.sectionLabel, { marginBottom: 10 }]}>
        DIFICULTAD
      </Text>
      <View style={styles.diffRow}>
        {DIFFICULTIES.map((d) => (
          <Pressable
            key={d}
            style={({ pressed }) => [
              styles.diffChip,
              difficulty === d && [
                d === "Facil" && styles.easy,
                d === "Intermedio" && styles.medium,
                d === "Avanzado" && styles.hard,
              ],
              pressed && styles.pressed,
            ]}
            onPress={() => setDifficulty(d === difficulty ? null : d)}
          >
            <Text
              style={[
                styles.diffText,
                difficulty === d && { color: difficultyColors[d] },
              ]}
            >
              {d}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.exSectionHeader}>
        <Text style={styles.sectionTitle}>
          Ejercicios{" "}
          {exercises.length > 0 && (
            <Text style={styles.exCount}>{exercises.length}</Text>
          )}
        </Text>
        <Pressable
          style={({ pressed }) => [styles.addExBtn, pressed && styles.pressed]}
          onPress={goToFindExercise}
        >
          <Ionicons name="add" size={16} color="#c9ee01" />
          <Text style={styles.addExText}>Añadir</Text>
        </Pressable>
      </View>

      {exercises.length === 0 && (
        <Pressable
          style={({ pressed }) => [
            styles.emptyExercises,
            pressed && styles.pressed,
          ]}
          onPress={goToFindExercise}
        >
          <Ionicons name="add-circle-outline" size={28} color="#2a2a2a" />
          <Text style={styles.emptyExText}>Añade ejercicios a tu rutina</Text>
        </Pressable>
      )}
    </View>
  );

  const ListFooter = (
    <View>
      {exercises.length > 0 && (
        <Text style={styles.dragHint}>mantén pulsado para reordenar</Text>
      )}
      <Pressable
        style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#090302" />
        ) : (
          <>
            <Ionicons
              name={isEditing ? "checkmark" : "add"}
              size={18}
              color="#090302"
            />
            <Text style={styles.saveText}>
              {isEditing ? "Guardar cambios" : "Crear rutina"}
            </Text>
          </>
        )}
      </Pressable>
      <View style={{ height: 40 }} />
    </View>
  );

  const renderExercise = ({ item, drag, isActive, getIndex }) => {
    const index = getIndex();
    return (
      <ScaleDecorator>
        <View style={[styles.exCard, isActive && styles.exCardActive]}>
          <View style={styles.exHeader}>
            <View style={styles.exNum}>
              <Text style={styles.exNumText}>{index + 1}</Text>
            </View>
            <Text style={styles.exName} numberOfLines={1}>
              {item.exerciseId?.nombre || "Ejercicio"}
            </Text>
            <Pressable onLongPress={drag} hitSlop={8}>
              <Ionicons
                name="reorder-three-outline"
                size={20}
                color="#2a2a2a"
              />
            </Pressable>
            <Pressable
              onPress={() => handleRemoveExercise(item.key)}
              hitSlop={8}
            >
              <Ionicons name="close" size={18} color="#333" />
            </Pressable>
          </View>
          <View style={styles.exStats}>
            <View style={styles.statCell}>
              <Text style={styles.statLabel}>SERIES</Text>
              <TextInput
                style={styles.statInput}
                value={String(item.sets)}
                keyboardType="numeric"
                onChangeText={(v) => handleUpdateExercise(item.key, "sets", v)}
              />
            </View>
            <View style={[styles.statCell, styles.statCellBorder]}>
              <Text style={styles.statLabel}>REPS</Text>
              <TextInput
                style={styles.statInput}
                value={String(item.reps)}
                keyboardType="numeric"
                onChangeText={(v) => handleUpdateExercise(item.key, "reps", v)}
              />
            </View>
            <View style={[styles.statCell, styles.statCellBorder]}>
              <Text style={styles.statLabel}>DESCANSO (s)</Text>
              <TextInput
                style={styles.statInput}
                value={String(item.rest)}
                keyboardType="numeric"
                onChangeText={(v) =>
                  handleUpdateExercise(item.key, "rest", Number(v) || 0)
                }
              />
            </View>
          </View>
        </View>
      </ScaleDecorator>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BackHeader />
      <View style={styles.container}>
        <DraggableFlatList
          data={exercises}
          keyExtractor={(item) => item.key}
          renderItem={renderExercise}
          onDragEnd={({ data }) => setExercises(data)}
          ListHeaderComponent={ListHeader}
          ListFooterComponent={ListFooter}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
        />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090302",
  },
  listContent: {
    paddingTop: 120,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  subtitle: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "800",
    marginTop: 4,
  },
  sectionLabel: {
    color: "#444",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: 8,
  },
  inputWrapper: {
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  inputLabel: {
    color: "#555",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
    padding: 0,
  },
  inputMultiline: {
    minHeight: 60,
    textAlignVertical: "top",
  },
  diffRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },
  diffChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#222",
    alignItems: "center",
  },
  diffText: {
    color: "#555",
    fontSize: 12,
    fontWeight: "600",
  },
  easy: {
    backgroundColor: "#1e2600",
    borderColor: "#c9ee01",
  },
  medium: {
    backgroundColor: "#2a1f00",
    borderColor: "#ffb300",
  },
  hard: {
    backgroundColor: "#2a0000",
    borderColor: "#ff4d4d",
  },

  exSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  exCount: {
    color: "#555",
    fontWeight: "400",
  },
  addExBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  addExText: {
    color: "#c9ee01",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyExercises: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 32,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#1a1a1a",
    borderStyle: "dashed",
    marginBottom: 12,
  },
  emptyExText: {
    color: "#333",
    fontSize: 13,
  },
  exCard: {
    backgroundColor: "#151515",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#222",
    marginBottom: 10,
    overflow: "hidden",
  },
  exCardActive: {
    borderColor: "#c9ee01",
    backgroundColor: "#1a1a00",
  },
  exHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#1e1e1e",
  },
  exNum: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    alignItems: "center",
    justifyContent: "center",
  },
  exNumText: {
    color: "#666",
    fontSize: 11,
    fontWeight: "700",
  },
  exName: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  exStats: {
    flexDirection: "row",
  },
  statCell: {
    flex: 1,
    padding: 10,
  },
  statCellBorder: {
    borderLeftWidth: 0.5,
    borderLeftColor: "#1e1e1e",
  },
  statLabel: {
    color: "#444",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  statInput: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    padding: 0,
  },
  dragHint: {
    color: "#2a2a2a",
    fontSize: 10,
    textAlign: "center",
    marginTop: 2,
    marginBottom: 8,
  },
  saveBtn: {
    backgroundColor: "#c9ee01",
    borderRadius: 14,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
  },
  saveText: {
    color: "#090302",
    fontSize: 15,
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.65,
  },
});
