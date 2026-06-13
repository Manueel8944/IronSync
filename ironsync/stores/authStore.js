import { create } from "zustand";
import axios from "axios";
import { BASE_URL } from "../constants/consts";
import { useProfileStore } from "./profileStore";
import { useRoutinesStore } from "./routinesStore";
import { useWorkoutStore } from "./workoutStore";

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  loading: false,

  getAuthHeaders: () => {
    const token = get().token;
    return {
      headers: {
        Authorization: token,
      },
    };
  },

  login: async (username, password) => {
    try {
      const { data } = await axios.post(`${BASE_URL}/users/login`, {
        username,
        password,
      });

      set({ token: data.token, user: data.user });

      return { success: true, message: data.message };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.errors?.[0]?.mensaje ||
          error.response?.data?.message ||
          "Error conectando con el servidor",
      };
    }
  },

  register: async (username, email, password) => {
    try {
      await axios.post(`${BASE_URL}/users/register`, { username, email, password });

      const { data } = await axios.post(`${BASE_URL}/users/login`, {
        username,
        password,
      });

      set({ token: data.token, user: data.user });

      return { success: true, message: "Cuenta creada" };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.errors?.[0]?.mensaje ||
          error.response?.data?.message ||
          "Error en el registro",
      };
    }
  },

  logout: () => {
    useProfileStore.getState().reset();
    useRoutinesStore.getState().reset();
    useWorkoutStore.getState().reset();

    set({ user: null, token: null });
  },
}));