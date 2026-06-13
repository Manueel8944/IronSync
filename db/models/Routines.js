import mongoose from "mongoose";

const routineExerciseSchema = new mongoose.Schema({
  exerciseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Exercises",
    required: true,
  },

  name: String,

  sets: {
    type: Number,
    default: 3,
  },

  reps: {
    type: Number,
    default: 10,
  },

  rest: {
    type: Number,
    default: 90,
  },
});

const routineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    description: String,

    isAiGenerated: {
      type: Boolean,
      default: false,
    },
    difficulty: {
      type: String,
      enum: ["Facil", "Intermedio", "Avanzado"],
    },

    exercises: [routineExerciseSchema],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Routines", routineSchema);