import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Animated,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useRoutinesStore } from "../../stores/routinesStore";
import { useWorkoutStore, formatElapsed } from "../../stores/workoutStore";
import TabBar from "../../components/TabBar";

export default function WorkoutScreen() {
  const router = useRouter();
  const { routines, loadRoutines, loading } = useRoutinesStore();
  const { isActive, elapsed, routineId: activeRoutineId } = useWorkoutStore();

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadRoutines();
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.04,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isActive]);

  const handleStart = (routine) => {
    router.push({
      pathname: "/workout/start",
      params: { routineId: routine._id },
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* header */}
        <View style={styles.heroSection}>
          <Text style={styles.eyebrow}>ENTRENAR</Text>
          <Text style={styles.heroTitle}>¿Listo{"\n"}para hoy?</Text>
        </View>

        {/* banner de emepezar */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <Pressable
            style={({ pressed }) => [
              isActive ? styles.activeBanner : styles.inactiveBanner,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/workout/start")}
          >
            {isActive ? (
              <>
                <View style={styles.activeBannerLeft}>
                  <View style={styles.activeDot} />
                  <View>
                    <Text style={styles.activeBannerLabel}>EN CURSO</Text>
                    <Text style={styles.activeBannerTime}>
                      {formatElapsed(elapsed)}
                    </Text>
                  </View>
                </View>
                <View style={styles.activeBannerRight}>
                  <Text style={styles.activeBannerCta}>Continuar</Text>
                  <Ionicons name="arrow-forward" size={14} color="#c9ee01" />
                </View>
              </>
            ) : (
              <>
                <View style={styles.activeBannerLeft}>
                  <View
                    style={[styles.inactiveDot, { backgroundColor: "#c9ee01" }]}
                  />
                  <View>
                    <Text style={styles.inactiveTitle}>
                      LISTO PARA ENTRENAR
                    </Text>
                    <Text style={styles.inactiveSubtitle}>Empieza ahora</Text>
                  </View>
                </View>
                <View style={styles.activeBannerRight}>
                  <Text style={styles.inactiveCta}>Empezar</Text>
                  <Ionicons name="play" size={14} color="#c9ee01" />
                </View>
              </>
            )}
          </Pressable>
        </Animated.View>

        {/* mis rutinas */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mis rutinas</Text>
          <Pressable
            onPress={() => router.push("/routinesScreen")}
            style={({ pressed }) => [
              styles.sectionLink,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.sectionLinkText}>Gestionar rutinas</Text>
            <Ionicons name="chevron-forward" size={12} color="#555" />
          </Pressable>
        </View>

        {loading && routines.length === 0 ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color="#c9ee01" />
          </View>
        ) : routines.length === 0 ? (
          <Pressable
            style={({ pressed }) => [
              styles.emptyCard,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/routines/manageRoutine")}
          >
            <View style={styles.emptyIconBox}>
              <Ionicons name="add" size={24} color="#c9ee01" />
            </View>
            <Text style={styles.emptyTitle}>Crea tu primera rutina</Text>
            <Text style={styles.emptyText}>
              Organiza tus ejercicios y empieza a entrenar
            </Text>
          </Pressable>
        ) : (
          routines.map((routine, idx) => {
            const isRunning = isActive && activeRoutineId === routine._id;
            return (
              <RoutineCard
                key={routine._id}
                routine={routine}
                isRunning={isRunning}
                elapsed={elapsed}
                onPress={() => handleStart(routine)}
              />
            );
          })
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      <TabBar />
    </View>
  );
}

// card de rutina
function RoutineCard({ routine, isRunning, elapsed, onPress }) {
  const accent = "#c9ee01";
  const exerciseCount = routine.exercises?.length ?? 0;

  return (
    <View style={{ marginBottom: 12 }}>
      <Pressable
        style={({ pressed }) => [
          styles.routineCard,
          pressed && styles.cardPressed,
        ]}
        onPress={onPress}
      >
        {/* barra lateral */}
        <View style={[styles.cardAccentBar, { backgroundColor: accent }]} />

        {/* icono */}
        <View style={[styles.cardIconBox, { backgroundColor: accent + "18" }]}>
          <Ionicons name="barbell-outline" size={20} color={accent} />
        </View>

        {/* info */}
        <View style={styles.cardInfo}>
          <Text style={styles.cardName} numberOfLines={1}>
            {routine.name ?? routine.nombre}
          </Text>

          {/* badges */}
          <View style={styles.cardBadgeRow}>
            {routine.isAiGenerated && (
              <View style={styles.aiTag}>
                <Text style={styles.aiText}>AI</Text>
              </View>
            )}
            {!!routine.difficulty && (
              <View
                style={[
                  styles.diffTag,
                  routine.difficulty === "Facil" && {
                    backgroundColor: "#1e2600",
                    borderColor: "#c9ee01",
                  },
                  routine.difficulty === "Intermedio" && {
                    backgroundColor: "#2a1f00",
                    borderColor: "#ffb300",
                  },
                  routine.difficulty === "Avanzado" && {
                    backgroundColor: "#2a0000",
                    borderColor: "#ff4d4d",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.diffText,
                    routine.difficulty === "Facil" && { color: "#c9ee01" },
                    routine.difficulty === "Intermedio" && { color: "#ffb300" },
                    routine.difficulty === "Avanzado" && { color: "#ff4d4d" },
                  ]}
                >
                  {routine.difficulty}
                </Text>
              </View>
            )}
            {isRunning && (
              <View style={[styles.runningTag, { borderColor: accent }]}>
                <View
                  style={[styles.runningDot, { backgroundColor: accent }]}
                />
                <Text style={[styles.runningText, { color: accent }]}>
                  {formatElapsed(elapsed)}
                </Text>
              </View>
            )}
          </View>

          {!!routine.description && (
            <Text style={styles.cardDesc} numberOfLines={1}>
              {routine.description}
            </Text>
          )}

          <View style={styles.cardMeta}>
            <View
              style={[
                styles.metaDot,
                { backgroundColor: accent, opacity: 0.6 },
              ]}
            />
            <Text style={styles.cardMetaText}>{exerciseCount} ejercicios</Text>
          </View>
        </View>

        {/* boton play */}
        <View style={[styles.playBtn, { backgroundColor: accent }]}>
          <Ionicons
            name={isRunning ? "arrow-forward" : "play"}
            size={16}
            color="#090302"
          />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090302",
  },
  scroll: {
    padding: 16,
    paddingTop: 80,
  },

  heroSection: {
    paddingBottom: 32,
  },
  eyebrow: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 46,
    fontWeight: "900",
    lineHeight: 50,
    letterSpacing: -1,
    marginTop: 2,
  },

  activeBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#c9ee01",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  activeBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#090302",
    opacity: 0.5,
  },
  activeBannerLabel: {
    color: "#090302",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    opacity: 0.6,
  },
  activeBannerTime: {
    color: "#090302",
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
  },
  activeBannerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#090302",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  activeBannerCta: {
    color: "#c9ee01",
    fontSize: 13,
    fontWeight: "800",
  },

  inactiveBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#151515",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 0.5,
    borderColor: "#c9ee01",
  },
  inactiveTitle: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    opacity: 0.7,
  },
  inactiveSubtitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  inactiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  inactiveCta: {
    color: "#c9ee01",
    fontSize: 13,
    fontWeight: "800",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  sectionLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  sectionLinkText: {
    color: "#555",
    fontSize: 12,
    fontWeight: "600",
  },

  loadingBox: {
    paddingVertical: 40,
    alignItems: "center",
  },

  emptyCard: {
    backgroundColor: "#151515",
    borderRadius: 18,
    padding: 28,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#1e1e1e",
    borderStyle: "dashed",
  },
  emptyIconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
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
    lineHeight: 20,
  },

  routineCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#151515",
    borderRadius: 18,
    padding: 14,
    gap: 12,
    borderWidth: 0.5,
    borderColor: "#222",
    overflow: "hidden",
  },
  cardPressed: {
    opacity: 0.75,
  },
  cardAccentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderRadius: 2,
  },
  cardIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginLeft: 6,
  },
  cardInfo: {
    flex: 1,
    gap: 4,
  },
  cardName: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  cardBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  cardDesc: {
    color: "#555",
    fontSize: 12,
    lineHeight: 17,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  metaDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  cardMetaText: {
    color: "#444",
    fontSize: 11,
    fontWeight: "500",
  },

  aiTag: {
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 20,
  },
  aiText: {
    color: "#c9ee01",
    fontSize: 9,
    fontWeight: "700",
  },
  diffTag: {
    borderWidth: 0.5,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 20,
  },
  diffText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "700",
  },
  runningTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 0.5,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 20,
  },
  runningDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  runningText: {
    fontSize: 10,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },

  playBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  pressed: { opacity: 0.65 },
});
