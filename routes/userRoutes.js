/**
 * routes/userRoutes.js
 *
 * Rutas administrativas de usuarios.
 * Todas requieren token JWT y rol administrador.
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const { autorizarRoles } = require('../middleware/roleMiddleware');
const {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} = require('../controllers/userController');

// GET /api/usuarios - Lista usuarios
router.get('/', autenticarToken, autorizarRoles('administrador'), listarUsuarios);

// POST /api/usuarios - Crea un usuario
router.post('/', autenticarToken, autorizarRoles('administrador'), crearUsuario);

// PUT /api/usuarios/:id - Actualiza un usuario
router.put('/:id', autenticarToken, autorizarRoles('administrador'), actualizarUsuario);

// DELETE /api/usuarios/:id - Desactiva un usuario
router.delete('/:id', autenticarToken, autorizarRoles('administrador'), eliminarUsuario);

module.exports = router;
