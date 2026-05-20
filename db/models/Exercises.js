import mongoose from "mongoose";

const exerciseSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },

    equipamiento: {
      type: String,
      required: true,
      enum: ["barra", "mancuernas", "polea", "máquina", "peso corporal"],
    },

    musculos_principales: {
      type: [String],
      required: true,
    },

    musculos_secundarios: {
      type: [String],
      default: [],
    },

    imagen: {
      type: String,
      required: true,
    },

    instrucciones: {
      type: [String],
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default mongoose.model("Exercises", exerciseSchema);