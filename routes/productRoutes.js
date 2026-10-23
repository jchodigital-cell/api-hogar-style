/**
 * routes/productRoutes.js
 * 
 * Rutas de Gestión de Productos (sección "Gestión de Productos" del mapa mental).
 * Requieren autenticación JWT para escritura (POST, PUT, DELETE).
 * 
 * Endpoints:
 *   GET    /api/productos           -> Listar productos
 *   POST   /api/productos           -> Registrar producto (requiere token)
 *   PUT    /api/productos/:id       -> Actualizar producto (requiere token)
 *   DELETE /api/productos/:id       -> Eliminar producto (requiere token)
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const {
  listarProductos,
  registrarProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productController');

// GET /api/productos - Listar productos (público o protegido según necesidad)
router.get('/', listarProductos);

// POST /api/productos - Registrar producto (requiere autenticación)
router.post('/', autenticarToken, registrarProducto);

// PUT /api/productos/:id - Actualizar producto (requiere autenticación)
router.put('/:id', autenticarToken, actualizarProducto);

// DELETE /api/productos/:id - Eliminar producto (requiere autenticación)
router.delete('/:id', autenticarToken, eliminarProducto);

module.exports = router;
