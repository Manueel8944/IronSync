import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
} from "react-native";
import { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { BASE_URL } from "../constants/consts";
import { useAuthStore } from "../stores/authStore";
import { useFeedStore } from "../stores/feedStore";

export default function CreatePostModal({ visible, onClose }) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [visibility, setVisibility] = useState("public");
  const [step, setStep] = useState("compose");
  const [workouts, setWorkouts] = useState([]);
  const [loadingWorkouts, setLoadingWorkouts] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState(null);

  const token = useAuthStore((s) => s.token);
  const createPost = useFeedStore((s) => s.createPost);
  const headers = { headers: { Authorization: token } };

  useEffect(() => {
    if (visible) {
      setContent("");
      setVisibility("public");
      setSelectedWorkout(null);
      setStep("compose");
    }
  }, [visible]);

  const loadWorkouts = async () => {
    setLoadingWorkouts(true);
    try {
      const { data } = await axios.get(`${BASE_URL}/workouts`, headers);
      setWorkouts(Array.isArray(data) ? data : (data.workouts ?? []));
    } catch {
      setWorkouts([]);
    } finally {
      setLoadingWorkouts(false);
    }
  };

  const openWorkoutPicker = () => {
    setStep("pickWorkout");
    loadWorkouts();
  };

  const pickWorkout = (workout) => {
    setSelectedWorkout(workout);
    setStep("compose");
  };

  const handleSubmit = async () => {
    if (!content.trim() && !selectedWorkout) return;
    setLoading(true);
    try {
      const workoutSnapshot = selectedWorkout
        ? {
            durationSeconds: selectedWorkout.time ?? 0,
            totalVolume: selectedWorkout.totalVolume ?? 0,
            totalExercises: selectedWorkout.exercises?.length ?? 0,
            totalSets:
              selectedWorkout.exercises?.reduce(
                (acc, ex) => acc + (ex.sets?.length ?? 0),
                0,
              ) ?? 0,
          }
        : null;

      await createPost({
        content: content.trim(),
        workoutId: selectedWorkout?._id ?? null,
        workoutSnapshot,
        visibility,
      });

      onClose();
    } catch {
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.sheet}>
          <View style={styles.handle} />

          {step === "compose" ? (
            <ComposeStep
              content={content}
              setContent={setContent}
              visibility={visibility}
              setVisibility={setVisibility}
              selectedWorkout={selectedWorkout}
              onClearWorkout={() => setSelectedWorkout(null)}
              onPickWorkout={openWorkoutPicker}
              onSubmit={handleSubmit}
              onClose={onClose}
              loading={loading}
            />
          ) : (
            <WorkoutPickerStep
              workouts={workouts}
              loading={loadingWorkouts}
              onPick={pickWorkout}
              onBack={() => setStep("compose")}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function ComposeStep({
  content,
  setContent,
  visibility,
  setVisibility,
  selectedWorkout,
  onClearWorkout,
  onPickWorkout,
  onSubmit,
  onClose,
  loading,
}) {
  const canSubmit = content.trim() || selectedWorkout;

  return (
    <>
      <View style={styles.sheetHeader}>
        <Text style={styles.sheetTitle}>Nuevo post</Text>
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <Ionicons name="close" size={18} color="#555" />
        </Pressable>
      </View>

      <TextInput
        style={styles.input}
        placeholder="¿Cómo fue el entreno? Cuéntalo…"
        placeholderTextColor="#333"
        value={content}
        onChangeText={setContent}
        multiline
        maxLength={1000}
        autoFocus
      />
      <Text style={styles.charCount}>{content.length}/1000</Text>

      {selectedWorkout ? (
        <View style={styles.selectedWorkout}>
          <Ionicons name="barbell-outline" size={14} color="#c9ee01" />
          <Text style={styles.selectedWorkoutName} numberOfLines={1}>
            {selectedWorkout.routineName ??
              selectedWorkout.routineId?.name ??
              "Entreno"}
          </Text>
          <Text style={styles.selectedWorkoutMeta}>
            {formatDuration(selectedWorkout.time)} ·{" "}
            {selectedWorkout.exercises?.length ?? 0} ejerc.
          </Text>
          <Pressable onPress={onClearWorkout} style={styles.clearBtn}>
            <Ionicons name="close-circle" size={16} color="#444" />
          </Pressable>
        </View>
      ) : (
        <Pressable style={styles.addWorkoutBtn} onPress={onPickWorkout}>
          <Ionicons name="barbell-outline" size={14} color="#555" />
          <Text style={styles.addWorkoutText}>Añadir entreno</Text>
          <Ionicons
            name="chevron-forward"
            size={12}
            color="#333"
            style={{ marginLeft: "auto" }}
          />
        </Pressable>
      )}

      <View style={styles.visibilityRow}>
        {["public", "friends"].map((v) => (
          <Pressable
            key={v}
            style={[styles.visOpt, visibility === v && styles.visOptActive]}
            onPress={() => setVisibility(v)}
          >
            <Ionicons
              name={
                v === "public"
                  ? "globe-outline"
                  : v === "friends"
                    ? "people-outline"
                    : "lock-closed-outline"
              }
              size={12}
              color={visibility === v ? "#c9ee01" : "#444"}
            />
            <Text
              style={[
                styles.visOptText,
                visibility === v && { color: "#c9ee01" },
              ]}
            >
              {v === "public" ? "Público" : "Amigos"}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.submitBtn,
          !canSubmit && styles.submitBtnDisabled,
          pressed && canSubmit && { opacity: 0.8 },
        ]}
        onPress={handleSubmit}
        disabled={!canSubmit || loading}
      >
        {loading ? (
          <ActivityIndicator size={16} color="#090302" />
        ) : (
          <Text style={styles.submitText}>Publicar</Text>
        )}
      </Pressable>
    </>
  );

  function handleSubmit() {
    if (canSubmit && !loading) onSubmit();
  }
}

function WorkoutPickerStep({ workouts, loading, onPick, onBack }) {
  return (
    <>
      <View style={styles.sheetHeader}>
        <Pressable onPress={onBack} style={styles.closeBtn}>
          <Ionicons name="arrow-back" size={18} color="#fff" />
        </Pressable>
        <Text style={styles.sheetTitle}>Elige un entreno</Text>
        <View style={{ width: 36 }} />
      </View>

      {loading ? (
        <View style={styles.pickerLoader}>
          <ActivityIndicator color="#c9ee01" />
        </View>
      ) : workouts.length === 0 ? (
        <View style={styles.pickerEmpty}>
          <Ionicons name="barbell-outline" size={28} color="#333" />
          <Text style={styles.pickerEmptyText}>Sin entrenos completados</Text>
        </View>
      ) : (
        <FlatList
          data={workouts}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          style={styles.pickerList}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [
                styles.workoutRow,
                pressed && { opacity: 0.7 },
              ]}
              onPress={() => onPick(item)}
            >
              <View style={styles.workoutRowIcon}>
                <Ionicons name="barbell-outline" size={16} color="#c9ee01" />
              </View>
              <View style={styles.workoutRowInfo}>
                <Text style={styles.workoutRowName} numberOfLines={1}>
                  {item.routineName ?? item.routineId?.name ?? "Entreno libre"}
                </Text>
                <Text style={styles.workoutRowMeta}>
                  {formatDuration(item.time)} · {item.exercises?.length ?? 0}{" "}
                  ejercicios · {formatDate(item.createdAt)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={14} color="#333" />
            </Pressable>
          )}
        />
      )}
    </>
  );
}

function formatDuration(secs) {
  if (!secs) return "—";
  const m = Math.floor(secs / 60);
  if (m < 60) return `${m}min`;
  return `${Math.floor(m / 60)}h ${m % 60}min`;
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    backgroundColor: "#111",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
    borderWidth: 0.5,
    borderColor: "#222",
    gap: 14,
    maxHeight: "85%",
  },
  handle: {
    alignSelf: "center",
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#2a2a2a",
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetTitle: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#222",
    alignItems: "center",
    justifyContent: "center",
  },

  input: {
    backgroundColor: "#0e0e0e",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 14,
    padding: 14,
    color: "#fff",
    fontSize: 14,
    minHeight: 90,
    textAlignVertical: "top",
  },
  charCount: {
    color: "#333",
    fontSize: 11,
    textAlign: "right",
    marginTop: -8,
  },

  addWorkoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#0e0e0e",
    borderWidth: 0.5,
    borderColor: "#222",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  addWorkoutText: {
    color: "#555",
    fontSize: 13,
    fontWeight: "600",
  },

  selectedWorkout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#0e1600",
    borderWidth: 0.5,
    borderColor: "#2a3300",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  selectedWorkoutName: {
    color: "#c9ee01",
    fontSize: 13,
    fontWeight: "700",
    flex: 1,
  },
  selectedWorkoutMeta: {
    color: "#666",
    fontSize: 11,
  },
  clearBtn: {
    padding: 2,
  },

  visibilityRow: {
    flexDirection: "row",
    gap: 8,
  },
  visOpt: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#0e0e0e",
    borderWidth: 0.5,
    borderColor: "#222",
  },
  visOptActive: {
    backgroundColor: "#1e2600",
    borderColor: "#c9ee01",
  },
  visOptText: {
    color: "#444",
    fontSize: 11,
    fontWeight: "700",
  },

  submitBtn: {
    backgroundColor: "#c9ee01",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  submitBtnDisabled: {
    opacity: 0.35,
  },
  submitText: {
    color: "#090302",
    fontSize: 15,
    fontWeight: "800",
  },

  // Picker
  pickerList: {
    maxHeight: 320,
  },
  pickerLoader: {
    paddingVertical: 40,
    alignItems: "center",
  },
  pickerEmpty: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 10,
  },
  pickerEmptyText: {
    color: "#444",
    fontSize: 13,
  },
  workoutRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#1a1a1a",
  },
  workoutRowIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#2a3300",
    alignItems: "center",
    justifyContent: "center",
  },
  workoutRowInfo: {
    flex: 1,
    gap: 2,
  },
  workoutRowName: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  workoutRowMeta: {
    color: "#444",
    fontSize: 11,
  },
});
