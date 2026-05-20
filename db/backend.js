import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import conectarDB from "./conection.js"; // Importante: Añadir .js

// Rutas
import usersRoutes from "./routes/usersRoutes.js";
// import postsRoutes from "./routes/postsRoutes.js";
// import routinesRoutes from "./routes/routinesRoutes.js";
// import workoutsRoutes from "./routes/workoutsRoutes.js";
import achievementsRoutes from "./routes/achievementsRoutes.js";
import ranksRoutes from "./routes/ranksRoutes.js"
import exercisesRoutes from "./routes/exercisesRoutes.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Decidimos la URL de cada sección de rutas
app.use("/api/users", usersRoutes);
// app.use("/api/workouts", workoutsRoutes);
// app.use("/api/routines", routinesRoutes);
// app.use("/api/posts", postsRoutes);
app.use("/api/ranks", ranksRoutes);
app.use("/api/achievements", achievementsRoutes);
app.use("/api/exercises", exercisesRoutes);

// Para que no se quede pillado el servidor si se llama a una ruta que no exista
app.use((req, res) => {
  res.status(404).json({
    message: "Ruta no encontrada",
  });
});

// Conectar DB y arrancar server
conectarDB().then(() => {
  app.listen(3000, "0.0.0.0", () => {
    console.log("Servidor corriendo en puerto 3000");
  });
});

