import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useExercisesStore } from "../../stores/exercisesStore";
import BackHeader from "../../components/BackHeader";

const exerciseImages = {
  press_banca_plano: require("../../assets/images/exercises/press_banca_plano.gif"),
  sentadilla: require("../../assets/images/exercises/sentadilla.gif"),
  peso_muerto_convencional: require("../../assets/images/exercises/peso_muerto_convencional.gif"),
  press_militar_de_pie: require("../../assets/images/exercises/press_militar_de_pie.gif"),
  dominadas: require("../../assets/images/exercises/dominadas.gif"),
  fondos_en_paralelas: require("../../assets/images/exercises/fondos_en_paralelas.gif"),
  remo_con_barra_agarre_prono: require("../../assets/images/exercises/remo_con_barra_agarre_prono.gif"),
  press_inclinado: require("../../assets/images/exercises/press_inclinado.gif"),
  hip_thrust: require("../../assets/images/exercises/hip_thrust.gif"),
  zancadas_inversas: require("../../assets/images/exercises/zancadas_inversas.gif"),
  curl_de_biceps_z: require("../../assets/images/exercises/curl_de_biceps_z.gif"),
  extensiones_de_triceps: require("../../assets/images/exercises/extensiones_de_triceps.gif"),
  elevaciones_laterales: require("../../assets/images/exercises/elevaciones_laterales.gif"),
  prensa_de_piernas: require("../../assets/images/exercises/prensa_de_piernas.gif"),
  curl_martillo: require("../../assets/images/exercises/curl_martillo.gif"),
  remo_agarre_gironda: require("../../assets/images/exercises/remo_agarre_gironda.gif"),
  aperturas_en_banco_plano: require("../../assets/images/exercises/aperturas_en_banco_plano.gif"),
  elevaciones_de_piernas_colgado: require("../../assets/images/exercises/elevaciones_de_piernas_colgado.gif"),
  rueda_abdominal: require("../../assets/images/exercises/rueda_abdominal.gif"),
  paseo_del_granjero: require("../../assets/images/exercises/paseo_del_granjero.gif"),
};

export default function ExerciseDetail() {
  const { id, returnTo, routineId } = useLocalSearchParams();
  const { selectedExercise, loadExerciseById, setPendingExerciseId } =
    useExercisesStore();
  const router = useRouter();

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : str;

  useEffect(() => {
    console.log("Cargando ejercicio con ID:", id);
    loadExerciseById(id);
  }, [id]);

  if (!selectedExercise) return null;

  const handleAdd = () => {
    if (returnTo === "manageRoutine") {
      setPendingExerciseId(id);
      router.back();
    } else if (returnTo === "workout") {
      router.push("/workout/start");
      setPendingExerciseId(id);
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <BackHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <Text style={styles.title}>{selectedExercise.nombre}</Text>

        <View style={styles.imageWrapper}>
          <Image
            source={exerciseImages[selectedExercise.imagen]}
            style={styles.image}
            resizeMode="cover"
          />
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Músculos</Text>
        <View style={styles.muscleRow}>
          <View style={styles.muscleBox}>
            <Text style={styles.muscleLabel}>Principal</Text>
            <View style={styles.pillRow}>
              {selectedExercise.musculos_principales.map((m, i) => (
                <View key={i} style={[styles.pill, styles.pillPrimary]}>
                  <Text style={styles.pillPrimaryText}>{capitalize(m)}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={styles.muscleBox}>
            <Text style={styles.muscleLabel}>Secundario</Text>
            <View style={styles.pillRow}>
              {selectedExercise.musculos_secundarios.map((m, i) => (
                <View key={i} style={[styles.pill, styles.pillSecondary]}>
                  <Text style={styles.pillSecondaryText}>{capitalize(m)}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Equipamiento</Text>
        <View style={styles.equipRow}>
          <Ionicons name="barbell-outline" size={14} color="#c9ee01" />
          <Text style={styles.equipText}>
            {capitalize(selectedExercise.equipamiento)}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Instrucciones</Text>
        {selectedExercise.instrucciones.map((step, i) => (
          <View key={i} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{i + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}

        <View style={{ height: returnTo !== "workoutView" ? 100 : 40 }} />
      </ScrollView>

      {returnTo !== "workoutView" && (
        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.addBtn,
              pressed && styles.addBtnPressed,
            ]}
            onPress={handleAdd}
          >
            <Ionicons name="add" size={20} color="#090302" />
            <Text style={styles.addBtnText}>
              {returnTo === "manageRoutine"
                ? "Añadir a rutina"
                : "Añadir ejercicio"}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090302",
    paddingTop: 110,
  },
  scroll: {
    padding: 16,
  },
  imageWrapper: {
    width: "100%",
    height: 330,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#151515",
    marginBottom: 18,
    borderWidth: 0.5,
    borderColor: "#222",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 16,
  },
  divider: {
    height: 0.5,
    backgroundColor: "#1e1e1e",
    marginBottom: 18,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 14,
  },
  muscleRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  muscleBox: {
    flex: 1,
    backgroundColor: "#151515",
    borderRadius: 12,
    padding: 12,
    borderWidth: 0.5,
    borderColor: "#222",
  },
  muscleLabel: {
    color: "#444",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  pill: {
    borderRadius: 20,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  pillPrimary: {
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
  },
  pillPrimaryText: {
    color: "#c9ee01",
    fontSize: 12,
    fontWeight: "600",
  },
  pillSecondary: {
    backgroundColor: "#1e1e1e",
    borderWidth: 0.5,
    borderColor: "#333",
  },
  pillSecondaryText: {
    color: "#888",
    fontSize: 12,
  },
  equipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 18,
  },
  equipText: {
    color: "#888",
    fontSize: 13,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 1,
  },
  stepNumberText: {
    color: "#c9ee01",
    fontSize: 12,
    fontWeight: "700",
  },
  stepText: {
    flex: 1,
    color: "#aaa",
    fontSize: 14,
    lineHeight: 22,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
    backgroundColor: "#090302",
    borderTopWidth: 0.5,
    borderTopColor: "#1a1a1a",
  },
  addBtn: {
    backgroundColor: "#c9ee01",
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addBtnPressed: {
    opacity: 0.85,
  },
  addBtnText: {
    color: "#090302",
    fontSize: 15,
    fontWeight: "700",
  },
});
