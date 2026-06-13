import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  weight: { type: Number },
  birthday: { type: Date },
  bio: { type: String },
  xp: { type: Number, default: 0 },
  totalVolume: { type: Number, default: 0 },
  workoutsCount: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  lastWorkoutDate: { type: Date },
  achievements: [
    {
      idAchievement: { type: String },
      unlockedAt: { type: Date }
    }
  ]
});

export default mongoose.model("Users", userSchema);