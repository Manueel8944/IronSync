import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ message: "Token requerido" });
  }

  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET);

    req.user = datos;

    next();

  } catch (error) {
    return res.status(401).json({ message: "Token inválido" });
  }
};