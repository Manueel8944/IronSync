import mongoose from "mongoose";

const routineSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  name: { type: String },
  isAiGenerated: { type: Boolean },
  description: { type: String },
  schedule: [{ type: String }],
  exercises: [
    {
      exerciseId: { type: String },
      name: { type: String },
      targetSets: { type: Number },
      targetReps: { type: String },
      gifUrl: { type: String }
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Routines", routineSchema);