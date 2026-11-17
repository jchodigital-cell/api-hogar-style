/**
 * middleware/roleMiddleware.js
 *
 * Autorización por roles para la API REST de Hogar Style.
 * Se utiliza DESPUÉS de `autenticarToken`, ya que necesita los datos
 * del usuario que ese middleware adjunta en `req.user`.
 *
 * Roles disponibles en el sistema:
 *   - administrador
 *   - bodeguero
 *   - vendedor
 */

/**
 * Genera un middleware que permite el acceso únicamente a los roles indicados.
 *
 * Ejemplo de uso:
 *   router.get('/', autenticarToken, autorizarRoles('administrador'), listarUsuarios);
 *
 * @param {...string} rolesPermitidos Roles que pueden acceder al recurso.
 * @returns {Function} Middleware de Express.
 */
function autorizarRoles(...rolesPermitidos) {
  return function (req, res, next) {
    // `req.user` lo adjunta authMiddleware al validar el token JWT.
    if (!req.user || !rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({
        error: true,
        mensaje: 'No tienes permisos para realizar esta operación.',
        roles_permitidos: rolesPermitidos
      });
    }

    next();
  };
}

module.exports = { autorizarRoles };
