import Achievements from "../models/Achievements.js";

// Listar todos los logros
export const getAllAchievements = async (req, res) => {
  try {
    const achievements = await Achievements.find();
    
    res.status(200).json({
      success: true,
      data: achievements
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al obtener los logros",
      error: error.message
    });
  }
};