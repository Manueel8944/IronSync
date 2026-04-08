import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema({
  name: { type: String },
  description: { type: String },
  category: { type: String },
  iconUrl: { type: String },
  xpReward: { type: Number },
  requirementType: { 
    type: String, 
    enum: ["total_volume", "workout_count", "max_weight", "streak"], 
    required: true 
  },
  requirementValue: { type: Number, required: true }, 
});

export default mongoose.model("Achievements", achievementSchema);