import express from "express";
import { register, login, getMe, updateProfile, updatePassword, } from "../controllers/usersController.js";
import { validate } from "../middlewares/validateZod.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { registerSchema, loginSchema } from "../schemas/usersZod.js";

const router = express.Router();

// Registro
router.post("/register", validate(registerSchema), register);

// Inicio de sesión
router.post("/login", validate(loginSchema), login);

// Obtener información del usuario autenticado
router.get("/me", verifyToken, getMe);

// Editar informacion del usuario autenticado
router.put(
  "/me",
  verifyToken,
  updateProfile
);

// Cambiar contraseña del usuario autenticado
router.put(
  "/me/password",
  verifyToken,
  updatePassword
);

export default router;