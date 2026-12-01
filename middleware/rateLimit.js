/**
 * middleware/rateLimit.js
 *
 * Limitadores de peticiones para proteger la API de abuso y ataques de fuerza
 * bruta. En producción Render está detrás de un proxy, por eso server.js
 * configura `trust proxy`.
 */

const rateLimit = require('express-rate-limit');

const esProduccion = process.env.NODE_ENV === 'production';

/** Límite general por IP para toda la API. */
const limitadorGlobal = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  limit: Number(process.env.RATE_LIMIT_MAX || (esProduccion ? 600 : 3000)),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: true,
    mensaje: 'Demasiadas solicitudes. Espera unos minutos e inténtalo de nuevo.'
  }
});

/** Límite estricto para login y registro (fuerza bruta). */
const limitadorAuth = rateLimit({
  windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  limit: Number(process.env.AUTH_RATE_LIMIT_MAX || (esProduccion ? 20 : 200)),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: {
    error: true,
    mensaje: 'Demasiados intentos de autenticación. Espera 15 minutos antes de reintentar.'
  }
});

module.exports = { limitadorGlobal, limitadorAuth };
