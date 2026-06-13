import Users from "../models/Users.js";
import Workouts from "../models/Workouts.js";
import { calcLevel } from "../../ironsync/utils/levelSystem.js";

// Crear entrenamiento
export const createWorkout = async (req, res) => {
  try {
    const userId = req.user.id;
    const { time, exercises } = req.body;

    const cleanExercises = exercises
      .map((ex) => ({
        exerciseId: ex.exerciseId,
        restSeconds: ex.restSeconds,
        sets: ex.sets
          .filter((s) => s.done)
          .map((s) => ({
            weight: Number(s.weight) || 0,
            reps: Number(s.reps) || 0,
          })),
      }))
      .filter((ex) => ex.sets.length > 0);

    const totalVolume = cleanExercises.reduce(
      (acc, ex) => acc + ex.sets.reduce((sum, s) => sum + s.weight * s.reps, 0),
      0,
    );

    // Damos experiencia dependiendo del volumen levantado
    const xpGained = 50 + Math.floor(totalVolume / 100);

    const workout = await Workouts.create({
      userId,
      time,
      totalVolume: Math.round(totalVolume),
      exercises: cleanExercises,
    });

    const user = await Users.findById(userId);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastWorkout = await Workouts.findOne({ userId }).sort({
      createdAt: -1,
    });

    let newStreak = user.streak || 0;

    if (lastWorkout) {
      const lastDate = new Date(lastWorkout.createdAt);
      lastDate.setHours(0, 0, 0, 0);

      const diffDays = (today - lastDate) / (1000 * 60 * 60 * 24);

      if (diffDays === 1) newStreak += 1;
      else if (diffDays > 1) newStreak = 1;
    } else {
      newStreak = 1;
    }

    const updatedUser = await Users.findByIdAndUpdate(
      userId,
      {
        $inc: {
          xp: xpGained,
          workoutsCount: 1,
          totalVolume: Math.round(totalVolume),
        },
        streak: newStreak,
      },
      { new: true },
    );

    // Aqui calculamos los logros
    const achievements = [];

    if (updatedUser.workoutsCount >= 1) achievements.push("first_workout");

    if (updatedUser.workoutsCount >= 100) achievements.push("100_sets");

    if (updatedUser.totalVolume >= 1000) achievements.push("1000kg");

    if (updatedUser.streak >= 7) achievements.push("first_week");

    if (updatedUser.streak >= 30) achievements.push("streak_30");

    const { level } = calcLevel(updatedUser.xp);
    if (level >= 10) achievements.push("level_10");

    if (achievements.length > 0) {
      await Users.findByIdAndUpdate(userId, {
        $addToSet: {
          achievements: achievements.map((id) => ({
            idAchievement: id,
            unlockedAt: new Date(),
          })),
        },
      });
    }

    return res.status(201).json({
      success: true,
      workout,
      xpGained,
      totalVolume: Math.round(totalVolume),
      streak: newStreak,
      achievements,
    });
  } catch (error) {
    console.log("WORKOUT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getWorkouts = async (req, res) => {
  try {
    const userId = req.user.id;

    const workouts = await Workouts.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("exercises.exerciseId", "name")
      .lean();

    const formatted = workouts.map((w) => ({
      ...w,
      routineName: w.routineName ?? null,
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
