import { create } from "zustand";
import axios from "axios";

import { BASE_URL } from "../constants/consts";
import { useAuthStore } from "./authStore";

export const useRoutinesStore = create((set, get) => ({
  routines: [],
  selectedRoutine: null,
  loading: false,
  error: null,

  getAuthHeaders: () => {
    const token = useAuthStore.getState().token;

    return {
      headers: {
        Authorization: token,
      },
    };
  },

  loadRoutines: async () => {
    try {
      set({ loading: true });

      const { data } = await axios.get(
        `${BASE_URL}/routines`,
        get().getAuthHeaders(),
      );

      set({
        routines: data,
        loading: false,
      });
    } catch (error) {
      set({
        loading: false,
        error: "Error cargando rutinas",
      });
    }
  },

  loadRoutineById: async (id) => {
    try {
      set({ loading: true });

      const { data } = await axios.get(
        `${BASE_URL}/routines/${id}`,
        get().getAuthHeaders(),
      );

      set({
        selectedRoutine: data,
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  createRoutine: async (routineData) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL}/routines`,
        routineData,
        get().getAuthHeaders(),
      );

      set((state) => ({
        routines: [data, ...state.routines],
      }));

      return data;
    } catch (error) {
      throw error;
    }
  },

  updateRoutine: async (id, routineData) => {
    try {
      const { data } = await axios.put(
        `${BASE_URL}/routines/${id}`,
        routineData,
        get().getAuthHeaders(),
      );

      set((state) => ({
        routines: state.routines.map((r) => (r._id === id ? data : r)),
        selectedRoutine: data,
      }));

      return data;
    } catch (error) {
      throw error;
    }
  },

  deleteRoutine: async (id) => {
    try {
      await axios.delete(`${BASE_URL}/routines/${id}`, get().getAuthHeaders());

      set((state) => ({
        routines: state.routines.filter((r) => r._id !== id),
      }));
    } catch (error) {
      throw error;
    }
  },

  reset: () =>
    set({ routines: [], selectedRoutine: null, loading: false, error: null }),
}));
