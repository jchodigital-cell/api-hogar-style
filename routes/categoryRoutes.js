/**
 * routes/categoryRoutes.js
 *
 * Rutas de gestión de categorías. Lectura autenticada; escritura administrador.
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const { autorizarRoles } = require('../middleware/roleMiddleware');
const { validar } = require('../middleware/validate');
const {
  listarCategorias,
  renombrarCategoria,
  eliminarCategoria
} = require('../controllers/categoryController');

router.get('/', autenticarToken, listarCategorias);

router.put(
  '/:nombre',
  autenticarToken,
  autorizarRoles('administrador'),
  validar('categoriaRenombrar'),
  renombrarCategoria
);

router.delete(
  '/:nombre',
  autenticarToken,
  autorizarRoles('administrador'),
  eliminarCategoria
);

module.exports = router;
