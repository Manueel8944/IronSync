import mongoose from "mongoose";

// Funcion para conectarse a la DB Mongo
const conectarDB = async () => {
  try {
    const db = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB conectado en: ${db.connection.host}`);
  } catch (error) {
    console.log(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default conectarDB;
