import express from "express";
import { register, login } from "../controllers/usuariosController.js";
import { validate } from "../middlewares/validateZod.js";
import { registerSchema, loginSchema } from "../schemas/usersZod.js";

const router = express.Router();

// Aquí creamos las rutas de los endpoints
// Tienen middlewares que son verificaciones, van de una en una hasta que hace la función principal

// Registro
router.post("/register", validate(registerSchema), register);

// Inicio de sesión
router.post("/login", validate(loginSchema), login);

export default router;