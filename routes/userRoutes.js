/**
 * routes/userRoutes.js
 *
 * Rutas administrativas de usuarios. Todas requieren token y rol administrador.
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const { autorizarRoles } = require('../middleware/roleMiddleware');
const { validar } = require('../middleware/validate');
const {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} = require('../controllers/userController');

router.use(autenticarToken, autorizarRoles('administrador'));

router.get('/', listarUsuarios);
router.post('/', validar('usuarioCrear'), crearUsuario);
router.put('/:id', validar('usuarioActualizar'), actualizarUsuario);
router.delete('/:id', eliminarUsuario);

module.exports = router;
