import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from "react-native";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useRoutinesStore } from "../../stores/routinesStore";
import { useWorkoutStore } from "../../stores/workoutStore";
import { useExercisesStore } from "../../stores/exercisesStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TabBar from "../../components/TabBar";
import Toast from "react-native-toast-message";

const WORKOUT_BANNER_HEIGHT = 50;

const OPENROUTER_API_KEY = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;

const { exercises } = useExercisesStore.getState();

const SYSTEM_PROMPT = `
Eres un entrenador personal experto. El usuario te pedirá un plan de entrenamiento y TÚ debes generar rutinas estructuradas.

SOLO puedes usar estos ejercicios:
${JSON.stringify(exercises, null, 2)}

RESPONDE SIEMPRE con un JSON válido con este formato exacto (sin markdown, sin backticks, solo JSON puro):
{
  "message": "Texto amigable explicando el plan generado",
  "routines": [
    {
      "name": "Nombre de la rutina",
      "description": "Descripción breve",
      "difficulty": "Facil" | "Intermedio" | "Avanzado",
      "isAiGenerated": true,
      "exercises": [
        {
          "exerciseId": "ID de mongodb de los availabeExercises",
          "name": "Nombre del ejercicio",
          "sets": Numero de series,
          "reps": Numero de repeticiones,
          "rest": Tiempo de descanso en segundos,
        }
      ]
    }
  ]
}

Usa solamente los ejercicios que el usuario tiene disponibles en su cuenta (availabeExercises).
Adapta siempre los ejercicios al material disponible, nivel y tiempo indicados.
Si el usuario pide un plan semanal, genera una rutina por día relevante.
Si la solicitud no es sobre entrenamiento, responde con routines:[] y explica en "message".`;

const SUGGESTIONS = [
  "Plan full-body 3 días/semana con mancuernas",
  "Rutina en casa sin material, 30 min",
  "Plan avanzado de gym 5 días",
  "Rutina para principiantes, nivel fácil",
];

function RoutinePreviewCard({ routine, onSave, saving, saved }) {
  const diffColor =
    routine.difficulty === "Facil"
      ? { bg: "#1e2600", border: "#c9ee01", text: "#c9ee01" }
      : routine.difficulty === "Intermedio"
        ? { bg: "#2a1f00", border: "#ffb300", text: "#ffb300" }
        : { bg: "#2a0000", border: "#ff4d4d", text: "#ff4d4d" };

  return (
    <View style={cardStyles.card}>
      <View style={cardStyles.row}>
        <Text style={cardStyles.name} numberOfLines={1}>
          {routine.name}
        </Text>
        <View
          style={[
            cardStyles.badge,
            { backgroundColor: diffColor.bg, borderColor: diffColor.border },
          ]}
        >
          <Text style={[cardStyles.badgeText, { color: diffColor.text }]}>
            {routine.difficulty}
          </Text>
        </View>
      </View>

      <View style={cardStyles.meta}>
        <View style={cardStyles.metaDot} />
        <Text style={cardStyles.metaText}>
          {routine.exercises?.length || 0} ejercicios
        </Text>
        <View style={cardStyles.aiTag}>
          <Text style={cardStyles.aiText}>✦ AI</Text>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          cardStyles.saveBtn,
          saved && cardStyles.saveBtnSaved,
          pressed && { opacity: 0.7 },
        ]}
        onPress={onSave}
        disabled={saving || saved}
      >
        {saving ? (
          <ActivityIndicator size="small" color="#090302" />
        ) : saved ? (
          <>
            <Ionicons name="checkmark" size={14} color="#c9ee01" />
            <Text style={[cardStyles.saveBtnText, { color: "#c9ee01" }]}>
              Guardada
            </Text>
          </>
        ) : (
          <>
            <Ionicons name="cloud-upload-outline" size={14} color="#090302" />
            <Text style={cardStyles.saveBtnText}>Guardar rutina</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

function MessageBubble({ msg, onSaveRoutine, savingId }) {
  const isUser = msg.role === "user";

  return (
    <View style={[bubbleStyles.wrapper, isUser && bubbleStyles.wrapperUser]}>
      {!isUser && (
        <View style={bubbleStyles.avatar}>
          <Text style={bubbleStyles.avatarText}>✦</Text>
        </View>
      )}

      <View
        style={[
          bubbleStyles.bubble,
          isUser ? bubbleStyles.bubbleUser : bubbleStyles.bubbleAI,
        ]}
      >
        {msg.text ? (
          <Text style={[bubbleStyles.text, isUser && bubbleStyles.textUser]}>
            {msg.text}
          </Text>
        ) : null}

        {msg.routines?.map((routine, i) => (
          <RoutinePreviewCard
            key={i}
            routine={routine}
            saving={savingId === `${msg.id}-${i}`}
            saved={routine._saved}
            onSave={() => onSaveRoutine(routine, `${msg.id}-${i}`)}
          />
        ))}
      </View>
    </View>
  );
}

function TypingIndicator() {
  const dots = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  useEffect(() => {
    const animations = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(dot, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ),
    );
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, []);

  return (
    <View style={bubbleStyles.wrapper}>
      <View style={bubbleStyles.avatar}>
        <Text style={bubbleStyles.avatarText}>✦</Text>
      </View>
      <View
        style={[
          bubbleStyles.bubble,
          bubbleStyles.bubbleAI,
          typingStyles.container,
        ]}
      >
        {dots.map((dot, i) => (
          <Animated.View
            key={i}
            style={[
              typingStyles.dot,
              {
                opacity: dot,
                transform: [
                  {
                    translateY: dot.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -4],
                    }),
                  },
                ],
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

export default function AIChatScreen() {
  const { loadExercises } = useExercisesStore();
  const router = useRouter();
  const { createRoutine } = useRoutinesStore();
  const { isActive } = useWorkoutStore();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);

  const tabBarHeight = 10 + 22 + 8 + 12 + insets.bottom + 13;
  const bannerHeight = isActive ? WORKOUT_BANNER_HEIGHT : 0;
  const bottomOffset = tabBarHeight + bannerHeight;

  useEffect(() => {
    const init = async () => {
      try {
        await loadExercises();
      } catch (err) {
        console.log("Error cargando ejercicios:", err);
      }
    };

    init();
  }, []);

  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "ai",
      text: "¡Hola! Soy tu entrenador IA. Dime qué tipo de plan necesitas: días disponibles, material, nivel y objetivos, ¡y generaré tus rutinas al instante!",
      routines: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);

  const scrollToBottom = () => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;

    const userMsg = { id: Date.now().toString(), role: "user", text: userText };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    scrollToBottom();

    try {
      const newHistory = [...chatHistory, { role: "user", content: userText }];

      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            "HTTP-Referer": "https://ironsync.app",
            "X-Title": "IronSync",
          },
          body: JSON.stringify({
            model: "openrouter/auto",
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              ...newHistory,
            ],
          }),
        },
      );

      if (!response.ok) {
        const errData = await response.json();
        Toast.show({
          type: "error",
          text1: "Error al comunicarse con el servidor",
          text2: errData?.error?.message || `HTTP ${response.status}`,
        });
        console.log("OpenRouter raw error:", JSON.stringify(errData));
        throw new Error(errData?.error?.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const rawText = data.choices?.[0]?.message?.content || "";

      let parsed = { message: "", routines: [] };
      try {
        const clean = rawText.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(clean);
      } catch {
        parsed.message = rawText;
      }

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: parsed.message || "",
        routines: parsed.routines || [],
      };

      setMessages((prev) => [...prev, aiMsg]);
      setChatHistory([...newHistory, { role: "assistant", content: rawText }]);
    } catch (err) {
      console.log("OpenRouter error:", err?.message || err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "ai",
          text: `Error: ${err?.message || "Error desconocido"}`,
          routines: [],
        },
      ]);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  const handleSaveRoutine = async (routine, uniqueId) => {
    try {
      setSavingId(uniqueId);
      const normalized = {
        ...routine,
        exercises: (routine.exercises || []).map((ex) => ({
          exerciseId: ex.exerciseId,
          name: ex.name,
          sets: Number(ex.sets) || 3,
          reps: Number(ex.reps) || 10,
          rest: Number(ex.rest) || 60,
        })),
      };

      await createRoutine(normalized);
      setMessages((prev) =>
        prev.map((msg) => ({
          ...msg,
          routines: msg.routines?.map((r, i) =>
            `${msg.id}-${i}` === uniqueId ? { ...r, _saved: true } : r,
          ),
        })),
      );

      Toast.show({
        type: "success",
        text1: "Rutina guardada",
        text2: "La rutina se ha guardado correctamente en tu cuenta.",
      });
    } catch (err) {
      console.log("Error guardando rutina:", err);
      Toast.show({
        type: "error",
        text1: "Error al guardar la rutina",
        text2: "No se pudo guardar la rutina. Por favor, inténtalo de nuevo.",
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <View style={[styles.outer, { paddingBottom: bottomOffset }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        {/* header */}
        <View style={styles.header}>
          <View style={styles.headerCenter}>
            <Text style={styles.headerSub}>ASISTENTE</Text>
            <Text style={styles.headerTitle}>Crea con IA</Text>
          </View>
          <View style={styles.statusDot} />
        </View>

        {/* mensages */}
        <ScrollView
          ref={scrollRef}
          style={styles.messages}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              msg={msg}
              onSaveRoutine={handleSaveRoutine}
              savingId={savingId}
            />
          ))}
          {loading && <TypingIndicator />}
        </ScrollView>

        {/* sugestiones */}
        {!messages.some((m) => m.role === "user") && !loading && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.suggestions}
            contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}
          >
            {SUGGESTIONS.map((s, i) => (
              <Pressable
                key={i}
                style={({ pressed }) => [
                  styles.chip,
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => sendMessage(s)}
              >
                <Text style={styles.chipText}>{s}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* input dentro del keyboardavoiding para que se suba y no lo tape el teclado */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Describe tu plan de entrenamiento…"
            placeholderTextColor="#444"
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={() => sendMessage()}
          />
          <Pressable
            style={({ pressed }) => [
              styles.sendBtn,
              (!input.trim() || loading) && styles.sendBtnDisabled,
              pressed && { opacity: 0.7 },
            ]}
            onPress={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#090302" />
            ) : (
              <Ionicons name="arrow-up" size={18} color="#090302" />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <TabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: "#090302" },
  container: { flex: 1, paddingTop: 80 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  headerCenter: { flex: 1 },
  headerSub: {
    color: "#c9ee01",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 35,
    fontWeight: "800",
    marginTop: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#c9ee01",
    shadowColor: "#c9ee01",
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  messages: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 12,
  },
  suggestions: {
    maxHeight: 35,
    marginBottom: 8,
  },
  chip: {
    backgroundColor: "#151515",
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipText: {
    color: "#888",
    fontSize: 12,
    fontWeight: "500",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    borderTopWidth: 0.5,
    borderTopColor: "#1a1a1a",
    backgroundColor: "#090302",
  },
  input: {
    flex: 1,
    backgroundColor: "#151515",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    color: "#fff",
    fontSize: 14,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    maxHeight: 100,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    backgroundColor: "#1e2200",
    opacity: 0.5,
  },
});

const bubbleStyles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  wrapperUser: {
    flexDirection: "row-reverse",
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  avatarText: {
    color: "#c9ee01",
    fontSize: 12,
    fontWeight: "800",
  },
  bubble: {
    maxWidth: "82%",
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  bubbleAI: {
    backgroundColor: "#151515",
    borderWidth: 0.5,
    borderColor: "#222",
    borderBottomLeftRadius: 4,
  },
  bubbleUser: {
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    borderBottomRightRadius: 4,
  },
  text: {
    color: "#ccc",
    fontSize: 14,
    lineHeight: 20,
  },
  textUser: {
    color: "#fff",
    fontWeight: "500",
  },
});

const typingStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#c9ee01",
  },
});

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: "#0f0f0f",
    borderRadius: 14,
    padding: 12,
    borderWidth: 0.5,
    borderColor: "#2a2a2a",
    gap: 10,
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  name: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
    flex: 1,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 0.5,
    flexShrink: 0,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#c9ee01",
    opacity: 0.7,
  },
  metaText: {
    color: "#555",
    fontSize: 11,
    fontWeight: "500",
    flex: 1,
  },
  aiTag: {
    backgroundColor: "#1e2600",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  aiText: {
    color: "#c9ee01",
    fontSize: 9,
    fontWeight: "700",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#c9ee01",
    borderRadius: 10,
    paddingVertical: 9,
  },
  saveBtnSaved: {
    backgroundColor: "#111",
    borderWidth: 0.5,
    borderColor: "#c9ee01",
  },
  saveBtnText: {
    color: "#090302",
    fontSize: 12,
    fontWeight: "700",
  },
});
