import { create } from "zustand";
import axios from "axios";
import Toast from "react-native-toast-message";

import { BASE_URL } from "../constants/consts";
import { useAuthStore } from "./authStore";

export const useFeedStore = create((set, get) => ({
  // Estado
  posts: [],
  page: 1,
  hasMore: true,
  loading: false,
  refreshing: false,
  actionLoading: {},
  tab: "global",

  // Auth helper
  getAuthHeaders: () => {
    const token = useAuthStore.getState().token;
    return { headers: { Authorization: token } };
  },

  // load post
  loadFeed: async (tab = get().tab, reset = false) => {
    if (get().loading) return;
    const page = reset ? 1 : get().page;

    set({ loading: true, tab });
    try {
      const endpoint =
        tab === "friends" ? `${BASE_URL}/posts/friends` : `${BASE_URL}/posts`;

      const { data } = await axios.get(endpoint, {
        params: { page, limit: 20 },
        ...get().getAuthHeaders(),
      });

      set((s) => ({
        posts: reset ? data.posts : [...s.posts, ...data.posts],
        page: page + 1,
        hasMore: data.pagination.hasMore,
      }));
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Error al cargar el posts",
      });
    } finally {
      set({ loading: false });
    }
  },

  // refresh
  refresh: async () => {
    set({ refreshing: true });
    await get().loadFeed(get().tab, true);
    set({ refreshing: false });
  },

  // crear post
  createPost: async ({
    content,
    mediaUrl,
    workoutId,
    workoutSnapshot,
    visibility,
  }) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL}/posts`,
        { content, mediaUrl, workoutId, workoutSnapshot, visibility },
        get().getAuthHeaders(),
      );

      set((s) => {
        if (s.tab === "global" && visibility === "friends") return s; // no mostrar
        return { posts: [data, ...s.posts] };
      });
      Toast.show({
        type: "success",
        text1: "Publicado",
        text2: "Post creado correctamente",
      });
      return data;
    } catch (error) {
      const msg = error.response?.data?.message ?? "Error al crear el post";
      Toast.show({ type: "error", text1: "Error", text2: msg });
      throw error;
    }
  },

  // eliminar post
  deletePost: async (postId) => {
    try {
      set((s) => ({ actionLoading: { ...s.actionLoading, [postId]: true } }));

      await axios.delete(`${BASE_URL}/posts/${postId}`, get().getAuthHeaders());

      set((s) => ({ posts: s.posts.filter((p) => p._id !== postId) }));
      Toast.show({
        type: "success",
        text1: "Eliminado",
        text2: "Post eliminado",
      });
    } catch (error) {
      const msg = error.response?.data?.message ?? "Error al eliminar el post";
      Toast.show({ type: "error", text1: "Error", text2: msg });
    } finally {
      set((s) => ({ actionLoading: { ...s.actionLoading, [postId]: false } }));
    }
  },

  // toggle like
  toggleLike: async (postId) => {
    set((s) => ({
      posts: s.posts.map((p) =>
        p._id === postId
          ? {
              ...p,
              isLiked: !p.isLiked,
              likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1,
            }
          : p,
      ),
    }));

    try {
      await axios.post(
        `${BASE_URL}/posts/${postId}/like`,
        {},
        get().getAuthHeaders(),
      );
    } catch (error) {
      // Revert on error
      set((s) => ({
        posts: s.posts.map((p) =>
          p._id === postId
            ? {
                ...p,
                isLiked: !p.isLiked,
                likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1,
              }
            : p,
        ),
      }));
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo registrar el like",
      });
    }
  },

  // a.ñadir comentario
  addComment: async (postId, text) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL}/posts/${postId}/comment`,
        { text },
        get().getAuthHeaders(),
      );

      set((s) => ({
        posts: s.posts.map((p) =>
          p._id === postId
            ? { ...p, commentsCount: (p.commentsCount ?? 0) + 1 }
            : p,
        ),
      }));

      return data;
    } catch (error) {
      const msg = error.response?.data?.message ?? "Error al comentar";
      Toast.show({ type: "error", text1: "Error", text2: msg });
      throw error;
    }
  },

  // eliminar comentario
  deleteComment: async (postId, commentId) => {
    try {
      await axios.delete(
        `${BASE_URL}/posts/${postId}/comment/${commentId}`,
        get().getAuthHeaders(),
      );

      set((s) => ({
        posts: s.posts.map((p) =>
          p._id === postId
            ? { ...p, commentsCount: Math.max(0, (p.commentsCount ?? 1) - 1) }
            : p,
        ),
      }));
    } catch (error) {
      const msg =
        error.response?.data?.message ?? "Error al eliminar comentario";
      Toast.show({ type: "error", text1: "Error", text2: msg });
    }
  },

  // cambiar tab
  setTab: (tab) => {
    if (tab === get().tab) return;
    set({ tab, posts: [], page: 1, hasMore: true });
    get().loadFeed(tab, true);
  },

  // reset
  reset: () =>
    set({
      posts: [],
      page: 1,
      hasMore: true,
      loading: false,
      refreshing: false,
      actionLoading: {},
      tab: "global",
    }),
}));
