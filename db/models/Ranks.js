import mongoose from "mongoose";

const rankSchema = new mongoose.Schema({
  rankName: { type: String },
  minXP: { type: Number },
  maxXP: { type: Number },
  color: { type: String },
  badgeUrl: { type: String }
});

export default mongoose.model("Ranks", rankSchema);