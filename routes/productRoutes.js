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
const { autorizarRoles } = require('../middleware/roleMiddleware');
const {
  listarProductos,
  registrarProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productController');

// GET /api/productos - Listar productos (público o protegido según necesidad)
router.get('/', listarProductos);

// POST /api/productos - Registrar producto (administrador y bodeguero)
router.post('/', autenticarToken, autorizarRoles('administrador', 'bodeguero'), registrarProducto);

// PUT /api/productos/:id - Actualizar producto (administrador y bodeguero)
router.put('/:id', autenticarToken, autorizarRoles('administrador', 'bodeguero'), actualizarProducto);

// DELETE /api/productos/:id - Eliminar producto (solo administrador)
router.delete('/:id', autenticarToken, autorizarRoles('administrador'), eliminarProducto);

module.exports = router;
