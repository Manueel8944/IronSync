import Routines from "../models/Routines.js";

// Crear rutina
export const createRoutine = async (req, res) => {
  try {
    const routine = await Routines.create({
      ...req.body,
      userId: req.user.id,
    });

    res.status(201).json(routine);

  } catch (error) {
    res.status(500).json({
      message: "Error creando rutina",
    });
  }
};

// Obtener rutinas del usuario
export const getRoutines = async (req, res) => {
  try {
    const routines = await Routines.find({
      userId: req.user.id,
    }).populate("exercises.exerciseId");

    res.json(routines);

  } catch (error) {
    res.status(500).json({
      message: "Error obteniendo rutinas",
    });
  }
};

// Obtener rutina por id
export const getRoutineById = async (req, res) => {
  try {
    const routine = await Routines.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).populate("exercises.exerciseId");

    if (!routine) {
      return res.status(404).json({
        message: "Rutina no encontrada",
      });
    }

    res.json(routine);

  } catch (error) {
    res.status(500).json({
      message: "Error obteniendo rutina",
    });
  }
};

// Editar rutina
export const updateRoutine = async (req, res) => {
  try {
    const routine = await Routines.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      req.body,
      { new: true }
    );

    if (!routine) {
      return res.status(404).json({
        message: "Rutina no encontrada",
      });
    }

    res.json(routine);

  } catch (error) {
    res.status(500).json({
      message: "Error actualizando rutina",
    });
  }
};

// Eliminar rutina
export const deleteRoutine = async (req, res) => {
  try {
    const routine = await Routines.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!routine) {
      return res.status(404).json({
        message: "Rutina no encontrada",
      });
    }

    res.json({
      message: "Rutina eliminada",
    });

  } catch (error) {
    res.status(500).json({
      message: "Error eliminando rutina",
    });
  }
};