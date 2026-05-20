import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  token: null,
  isAuthenticated: false,
  
  // Función para guardar el token cuando inicias sesión
  login: (userToken) => set({ token: userToken, isAuthenticated: true }),
  
  // Función para borrar todo cuando cierras sesión
  logout: () => set({ token: null, isAuthenticated: false }),
}));