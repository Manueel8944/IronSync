import { z } from "zod";

export const registerSchema = z.object({
  nombre: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8)
})

// Schema para login
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
})