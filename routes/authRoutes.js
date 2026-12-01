/**
 * routes/authRoutes.js
 *
 * Rutas de autenticación.
 *
 * Públicas:
 *   POST /api/auth/register  -> Registro (siempre rol vendedor)
 *   POST /api/auth/login     -> Inicio de sesión (token JWT)
 * Protegida:
 *   GET  /api/auth/me        -> Sesión actual
 */

const express = require('express');
const router = express.Router();
const { register, login, perfil } = require('../controllers/authController');
const { autenticarToken } = require('../middleware/authMiddleware');
const { validar } = require('../middleware/validate');
const { limitadorAuth } = require('../middleware/rateLimit');

router.post('/register', limitadorAuth, validar('registro'), register);
router.post('/login', limitadorAuth, validar('login'), login);
router.get('/me', autenticarToken, perfil);

module.exports = router;
