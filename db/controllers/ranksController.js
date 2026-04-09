import Ranks from "../models/Ranks.js";

export const getAllRanks = async (req, res) => {
  try {
    const ranks = await Ranks.find().sort({ minXP: 1 });

    res.status(200).json({
      success: true,
      data: ranks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al obtener los rangos",
      error: error.message
    });
  }
};