/**
 * middleware/validate.js
 *
 * Validación y normalización de datos de entrada con Joi.
 * Se aplica antes de los controladores para:
 *   - Rechazar payloads incompletos o con tipos incorrectos.
 *   - Convertir cadenas numéricas ("10") a números reales.
 *   - Recortar espacios y limitar longitudes.
 *   - Evitar campos no permitidos (stripUnknown).
 */

const Joi = require('joi');

const ROLES = ['administrador', 'vendedor', 'bodeguero'];
const ESTADOS = ['activo', 'inactivo'];

const texto = (max, min = 0) => Joi.string().trim().min(min).max(max);

/** Esquemas de validación por caso de uso. */
const esquemas = {
  registro: Joi.object({
    nombre: texto(100, 2).required(),
    email: Joi.string().trim().email().max(150).required(),
    usuario: Joi.string().trim().alphanum().min(3).max(50).required(),
    password: Joi.string().min(6).max(72).required(),
    // El rol enviado por el registro público se ignora deliberadamente en el
    // controlador: todo registro público se crea como vendedor.
    rol: Joi.string().valid(...ROLES).optional()
  }),

  login: Joi.object({
    usuario: texto(50, 1).required(),
    password: Joi.string().min(1).max(72).required()
  }),

  productoCrear: Joi.object({
    codigo: texto(50).allow('', null),
    nombre: texto(150, 2).required(),
    descripcion: texto(2000).allow('', null),
    categoria: texto(100).allow('', null),
    precio_unitario: Joi.number().min(0).max(9999999999).precision(2).required(),
    stock_actual: Joi.number().integer().min(0).max(999999999).default(0),
    stock_minimo: Joi.number().integer().min(0).max(999999999).default(5)
  }),

  productoActualizar: Joi.object({
    codigo: texto(50).allow('', null),
    nombre: texto(150, 2),
    descripcion: texto(2000).allow('', null),
    categoria: texto(100).allow('', null),
    precio_unitario: Joi.number().min(0).max(9999999999).precision(2),
    stock_actual: Joi.number().integer().min(0).max(999999999),
    stock_minimo: Joi.number().integer().min(0).max(999999999),
    estado: Joi.string().valid(...ESTADOS)
  }).min(1),

  movimiento: Joi.object({
    producto_id: Joi.number().integer().positive().required(),
    cantidad: Joi.number().integer().positive().max(1000000).required(),
    motivo: texto(200).allow('', null),
    // Se acepta por compatibilidad, pero el backend usa el usuario del token.
    usuario_id: Joi.number().integer().positive().optional()
  }),

  configurarAlerta: Joi.object({
    producto_id: Joi.number().integer().positive().required(),
    stock_minimo: Joi.number().integer().min(0).max(999999999).required()
  }),

  usuarioCrear: Joi.object({
    nombre: texto(100, 2).required(),
    email: Joi.string().trim().email().max(150).required(),
    usuario: Joi.string().trim().alphanum().min(3).max(50).required(),
    password: Joi.string().min(6).max(72).required(),
    rol: Joi.string().valid(...ROLES).default('vendedor')
  }),

  usuarioActualizar: Joi.object({
    nombre: texto(100, 2),
    email: Joi.string().trim().email().max(150),
    rol: Joi.string().valid(...ROLES),
    estado: Joi.string().valid(...ESTADOS),
    password: Joi.string().min(6).max(72).allow('')
  }).min(1),

  categoriaRenombrar: Joi.object({
    nuevo_nombre: texto(100, 1).required()
  })
};

/**
 * Genera un middleware de validación para una fuente específica.
 *
 * @param {string} nombreEsquema Clave del objeto `esquemas`.
 * @param {'body'|'query'|'params'} fuente Parte de la petición a validar.
 * @returns {Function} Middleware de Express.
 */
function validar(nombreEsquema, fuente = 'body') {
  const esquema = esquemas[nombreEsquema];

  if (!esquema) {
    throw new Error(`Esquema de validación desconocido: ${nombreEsquema}`);
  }

  return function (req, res, next) {
    const { error, value } = esquema.validate(req[fuente], {
      abortEarly: false,
      stripUnknown: true,
      convert: true
    });

    if (error) {
      return res.status(400).json({
        error: true,
        mensaje: 'Datos inválidos en la solicitud.',
        errores: error.details.map((detalle) => ({
          campo: detalle.path.join('.'),
          mensaje: detalle.message
        }))
      });
    }

    req[fuente] = value;
    return next();
  };
}

module.exports = { validar, esquemas };
