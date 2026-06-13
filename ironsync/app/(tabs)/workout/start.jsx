import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  Alert,
  Modal,
  FlatList,
} from "react-native";
import { useEffect, useCallback, useState } from "react";
import {
  useLocalSearchParams,
  useRouter,
  Stack,
  useFocusEffect,
} from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useWorkoutStore, formatElapsed } from "../../../stores/workoutStore";
import { useRoutinesStore } from "../../../stores/routinesStore";
import { useExercisesStore } from "../../../stores/exercisesStore";
import BackHeader from "../../../components/BackHeader";
import Toast from "react-native-toast-message";
import { formatVolume } from "../../../utils/formatVolume";

export default function WorkoutStartScreen() {
  const router = useRouter();
  const { routineId } = useLocalSearchParams();

  const {
    isActive,
    elapsed,
    isPaused,
    startWorkout,
    finishWorkout,
    togglePause,
    exercises,
    addExercise,
    removeExercise,
    addSet,
    updateSet,
    toggleSetDone,
    removeSet,
    setRestSeconds,
  } = useWorkoutStore();

  const { routines } = useRoutinesStore();
  const {
    pendingExerciseId,
    exercises: allExercises,
    loadExercises,
    clearPendingExerciseId,
  } = useExercisesStore();

  const [exitModal, setExitModal] = useState(false);

  // al montar arranca el entrenamiento si no estaba activo
  useEffect(() => {
    if (isActive) return;

    if (routineId) {
      const routine = routines.find((r) => r._id === routineId);

      startWorkout({
        routineId,
        routineName: routine?.name ?? "Entrenamiento",
        exercises: routine?.exercises ?? [],
      });
    } else {
      startWorkout({
        routineId: null,
        routineName: "Entrenamiento",
        exercises: [],
      });
    }
  }, [routineId]);

  useFocusEffect(
    useCallback(() => {
      if (pendingExerciseId) {
        const ex = allExercises.find((e) => e._id === pendingExerciseId);
        if (ex) addExercise(ex);
        clearPendingExerciseId?.();
      }
    }, [pendingExerciseId]),
  );

  const totalVolume = exercises.reduce((acc, e) => {
    return (
      acc +
      e.sets
        .filter((s) => s.done && s.weight != null && s.reps != null)
        .reduce(
          (sum, s) =>
            sum + (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0),
          0,
        )
    );
  }, 0);

  // finalizar con confirmacion
  const handleFinish = () => {
    setExitModal(true);
  };

  const confirmFinish = () => {
    setExitModal(false);
    finishWorkout();
    Toast.show({
      type: "success",
      text1: "Entrenamiento finalizado",
      text2: "¡Buen trabajo!",
    });
    router.push("/workoutScreen");
  };

  // secciones por ejecicio
  const renderExercise = (ex, exIdx) => {
    const completedSets = ex.sets.filter((s) => s.done).length;
    return (
      <View key={`${ex.exerciseId}-${exIdx}`} style={styles.exerciseCard}>
        <View style={styles.exHeader}>
          <View style={styles.exTitleRow}>
            <View style={styles.exIndex}>
              <Text style={styles.exIndexText}>{exIdx + 1}</Text>
            </View>
            <Text style={styles.exName} numberOfLines={1}>
              {ex.name}
            </Text>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "../../(shared)/viewExercise",
                  params: {
                    id:
                      typeof ex.exerciseId === "object"
                        ? ex.exerciseId._id
                        : ex.exerciseId,
                    returnTo: "workoutView",
                  },
                })
              }
              hitSlop={10}
              style={styles.eyeBtn}
            >
              <Ionicons name="eye-outline" size={18} color="#c9ee01" />
            </Pressable>
          </View>
          <Pressable onPress={() => removeExercise(ex.exerciseId)} hitSlop={8}>
            <Ionicons name="close" size={18} color="#333" />
          </Pressable>
        </View>

        {/* fila descanso */}
        <View style={styles.restRow}>
          <Ionicons name="timer-outline" size={13} color="#c9ee01" />
          <Text style={styles.restLabel}>Descanso</Text>
          <TextInput
            style={styles.restInput}
            keyboardType="number-pad"
            value={String(ex.restSeconds)}
            onChangeText={(v) => {
              const num = parseInt(v) || 0;
              setRestSeconds(ex.exerciseId, num);
            }}
            selectTextOnFocus
            placeholderTextColor="#444"
          />
          <Text style={styles.restUnit}>seg</Text>
        </View>

        {/* cabezera columnas */}
        {ex.sets.length > 0 && (
          <View style={styles.setHeader}>
            <Text style={[styles.setHeaderText, { width: 28 }]}>SET</Text>
            <Text style={[styles.setHeaderText, { flex: 1 }]}>KG</Text>
            <Text style={[styles.setHeaderText, { flex: 1 }]}>REPS</Text>
            <View style={{ width: 50 }} />
          </View>
        )}

        {/*lista de sets */}
        {ex.sets.map((set, setIdx) => (
          <View
            key={setIdx}
            style={[styles.setRow, set.done && styles.setRowDone]}
          >
            {/* numero de sets */}
            <View style={[styles.setNumBox, set.done && styles.setNumBoxDone]}>
              <Text style={[styles.setNum, set.done && styles.setNumDone]}>
                {setIdx + 1}
              </Text>
            </View>

            {/* peso */}
            <TextInput
              style={[styles.setInput, set.done && styles.setInputDone]}
              keyboardType="decimal-pad"
              value={set.weight}
              onChangeText={(v) =>
                updateSet(ex.exerciseId, setIdx, "weight", v)
              }
              placeholder="—"
              placeholderTextColor="#333"
              editable={!set.done}
            />

            {/* reps */}
            <TextInput
              style={[styles.setInput, set.done && styles.setInputDone]}
              keyboardType="number-pad"
              value={set.reps}
              onChangeText={(v) => updateSet(ex.exerciseId, setIdx, "reps", v)}
              placeholder="—"
              placeholderTextColor="#333"
              editable={!set.done}
            />

            {/* acciones */}
            <View style={styles.setActions}>
              <Pressable
                style={[styles.doneBtn, set.done && styles.doneBtnActive]}
                onPress={() => toggleSetDone(ex.exerciseId, setIdx)}
              >
                <Ionicons
                  name={set.done ? "checkmark" : "checkmark-outline"}
                  size={14}
                  color={set.done ? "#090302" : "#333"}
                />
              </Pressable>
              <Pressable
                onPress={() => removeSet(ex.exerciseId, setIdx)}
                hitSlop={6}
              >
                <Ionicons name="remove-circle-outline" size={16} color="#333" />
              </Pressable>
            </View>
          </View>
        ))}

        {/* añadir set */}
        <View style={styles.exFooter}>
          {ex.sets.length > 0 && (
            <Text style={styles.progressText}>
              {completedSets}/{ex.sets.length} sets completados
            </Text>
          )}
          <Pressable
            style={({ pressed }) => [
              styles.addSetBtn,
              pressed && styles.pressed,
            ]}
            onPress={() => addSet(ex.exerciseId)}
          >
            <Ionicons name="add" size={14} color="#c9ee01" />
            <Text style={styles.addSetText}>Añadir set</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackHeader href="/(tabs)/workoutScreen" />

      {/* ── header con cronómetro ── */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerLabel}>EN CURSO</Text>
            <Text style={styles.headerName} numberOfLines={1}>
              {useWorkoutStore.getState().routineName || "Entrenamiento"}
            </Text>
          </View>

          {/* pausa */}
          <Pressable
            style={({ pressed }) => [
              styles.pauseBtn,
              pressed && styles.pressed,
            ]}
            onPress={togglePause}
          >
            <Ionicons
              name={isPaused ? "play" : "pause"}
              size={16}
              color="#090302"
            />
          </Pressable>

          {/* finalizar */}
          <Pressable
            style={({ pressed }) => [
              styles.finishBtn,
              pressed && styles.pressed,
            ]}
            onPress={handleFinish}
          >
            <Text style={styles.finishText}>Finalizar</Text>
          </Pressable>
        </View>

        {/* cronometro grande */}
        <View style={styles.timerRow}>
          <Text style={[styles.timer, isPaused && styles.timerPaused]}>
            {formatElapsed(elapsed)}
          </Text>
          {isPaused && (
            <View style={styles.pausedTag}>
              <Text style={styles.pausedText}>PAUSADO</Text>
            </View>
          )}
        </View>

        {/* stats rapidas */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{exercises.length}</Text>
            <Text style={styles.statLabel}>ejercicios</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {exercises.reduce(
                (acc, e) => acc + e.sets.filter((s) => s.done).length,
                0,
              )}
            </Text>
            <Text style={styles.statLabel}>sets hechos</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {formatVolume(totalVolume)}
              <Text style={styles.statUnit}> kg</Text>
            </Text>
            <Text style={styles.statLabel}>volumen total</Text>
          </View>
        </View>
      </View>

      {/* ── lista de ejercicios ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {exercises.length === 0 ? (
          <View style={styles.emptyExercises}>
            <Ionicons name="barbell-outline" size={32} color="#222" />
            <Text style={styles.emptyTitle}>Sin ejercicios</Text>
            <Text style={styles.emptyText}>
              Añade ejercicios a tu entrenamiento
            </Text>
          </View>
        ) : (
          exercises.map((ex, idx) => renderExercise(ex, idx))
        )}

        {/* boton añadir ejercicio */}
        <Pressable
          style={({ pressed }) => [
            styles.addExerciseBtn,
            pressed && styles.pressed,
          ]}
          onPress={() =>
            router.push({
              pathname: "/(shared)/findExercise",
              params: { returnTo: "workout", routineId },
            })
          }
        >
          <Ionicons name="add-circle-outline" size={18} color="#c9ee01" />
          <Text style={styles.addExerciseText}>Añadir ejercicio</Text>
        </Pressable>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal
        transparent
        visible={exitModal}
        animationType="fade"
        onRequestClose={() => setExitModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setExitModal(false)}
        >
          <View style={styles.modalSheet}>
            <Ionicons
              name="flag-outline"
              size={28}
              color="#c9ee01"
              style={{ marginBottom: 8 }}
            />
            <Text style={styles.modalTitle}>¿Finalizar entrenamiento?</Text>
            <Text style={styles.modalSubtitle}>
              Se guardará el progreso de todos tus sets completados.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.confirmBtn,
                pressed && styles.pressed,
              ]}
              onPress={confirmFinish}
            >
              <Text style={styles.confirmText}>Finalizar</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.cancelBtn,
                pressed && styles.pressed,
              ]}
              onPress={() => setExitModal(false)}
            >
              <Text style={styles.cancelText}>Seguir entrenando</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 110,
    flex: 1,
    backgroundColor: "#090302",
  },

  header: {
    backgroundColor: "#0e0e00",
    borderBottomWidth: 0.5,
    borderBottomColor: "#1e1e00",
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  headerLabel: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  headerName: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 2,
  },
  pauseBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
  },
  finishBtn: {
    backgroundColor: "#1a1a00",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  finishText: {
    color: "#c9ee01",
    fontSize: 13,
    fontWeight: "700",
  },

  timerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  timer: {
    color: "#fff",
    fontSize: 48,
    fontWeight: "800",
    letterSpacing: -1,
    fontVariant: ["tabular-nums"],
  },
  timerPaused: {
    color: "#555",
  },
  pausedTag: {
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#333",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  pausedText: {
    color: "#555",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },

  statsRow: {
    flexDirection: "row",
    gap: 0,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  statDivider: {
    width: 0.5,
    backgroundColor: "#c9ee01",
    marginVertical: 2,
  },
  statValue: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "800",
    textAlign: "center",
    flexShrink: 1,
    maxWidth: "100%",
  },
  statUnit: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888",
  },
  statLabel: {
    color: "#555",
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 0.5,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  exerciseCard: {
    backgroundColor: "#151515",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: "#222",
  },
  exHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  exTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  exIndex: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  exIndexText: {
    color: "#c9ee01",
    fontSize: 11,
    fontWeight: "700",
  },
  exName: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
  },

  eyeBtn: {
    marginRight: 8,
    padding: 4,
    borderRadius: 8,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },

  restRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
    alignSelf: "flex-start",
    backgroundColor: "#1a1a1a",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  restLabel: {
    color: "#666",
    fontSize: 11,
    fontWeight: "600",
  },
  restInput: {
    color: "#c9ee01",
    fontSize: 13,
    fontWeight: "800",
    minWidth: 32,
    textAlign: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#c9ee0155",
    paddingVertical: 0,
    fontVariant: ["tabular-nums"],
  },
  restUnit: {
    color: "#444",
    fontSize: 11,
    fontWeight: "600",
  },

  setHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  setHeaderText: {
    color: "#333",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    textAlign: "center",
  },

  setRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: "#1a1a1a",
  },
  setRowDone: {
    backgroundColor: "#1a2000",
    borderWidth: 0.5,
    borderColor: "#2e3a00",
  },
  setNumBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  setNumBoxDone: {
    backgroundColor: "#2e3a00",
  },
  setNum: {
    color: "#555",
    fontSize: 11,
    fontWeight: "700",
  },
  setNumDone: {
    color: "#c9ee01",
  },
  setInput: {
    flex: 1,
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: "#2a2a2a",
    fontVariant: ["tabular-nums"],
  },
  setInputDone: {
    color: "#c9ee01",
    borderBottomColor: "#2e3a00",
  },
  setActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: 50,
    justifyContent: "flex-end",
  },
  doneBtn: {
    width: 26,
    height: 26,
    borderRadius: 7,
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
  },
  doneBtnActive: {
    backgroundColor: "#c9ee01",
  },

  exFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderTopColor: "#1e1e1e",
  },
  progressText: {
    color: "#444",
    fontSize: 11,
    fontWeight: "500",
  },
  addSetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#1a2000",
    borderWidth: 0.5,
    borderColor: "#2e3a00",
  },
  addSetText: {
    color: "#c9ee01",
    fontSize: 12,
    fontWeight: "700",
  },

  emptyExercises: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  emptyText: {
    color: "#444",
    fontSize: 13,
    textAlign: "center",
  },

  addExerciseBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#405200",
    borderStyle: "dashed",
    marginTop: 4,
  },
  addExerciseText: {
    color: "#c9ee01",
    fontSize: 13,
    fontWeight: "700",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#111",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 0.5,
    borderTopColor: "#222",
    alignItems: "center",
    gap: 12,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  modalSubtitle: {
    color: "#555",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 4,
  },

  restGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "center",
    marginTop: 4,
  },
  restOption: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  restOptionActive: {
    backgroundColor: "#c9ee01",
    borderColor: "#c9ee01",
  },
  restOptionText: {
    color: "#888",
    fontSize: 14,
    fontWeight: "600",
  },
  restOptionTextActive: {
    color: "#090302",
    fontWeight: "800",
  },

  confirmBtn: {
    width: "100%",
    backgroundColor: "#c9ee01",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
  },
  confirmText: {
    color: "#090302",
    fontSize: 15,
    fontWeight: "800",
  },
  cancelBtn: {
    width: "100%",
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelText: {
    color: "#555",
    fontSize: 14,
    fontWeight: "600",
  },

  pressed: {
    opacity: 0.65,
  },
});
