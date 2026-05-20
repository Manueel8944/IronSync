import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Users from "../models/Users.js";

let SALT_ROUNDS = 10;

// Funcion para el registro
export const register = async (req, res) => {
  try {
    // Cojemos los datos del body
    let { username, email, password } = req.body;

    // Verificamos si el usuario ya existe (email repetido)
    let usuarioExiste = await Users.findOne({ email });

    let usernameExiste = await Users.findOne({ username });

    // Si existe error
    if (usuarioExiste) {
      return res.status(400).json({ message: "El email ya está registrado" });
    }

    if (usernameExiste) {
      return res.status(400).json({ message: "El nombre de usuario ya está en uso" });
    }

    // Hasheamos la contraseña
    let hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Creamos nuevo usuario
    let nuevoUsuario = await Users.create({
      username,
      email,
      password: hashedPassword,
    });

    // Respuesta de exito
    res.status(201).json({
      message: "Usuario registrado correctamente",
    });
  } catch (error) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Función para el inicio de sesión
export const login = async (req, res) => {
  try {
    // Cojemos los datos del body
    let { username, password } = req.body;

    // Buscamos el usuario
    let usuario = await Users.findOne({ username });

    // Si no existe error
    if (!usuario) {
      return res.status(400).json({ message: "Credenciales incorrectas" });
    }

    // Comparar contraseña hasheada
    let passwordCorrecta = await bcrypt.compare(password, usuario.password);

    // Si la contraseña esta mal error
    if (!passwordCorrecta) {
      return res.status(400).json({ message: "Credenciales incorrectas" });
    }

    // si todo esta bien, Crear token
    let token = jwt.sign(
      // Hacemmos que el token almacene ID y ROL
      {
        id: usuario._id,
        rol: usuario.rol,
      },

      // Expira en 2h
      process.env.JWT_SECRET,
      { expiresIn: "2h" },
    );

    // Respuesta con el mensaje de exito, el rol, y el token (Mando el rol porque tuve problemas para decodificar el token en el front para el acceso de la vista de admin)
    res.json({
      message: "Inicio de sesión correcto",
      rol: usuario.rol,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};
