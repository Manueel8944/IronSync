import express from "express";

import {
  createWorkout,
  getWorkouts,
} from "../controllers/workoutsController.js";

import { verifyToken } from "../middlewares/verifyToken.js";

const router = express.Router();

// Listar Workouts
router.get("/", verifyToken, getWorkouts);

// Crear workout
router.post("/", verifyToken, createWorkout);

export default router;
