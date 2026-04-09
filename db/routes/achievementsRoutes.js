import express from "express";
import { getAllAchievements } from "../controllers/achievementsController.js";

const router = express.Router();

// Listar todos los logros
router.post("/get-all", getAllAchievements);


export default router;