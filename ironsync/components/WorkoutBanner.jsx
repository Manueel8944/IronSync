import { View, Text, Pressable, StyleSheet, Animated } from "react-native";
import { useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useWorkoutStore, formatElapsed } from "../stores/workoutStore";

export default function WorkoutBanner() {
  const router = useRouter();
  const { isActive, elapsed, isPaused, routineName, togglePause } =
    useWorkoutStore();

  // Animación de pulso
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isActive && !isPaused) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.6,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isActive, isPaused]);

  if (!isActive) return null;

  return (
    <Pressable
      style={({ pressed }) => [styles.banner, pressed && styles.pressed]}
      onPress={() => router.push("/workout/start")}
    >
      {/* indicador de estado (punto pulsante) */}
      <View style={styles.statusDot}>
        <Animated.View
          style={[styles.dotRing, { transform: [{ scale: pulseAnim }] }]}
        />
        <View style={[styles.dot, isPaused && styles.dotPaused]} />
      </View>

      {/* nombre de la rutina + tiempo */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {routineName || "Entrenamiento"}
        </Text>
        <Text style={styles.timer}>{formatElapsed(elapsed)}</Text>
      </View>

      {/* botón pausa rápida */}
      <Pressable
        style={({ pressed }) => [styles.pauseBtn, pressed && styles.pressed]}
        onPress={(e) => {
          e.stopPropagation();
          togglePause();
        }}
        hitSlop={8}
      >
        <Ionicons
          name={isPaused ? "play" : "pause"}
          size={14}
          color="#090302"
        />
      </Pressable>

      {/* flecha para ir a la pantalla */}
      <Ionicons
        name="chevron-up"
        size={14}
        color="#444"
        style={{ marginLeft: 4 }}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 99,

    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#131300",
    borderTopWidth: 0.5,
    borderTopColor: "#c9ee01",

    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  // Punto pulsante
  statusDot: {
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  dotRing: {
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#c9ee01",
    opacity: 0.25,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#c9ee01",
  },
  dotPaused: {
    backgroundColor: "#888",
  },

  // Texto central
  info: {
    flex: 1,
    gap: 1,
  },
  name: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  timer: {
    color: "#c9ee01",
    fontSize: 11,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },

  // Botón pausa
  pauseBtn: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
  },
});
