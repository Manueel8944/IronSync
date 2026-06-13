import { create } from "zustand";
import axios from "axios";
import Toast from "react-native-toast-message";

import { BASE_URL } from "../constants/consts";
import { useAuthStore } from "./authStore";

export const useFriendsStore = create((set, get) => ({
  // estado
  users: [],      
  requests: [],  
  friends: [],     
  publicProfile: null, 
  loading: false,
  loadingProfile: false,
  actionLoading: {},  

  getAuthHeaders: () => {
    const token = useAuthStore.getState().token;
    return { headers: { Authorization: token } };
  },

  // cargar todo
  loadAll: async () => {
    try {
      set({ loading: true });

      const [usersRes, requestsRes, friendsRes] = await Promise.all([
        axios.get(`${BASE_URL}/friends/users`, get().getAuthHeaders()),
        axios.get(`${BASE_URL}/friends/requests`, get().getAuthHeaders()),
        axios.get(`${BASE_URL}/friends/my`, get().getAuthHeaders()),
      ]);

      set({
        users: usersRes.data.users ?? [],
        requests: requestsRes.data.requests ?? [],
        friends: friendsRes.data.friends ?? [],
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      Toast.show({ type: "error", text1: "Error", text2: "Error al cargar amigos" });
    }
  },

  // buscar usuarios
  searchUsers: async (search = "") => {
    try {
      const { data } = await axios.get(
        `${BASE_URL}/friends/users?search=${encodeURIComponent(search)}`,
        get().getAuthHeaders(),
      );
      set({ users: data.users ?? [] });
    } catch (error) {
      Toast.show({ type: "error", text1: "Error", text2: "Error al buscar usuarios" });
    }
  },

  // Enviar solicitud
  sendRequest: async (targetId) => {
    try {
      set((s) => ({ actionLoading: { ...s.actionLoading, [targetId]: true } }));

      await axios.post(
        `${BASE_URL}/friends/request/${targetId}`,
        {},
        get().getAuthHeaders(),
      );

      set((s) => ({
        users: s.users.map((u) =>
          String(u._id) === targetId ? { ...u, status: "sent" } : u,
        ),
      }));

      Toast.show({ type: "success", text1: "Exito", text2: "Solicitud enviada" });
    } catch (error) {
      const msg = error.response?.data?.message ?? "Error al enviar solicitud";
      Toast.show({ type: "error", text1: "Error", text2: msg });
    } finally {
      set((s) => ({ actionLoading: { ...s.actionLoading, [targetId]: false } }));
    }
  },

  // aceptar solicitud
  acceptRequest: async (requesterId) => {
    try {
      set((s) => ({ actionLoading: { ...s.actionLoading, [requesterId]: true } }));

      await axios.post(
        `${BASE_URL}/friends/accept/${requesterId}`,
        {},
        get().getAuthHeaders(),
      );

      set((s) => ({
        requests: s.requests.filter((u) => String(u._id) !== requesterId),
        users: s.users.map((u) =>
          String(u._id) === requesterId ? { ...u, status: "friend" } : u,
        ),
      }));

      const { data } = await axios.get(
        `${BASE_URL}/friends/my`,
        get().getAuthHeaders(),
      );
      set({ friends: data.friends ?? [] });

      Toast.show({ type: "success", text1: "Exito", text2: "Solicitud aceptada" });
    } catch (error) {
      const msg = error.response?.data?.message ?? "Error al aceptar solicitud";
      Toast.show({ type: "error", text1: "Error", text2: msg });
    } finally {
      set((s) => ({ actionLoading: { ...s.actionLoading, [requesterId]: false } }));
    }
  },

  // rechazar solicitud
  rejectRequest: async (requesterId) => {
    try {
      set((s) => ({ actionLoading: { ...s.actionLoading, [requesterId]: true } }));

      await axios.post(
        `${BASE_URL}/friends/reject/${requesterId}`,
        {},
        get().getAuthHeaders(),
      );

      set((s) => ({
        requests: s.requests.filter((u) => String(u._id) !== requesterId),
        users: s.users.map((u) =>
          String(u._id) === requesterId ? { ...u, status: "none" } : u,
        ),
      }));

      Toast.show({ type: "success", text1: "Exito", text2: "Solicitud rechazada" });
    } catch (error) {
      const msg = error.response?.data?.message ?? "Error al rechazar solicitud";
      Toast.show({ type: "error", text1: "Error", text2: msg });
    } finally {
      set((s) => ({ actionLoading: { ...s.actionLoading, [requesterId]: false } }));
    }
  },

  // eliminar amigo
  removeFriend: async (friendId) => {
    try {
      set((s) => ({ actionLoading: { ...s.actionLoading, [friendId]: true } }));

      await axios.delete(
        `${BASE_URL}/friends/${friendId}`,
        get().getAuthHeaders(),
      );

      set((s) => ({
        friends: s.friends.filter((u) => String(u._id) !== friendId),
        users: s.users.map((u) =>
          String(u._id) === friendId ? { ...u, status: "none" } : u,
        ),
      }));

      Toast.show({ type: "success", text1: "Exito", text2: "Amigo eliminado" });
    } catch (error) {
      const msg = error.response?.data?.message ?? "Error al eliminar amigo";
      Toast.show({ type: "error", text1: "Error", text2: msg });
    } finally {
      set((s) => ({ actionLoading: { ...s.actionLoading, [friendId]: false } }));
    }
  },

  // perfil publico
  loadPublicProfile: async (userId) => {
    try {
      set({ loadingProfile: true, publicProfile: null });

      const { data } = await axios.get(
        `${BASE_URL}/friends/profile/${userId}`,
        get().getAuthHeaders(),
      );

      set({ publicProfile: data.user ?? null, loadingProfile: false });
    } catch (error) {
      set({ loadingProfile: false });
      Toast.show({ type: "error", text1: "Error", text2: "No se pudo cargar el perfil" });
    }
  },

  // Reset
  reset: () =>
    set({
      users: [],
      requests: [],
      friends: [],
      publicProfile: null,
      loading: false,
      loadingProfile: false,
      actionLoading: {},
    }),
}));