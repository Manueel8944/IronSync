import { z } from "zod"
import { ZodError } from "zod";

// Funcion para validar mediante un schema Zod
export const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        message: "Error de validación",
        errors: error.issues.map((err) => ({
          campo: err.path[0],
          mensaje: err.message,
        })),
      });
    }

    return res.status(500).json({
      message: error.message, // 👈 esto es CLAVE
    });
  }
};
