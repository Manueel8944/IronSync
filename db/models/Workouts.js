import mongoose from "mongoose";

const setSchema = new mongoose.Schema(
  {
    weight: { type: Number },
    reps: { type: Number },
  },
  { _id: false },
);

const workoutExerciseSchema = new mongoose.Schema(
  {
    exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: "Exercises" },
    restSeconds: { type: Number },
    sets: [setSchema],
  },
  { _id: false },
);

const workoutSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    required: true,
  },
  time: { type: Number },
  totalVolume: { type: Number },
  exercises: [workoutExerciseSchema],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Workouts", workoutSchema);
