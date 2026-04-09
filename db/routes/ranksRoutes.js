import express from "express";
import { getAllRanks } from "../controllers/ranksController.js";

const router = express.Router();

// Listar todos los rangos
router.post("/get-all", getAllRanks);

export default router;