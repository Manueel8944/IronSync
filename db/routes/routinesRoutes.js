import express from "express";

import {
  createRoutine,
  getRoutines,
  getRoutineById,
  updateRoutine,
  deleteRoutine,
} from "../controllers/routinesController.js";

import { verifyToken } from "../middlewares/verifyToken.js";

const router = express.Router();

// Crear rutina
router.post(
  "/",
  verifyToken,
  createRoutine
);

// Obtener rutinas del usuario
router.get(
  "/",
  verifyToken,
  getRoutines
);

// Obtener rutina por id
router.get(
  "/:id",
  verifyToken,
  getRoutineById
);

// Editar rutina
router.put(
  "/:id",
  verifyToken,
  updateRoutine
);

// Eliminar rutina
router.delete(
  "/:id",
  verifyToken,
  deleteRoutine
);

export default router;