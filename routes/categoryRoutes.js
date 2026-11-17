/**
 * routes/categoryRoutes.js
 *
 * Rutas de gestión de categorías.
 * La lectura está disponible para usuarios autenticados; la escritura queda
 * reservada al rol administrador.
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const { autorizarRoles } = require('../middleware/roleMiddleware');
const {
  listarCategorias,
  renombrarCategoria,
  eliminarCategoria
} = require('../controllers/categoryController');

// GET /api/categorias - Lista categorías con indicadores
router.get('/', autenticarToken, listarCategorias);

// PUT /api/categorias/:nombre - Renombra una categoría
router.put('/:nombre', autenticarToken, autorizarRoles('administrador'), renombrarCategoria);

// DELETE /api/categorias/:nombre - Deja los productos sin categoría
router.delete('/:nombre', autenticarToken, autorizarRoles('administrador'), eliminarCategoria);

module.exports = router;
