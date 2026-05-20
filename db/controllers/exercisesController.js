import Exercises from "../models/Exercises.js";

// Obtener todos los ejercicios
export const getExercises = async (req, res) => {
  try {
    const ejercicios = await Exercises.find();

    res.status(200).json(ejercicios);
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener los ejercicios",
    });
  }
};

// Obtener un ejercicio por ID
export const getExerciseById = async (req, res) => {
  try {
    const { id } = req.params;

    const ejercicio = await Exercises.findById(id);

    if (!ejercicio) {
      return res.status(404).json({
        message: "Ejercicio no encontrado",
      });
    }

    res.status(200).json(ejercicio);
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener el ejercicio",
    });
  }
};