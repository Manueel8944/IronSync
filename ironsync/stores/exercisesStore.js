import { create } from "zustand";
import axios from "axios";
import { BASE_URL } from "../constants/consts";

export const useExercisesStore = create((set) => ({
  exercises: [],
  selectedExercise: null,
  pendingExerciseId: null,
  loading: false,
  error: null,

  setPendingExerciseId: (id) => set({ pendingExerciseId: id }),
  clearPendingExerciseId: () => set({ pendingExerciseId: null }),

  loadExercises: async () => {
    try {
      set({ loading: true, error: null });
      const { data } = await axios.get(`${BASE_URL}/exercises`);

      set({
        exercises: data,
        loading: false,
      });
    } catch (error) {
      set({
        loading: false,
        error:
          error.response?.data?.message ||
          "Error cargando ejercicios",
      });

      throw error;
    }
  },

loadExerciseById: async (id) => {
  try {
    set({ loading: true });
    console.log("URL:", `${BASE_URL}/exercises/${id}`);
    const { data } = await axios.get(`${BASE_URL}/exercises/${id}`);
    set({ selectedExercise: data, loading: false });
  } catch (error) {
    console.log("Status:", error.response?.status);
    console.log("Response data:", JSON.stringify(error.response?.data));
    set({ loading: false });
    throw error;
  }
},
}));