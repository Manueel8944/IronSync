import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    content: { type: String, maxlength: 1000 },
    mediaUrl: { type: String },
    workoutId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workout",
      default: null,
    },
    workoutSnapshot: {
      routineName: { type: String },
      durationSeconds: { type: Number },
      totalExercises: { type: Number },
      totalSets: { type: Number },
      totalVolume: {type: Number}
    },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [commentSchema],
    visibility: {
      type: String,
      enum: ["public", "friends", "private"],
      default: "public",
    },
  },
  { timestamps: true }
);

// Índice para el feed cronológico
postSchema.index({ createdAt: -1 });

// Índice para el feed de amigos
postSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Posts", postSchema);