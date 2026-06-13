import { create } from "zustand";
import { useAuthStore } from "./authStore";
import axios from "axios";
import { BASE_URL } from "../constants/consts";

export const useWorkoutStore = create((set, get) => ({
  // estado
  isActive: false,
  isPaused: false,
  startTime: null, 
  elapsed: 0, 
  routineId: null,
  routineName: "", 
  exercises: [],
  _intervalId: null, 

  getAuthHeaders: () => {
    const token = useAuthStore.getState().token;

    return {
      headers: {
        Authorization: token,
      },
    };
  },

  // iniciar entrenamiento
  startWorkout: ({ routineId, routineName, exercises = [] }) => {
    const { _intervalId } = get();
    if (_intervalId) clearInterval(_intervalId); 

    const intervalId = setInterval(() => {
      if (!get().isPaused) {
        set((s) => ({ elapsed: s.elapsed + 1 }));
      }
    }, 1000);

    set({
      isActive: true,
      isPaused: false,
      startTime: Date.now(),
      elapsed: 0,
      routineId,
      routineName,
      exercises: exercises.map((ex) => ({
        exerciseId: ex.exerciseId ?? ex._id,
        name: ex.name ?? ex.nombre,
        restSeconds: ex.rest ?? 90,
        sets: Array.from({ length: ex.sets ?? 3 }, () => ({
          reps: String(ex.reps ?? ""),
          weight: "",
          done: false,
        })),
      })),
      _intervalId: intervalId,
    });
  },

  // pausar / reanudar
  togglePause: () => set((s) => ({ isPaused: !s.isPaused })),

  // finalizar entrenamiento
  finishWorkout: async () => {
    const { _intervalId, elapsed, exercises } = get();
    if (_intervalId) clearInterval(_intervalId);

    try {
      await axios.post(
        `${BASE_URL}/workouts`,
        {
          time: elapsed,
          exercises: exercises.map((ex) => ({
            exerciseId: ex.exerciseId,
            restSeconds: Number(ex.restSeconds),
            sets: ex.sets.map((set) => ({
              done: set.done,
              reps: Number(set.reps) || 0,
              weight: Number(set.weight) || 0,
            })),
          })),
        },
        get().getAuthHeaders()
      );
    } catch (error) {
      console.log("STATUS:", error.response?.status);
      console.log("DATA:", error.response?.data);
    }

    set({
      isActive: false,
      isPaused: false,
      startTime: null,
      elapsed: 0,
      routineId: null,
      routineName: "",
      exercises: [],
      _intervalId: null,
    });
  },

  // añadir ejerciio
  addExercise: (ex) =>
    set((s) => ({
      exercises: [
        ...s.exercises,
        {
          exerciseId: ex._id ?? ex.exerciseId,
          name: ex.name ?? ex.nombre,
          restSeconds: 90,
          sets: [],
        },
      ],
    })),

  // quitar ejercicio
  removeExercise: (exerciseId) =>
    set((s) => ({
      exercises: s.exercises.filter((e) => e.exerciseId !== exerciseId),
    })),

  // actualizar desancanso
  setRestSeconds: (exerciseId, restSeconds) =>
    set((s) => ({
      exercises: s.exercises.map((e) =>
        e.exerciseId === exerciseId ? { ...e, restSeconds } : e,
      ),
    })),

  // añadir set a un ejercicio
  addSet: (exerciseId) =>
    set((s) => ({
      exercises: s.exercises.map((e) =>
        e.exerciseId === exerciseId
          ? { ...e, sets: [...e.sets, { reps: "", weight: "", done: false }] }
          : e,
      ),
    })),

  // actualizar set
  updateSet: (exerciseId, setIndex, field, value) =>
    set((s) => ({
      exercises: s.exercises.map((e) =>
        e.exerciseId === exerciseId
          ? {
              ...e,
              sets: e.sets.map((st, i) =>
                i === setIndex ? { ...st, [field]: value } : st,
              ),
            }
          : e,
      ),
    })),

  // marcar / desmarcar set como completado
  toggleSetDone: (exerciseId, setIndex) =>
    set((s) => ({
      exercises: s.exercises.map((e) =>
        e.exerciseId === exerciseId
          ? {
              ...e,
              sets: e.sets.map((st, i) =>
                i === setIndex ? { ...st, done: !st.done } : st,
              ),
            }
          : e,
      ),
    })),

  // eliminar set
  removeSet: (exerciseId, setIndex) =>
    set((s) => ({
      exercises: s.exercises.map((e) =>
        e.exerciseId === exerciseId
          ? { ...e, sets: e.sets.filter((_, i) => i !== setIndex) }
          : e,
      ),
    })),

  reset: () => set({
    isActive: false,
    isPaused: false,
    startTime: null,
    elapsed: 0,
    routineId: null,
    routineName: "",
    exercises: [],
    _intervalId: null,
  }),
}));

export const formatElapsed = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};
