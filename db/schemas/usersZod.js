import { z } from "zod";

export const registerSchema = z.object({
  username: z.string().min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
  email: z.string().email("El email no es válido"),
  password: z.string().min(4, "La contraseña debe tener al menos 4 caracteres")
})

// Schema para login
export const loginSchema = z.object({
  username: z.string().min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
  password: z.string().min(4, "La contraseña debe tener al menos 4 caracteres")
})