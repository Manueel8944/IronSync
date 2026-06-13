import { create } from "zustand";
import axios from "axios";
import { BASE_URL } from "../constants/consts";
import { useAuthStore } from "./authStore";
import Toast from "react-native-toast-message";

export const useProfileStore = create((set, get) => ({
  achievements: [],

  getAuthHeaders: () => {
    const token = useAuthStore.getState().token;
    return { headers: { Authorization: token } };
  },

  getProfile: async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/users/me`,
        get().getAuthHeaders(),
      );
      return res.data;
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2:
          error.response?.data?.message || "Error conectando con el servidor",
      });
      return null;
    }
  },

  checkUsername: async (username) => {
    try {
      const res = await axios.get(`${BASE_URL}/users/check-username`, {
        ...get().getAuthHeaders(),
        params: { username },
      });
      return { available: res.data.available ?? true };
    } catch (error) {
      if (error.response?.status === 409) {
        return { available: false, message: "Este nombre ya está en uso" };
      }
      return { available: true };
    }
  },

  updateProfile: async ({ username, bio, weight, birthday }) => {
    try {
      const res = await axios.put(
        `${BASE_URL}/users/me`,
        { username, bio, weight, birthday },
        get().getAuthHeaders(),
      );
      const authUser = useAuthStore.getState().user;
      if (authUser) {
        useAuthStore.setState({
          user: {
            ...authUser,
            username: username ?? authUser.username,
            weight: weight ?? authUser.weight,
            birthday: birthday ?? authUser.birthday,
            bio: bio ?? authUser.bio,
          },
        });
      }
      Toast.show({
        type: "success",
        text1: "Exito",
        text2: res.data.message,
      });
      return { success: true, data: res.data };
    } catch (error) {
      const message =
        error.response?.data?.errors?.[0]?.mensaje ||
        error.response?.data?.message ||
        "No se pudo actualizar el perfil";
      Toast.show({ type: "error", text1: "Error", text2: message });
      return { success: false, message };
    }
  },

  updatePassword: async ({ currentPassword, newPassword }) => {
    try {
      const res = await axios.put(
        `${BASE_URL}/users/me/password`,
        { currentPassword, newPassword },
        get().getAuthHeaders(),
      );
      Toast.show({
        type: "success",
        text1: "Contraseña actualizada",
      });
      return { success: true, data: res.data };
    } catch (error) {
      const message =
        error.response?.data?.errors?.[0]?.mensaje ||
        error.response?.data?.message ||
        "No se pudo cambiar la contraseña";
      Toast.show({ type: "error", text1: "Error", text2: message });
      return { success: false, message };
    }
  },

  loadAllAchievements: async () => {
    try {
      const res = await axios.get(`${BASE_URL}/achievements`);
      const achievements = res.data?.data ?? [];
      set({ achievements });
      return achievements;
    } catch (error) {
      console.log(
        "Achievements error:",
        error.response?.status,
        error.response?.data,
      );
      return [];
    }
  },

  reset: () =>
    set({
      achievements: [],
      isActive: false,
      isPaused: false,
      startTime: null,
      elapsed: 0,
      routineId: null,
      routineName: "",
      exercises: [],
    }),
}));
