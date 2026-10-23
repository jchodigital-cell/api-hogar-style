/**
 * routes/authRoutes.js
 * 
 * Rutas de autenticación (registro e inicio de sesión).
 * 
 * Endpoints públicos (no requieren token):
 *   POST /api/auth/register  -> Registro de usuario
 *   POST /api/auth/login     -> Inicio de sesión (devuelve token JWT si es correcto)
 */

const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

// POST /api/auth/register
// Registra un nuevo usuario en el sistema
router.post('/register', register);

// POST /api/auth/login
// Autentica al usuario. Si es correcto -> mensaje de autenticación satisfactoria + token.
// Si es incorrecto -> error en la autenticación.
router.post('/login', login);

module.exports = router;
