import express from "express";
import { getAllAchievements } from "../controllers/achievementsController.js";

const router = express.Router();

// Listar todos los logros
router.get("/", getAllAchievements);

export default router;