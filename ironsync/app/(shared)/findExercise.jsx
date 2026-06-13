import {
  View,
  TextInput,
  FlatList,
  Text,
  Pressable,
  Image,
  StyleSheet,
} from "react-native";
import { useEffect, useState, useCallback } from "react";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { useExercisesStore } from "../../stores/exercisesStore.js";
import { Ionicons } from "@expo/vector-icons";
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

export default function ExerciseSelector() {
  const { exercises, loadExercises, pendingExerciseId } = useExercisesStore();
  const [search, setSearch] = useState("");
  const [muscleFilter, setMuscleFilter] = useState("all");
  const [equipFilter, setEquipFilter] = useState("all");

  const router = useRouter();
  // Recibe returnTo y routineId para saber adonde volver
  const { returnTo, routineId } = useLocalSearchParams();

  useEffect(() => {
    loadExercises();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (pendingExerciseId && returnTo === "manageRoutine") {
        router.back();
      }
    }, [pendingExerciseId, returnTo]),
  );

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : str;

  const muscles = [
    "all",
    ...new Set(exercises.flatMap((ex) => ex.musculos_principales ?? [])),
  ];

  const equips = [
    "all",
    ...new Set(exercises.map((ex) => ex.equipamiento).filter(Boolean)),
  ];

  const filtered = exercises.filter((ex) => {
    const matchSearch = ex.nombre.toLowerCase().includes(search.toLowerCase());
    const matchMuscle =
      muscleFilter === "all" || ex.musculos_principales?.includes(muscleFilter);
    const matchEquip = equipFilter === "all" || ex.equipamiento === equipFilter;
    return matchSearch && matchMuscle && matchEquip;
  });

  return (
    <View style={styles.container}>
      <BackHeader />

      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color="#555" />
        <TextInput
          placeholder="Buscar ejercicio..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#555"
          style={styles.input}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={16} color="#555" />
          </Pressable>
        )}
      </View>

      <Text style={styles.filterLabel}>MÚSCULO</Text>
      <View style={styles.filters}>
        <FlatList
          horizontal
          data={muscles}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setMuscleFilter(item)}
              style={[styles.chip, muscleFilter === item && styles.activeChip]}
            >
              <Text
                style={[
                  styles.chipText,
                  muscleFilter === item && styles.activeChipText,
                ]}
              >
                {capitalize(item)}
              </Text>
            </Pressable>
          )}
        />
      </View>

      <Text style={styles.filterLabel}>EQUIPAMIENTO</Text>
      <View style={styles.filters}>
        <FlatList
          horizontal
          data={equips}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setEquipFilter(item)}
              style={[styles.chip, equipFilter === item && styles.activeChip]}
            >
              <Text
                style={[
                  styles.chipText,
                  equipFilter === item && styles.activeChipText,
                ]}
              >
                {capitalize(item)}
              </Text>
            </Pressable>
          )}
        />
      </View>

      <Text style={styles.count}>{filtered.length} ejercicios</Text>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 4, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/(shared)/viewExercise",
                params: {
                  id: item._id,
                  returnTo,
                  routineId,
                },
              })
            }
            style={({ pressed }) => [
              styles.card,
              pressed && styles.cardPressed,
            ]}
          >
            <Image
              source={exerciseImages[item.imagen]}
              style={styles.image}
              resizeMode="cover"
            />
            <View style={styles.info}>
              <Text style={styles.name}>{item.nombre}</Text>
              <View style={styles.metaRow}>
                <Ionicons name="flash" size={12} color="#c9ee01" />
                <Text style={styles.metaText}>
                  {item.musculos_principales?.map(capitalize).join(", ")}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Ionicons name="barbell-outline" size={12} color="#c9ee01" />
                <Text style={styles.metaText}>
                  {capitalize(item.equipamiento)}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#333" />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090302",
    padding: 16,
    paddingTop: 120,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  input: { flex: 1, color: "#fff", paddingVertical: 11, fontSize: 13 },
  filterLabel: {
    color: "#444",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: 8,
  },
  filters: { marginBottom: 18 },
  chip: {
    backgroundColor: "#1a1a1a",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginRight: 7,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
  },
  activeChip: { backgroundColor: "#c9ee01", borderColor: "#c9ee01" },
  chipText: { color: "#666", fontSize: 13 },
  activeChipText: { color: "#090302", fontWeight: "600" },
  count: { color: "#444", fontSize: 12, textAlign: "right", marginBottom: 14 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#151515",
    padding: 10,
    marginBottom: 8,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#222",
    gap: 12,
  },
  cardPressed: { opacity: 0.7 },
  image: { width: 78, height: 78, borderRadius: 10 },
  info: { flex: 1, gap: 6 },
  name: { color: "#fff", fontSize: 14, fontWeight: "700", marginBottom: 2 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  metaText: { color: "#666", fontSize: 13 },
});
