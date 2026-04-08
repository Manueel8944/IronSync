const jwt = require("jsonwebtoken")

// Metodo para verificar que el token sea correcto
const verifyToken = (req, res, next) => {
  // Se recoje el token que esta en el header
  const token = req.headers.authorization

  // Si no hay token error
  if (!token) {
    return res.status(401).json({ message: "Token requerido" })
  }

  try {
    // Se verifica el token y se recojen los datos que son el id de usuario y rol
    const datos = jwt.verify(token, process.env.JWT_SECRET)

    // Agregamos los datos del usuario en req.user
    req.user = datos

    // Siguiente middleware o controller
    next()

  } catch (error) {
    return res.status(401).json({ message: "Token inválido" })
  }
}

module.exports = { verifyToken }
