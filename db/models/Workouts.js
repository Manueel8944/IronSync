import mongoose from "mongoose";

const workoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  routineId: { type: mongoose.Schema.Types.ObjectId, ref: "Routine" },
  startTime: { type: Date },
  endTime: { type: Date },
  totalVolume: { type: Number },
  exercises: [
    {
      exerciseId: { type: String },
      name: { type: String },
      sets: [
        {
          reps: { type: Number },
          weight: { type: Number },
          rpe: { type: Number }
        }
      ]
    }
  ]
});

export default mongoose.model("Workouts", workoutSchema);