import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  weight: { type: Number },
  birthday: { type: Date },
  profile: {
    avatar: { type: String },
    bio: { type: String },
    xp: { type: Number, default: 0 },
    rank: { type: String }
  },
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "Users" }],
  achievements: [
    {
      idAchievement: { type: String },
      unlockedAt: { type: Date }
    }
  ]
});

export default mongoose.model("Users", userSchema);