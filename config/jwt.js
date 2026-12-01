/**
 * config/jwt.js
 *
 * Configuración centralizada de JWT. Evita replicar la lógica de secreto en
 * varios módulos y elimina el uso de un secreto fijo en el código.
 *
 * - En producción, server.js valida que JWT_SECRET sea fuerte antes de aceptar
 *   tráfico. Si no lo es, el proceso termina.
 * - En desarrollo, si no hay secreto configurado se genera uno aleatorio por
 *   proceso (los tokens se invalidan al reiniciar, lo cual es aceptable).
 */

const crypto = require('crypto');

const secretoConfigurado = process.env.JWT_SECRET;

/**
 * Indica si el secreto cumple los requisitos mínimos de producción.
 *
 * @param {string|undefined} secreto Secreto a evaluar.
 * @returns {boolean} true si es aceptable.
 */
function esSecretoSeguro(secreto) {
  return typeof secreto === 'string' && secreto.length >= 32;
}

/** Secreto efectivo para firmar y verificar tokens. */
const JWT_SECRET = esSecretoSeguro(secretoConfigurado)
  ? secretoConfigurado
  : crypto.randomBytes(48).toString('base64url');

/** Vigencia de los tokens. */
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

module.exports = {
  JWT_SECRET,
  JWT_EXPIRES_IN,
  esSecretoSeguro
};
