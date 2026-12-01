/**
 * middleware/authMiddleware.js
 *
 * Middleware de autenticación con JWT.
 *
 * Además de verificar la firma y la expiración del token, consulta el usuario
 * en la base de datos para comprobar que:
 *   - La cuenta siga existiendo.
 *   - La cuenta siga activa (una desactivación surte efecto de inmediato).
 *   - El rol actual sea el de la base de datos (evita privilegios obsoletos).
 *
 * Formato esperado del encabezado:
 *   Authorization: Bearer <token_jwt>
 */

const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { JWT_SECRET } = require('../config/jwt');

/**
 * Verifica el token JWT y el estado actual del usuario.
 *
 * @param {object} req Solicitud de Express.
 * @param {object} res Respuesta de Express.
 * @param {Function} next Siguiente middleware.
 * @returns {Promise<void>}
 */
async function autenticarToken(req, res, next) {
  const authHeader = req.headers.authorization || req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({
      error: true,
      mensaje: 'Acceso denegado. No se proporcionó un token de autenticación.',
      instruccion: 'Inicia sesión en POST /api/auth/login para obtener un token.'
    });
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      error: true,
      mensaje: 'Token inválido o expirado.',
      instruccion: 'Vuelve a iniciar sesión para obtener un nuevo token.'
    });
  }

  try {
    const [filas] = await pool.query(
      'SELECT id, nombre, email, usuario, rol, estado FROM usuarios WHERE id = ? LIMIT 1',
      [payload.id]
    );

    if (filas.length === 0) {
      return res.status(401).json({
        error: true,
        mensaje: 'El usuario del token ya no existe.'
      });
    }

    const usuario = filas[0];

    if (usuario.estado !== 'activo') {
      return res.status(403).json({
        error: true,
        mensaje: 'La cuenta está inactiva. Contacta al administrador.'
      });
    }

    req.user = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      usuario: usuario.usuario,
      rol: usuario.rol
    };

    return next();
  } catch (error) {
    console.error('[authMiddleware] Error al verificar usuario:', error.message);
    return res.status(503).json({
      error: true,
      mensaje: 'No fue posible verificar la sesión porque la base de datos no está disponible.'
    });
  }
}

module.exports = { autenticarToken };
