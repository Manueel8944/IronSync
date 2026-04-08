const { z } = require("zod")

// Funcion para validar mediante un schema Zod
const validate = (schema) => (req, res, next) => {
  try {
    // Si esta bien sige, si no va al catch
    schema.parse(req.body)

    // El next sirve para que pase al siguiente Middleware o controller y no se quede bloqueado
    next()

  } catch (error) {
    return res.status(400).json({
      // Cojemos el ultimo error
       message: error.errors[0].message
    })
  }
}

module.exports = { validate }
