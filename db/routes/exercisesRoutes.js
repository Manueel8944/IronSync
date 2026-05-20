import express from "express";

import {
  getExercises,
  getExerciseById
} from "../controllers/exercisesController.js";

const router = express.Router();

// Obtener todos los ejercicios
router.get("/", getExercises);

// Obtener ejercicio por ID
router.get("/:id", getExerciseById);

export default router;