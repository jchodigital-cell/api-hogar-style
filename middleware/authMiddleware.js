/**
 * middleware/authMiddleware.js
 * 
 * Middleware para proteger rutas que requieren autenticación.
 * Verifica el token JWT enviado en el encabezado Authorization.
 * 
 * Formato del encabezado (Bearer Token):
 *   Authorization: Bearer <token_jwt>
 * 
 * Si el token es válido, se adjunta el objeto usuario a req.user y se permite el acceso.
 * Si no, se devuelve un error 401 (No autorizado).
 */

const jwt = require('jsonwebtoken');

/**
 * Verifica la validez del token JWT en cada petición protegida.
 * 
 * @param {Object} req - Objeto de solicitud de Express
 * @param {Object} res - Objeto de respuesta de Express
 * @param {Function} next - Función para pasar al siguiente middleware
 */
function autenticarToken(req, res, next) {
  // Leer el encabezado Authorization
  const authHeader = req.headers['authorization'];

  // Se espera el formato: "Bearer <token>"
  const token = authHeader && authHeader.split(' ')[1];

  // Si no hay token, denegar el acceso
  if (!token) {
    return res.status(401).json({
      error: true,
      mensaje: 'Acceso denegado. No se proporcionó un token de autenticación.',
      instruccion: 'Inicia sesión en POST /api/auth/login para obtener un token.'
    });
  }

  // Verificar el token con la clave secreta definida en .env
  jwt.verify(token, process.env.JWT_SECRET || 'hogar_style_secreto_2024', (err, usuario) => {
    if (err) {
      return res.status(403).json({
        error: true,
        mensaje: 'Token inválido o expirado.',
        instruccion: 'Vuelve a iniciar sesión para obtener un nuevo token.'
      });
    }

    // Token válido: adjuntar datos del usuario a la solicitud para usarlos en el controlador
    req.user = usuario;
    next();
  });
}

module.exports = { autenticarToken };
