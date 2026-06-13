import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Users from "../models/Users.js";
import Workouts from "../models/Workouts.js";
import Friendships from "../models/Friendships.js";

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
      return res
        .status(400)
        .json({ message: "El nombre de usuario ya está en uso" });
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

// Información del usuario
export const getMe = async (req, res) => {
  const userId = req.user.id || req.user._id;
  const user = await Users.findById(userId).lean();
  const workouts = await Workouts.find({ userId: user?._id });

  const workoutsCount = workouts.length;
  const totalVolume = workouts.reduce(
    (acc, w) => acc + (w.totalVolume ?? 0),
    0,
  );

  // Calculamos la racha
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    const hasWorkout = workouts.some((w) => {
      const d = new Date(w.createdAt);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === day.getTime();
    });
    if (hasWorkout) streak++;
    else if (i > 0) break;
  }

  // Calculamos los amigos
  const friendsCount = await Friendships.countDocuments({
    $or: [{ requester: userId }, { recipient: userId }],
    status: "accepted",
  });

  res.json({ user: { ...user, workoutsCount, totalVolume, streak, friendsCount } });
};

// Actualizar usuario
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const { username, bio, weight, birthday } = req.body;

    const user = await Users.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "Usuario no encontrado",
      });
    }

    // Verificar username repetido
    if (username && username !== user.username) {
      const usernameExists = await Users.findOne({
        username,
        _id: { $ne: userId },
      });

      if (usernameExists) {
        return res.status(409).json({
          message: "El nombre de usuario ya está en uso",
        });
      }

      user.username = username;
    }

    if (bio !== undefined) {
      user.bio = bio;
    }

    if (weight !== undefined) {
      user.weight = weight;
    }

    if (birthday !== undefined) {
      user.birthday = birthday || null;
    }

    await user.save();

    return res.json({
      message: "Perfil actualizado correctamente",
      user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error en el servidor",
    });
  }
};

// Actualizar contraseña
export const updatePassword = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Debes completar todos los campos",
      });
    }

    if (newPassword.length < 4) {
      return res.status(400).json({
        message: "La nueva contraseña debe tener al menos 4 caracteres",
      });
    }

    const user = await Users.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "Usuario no encontrado",
      });
    }

    const passwordCorrecta = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!passwordCorrecta) {
      return res.status(400).json({
        message: "La contraseña actual es incorrecta",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    user.password = hashedPassword;

    await user.save();

    return res.json({
      message: "Contraseña actualizada correctamente",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Error en el servidor",
    });
  }
};
