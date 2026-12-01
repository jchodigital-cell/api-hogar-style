/**
 * routes/productRoutes.js
 *
 * Rutas de Gestión de Productos.
 * Todas requieren autenticación; las escrituras se limitan por rol.
 *
 * Endpoints:
 *   GET    /api/productos           -> Listar productos
 *   GET    /api/productos/:id       -> Consultar producto
 *   POST   /api/productos           -> Registrar (administrador, bodeguero)
 *   PUT    /api/productos/:id       -> Actualizar (administrador, bodeguero)
 *   DELETE /api/productos/:id       -> Desactivar (administrador)
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const { autorizarRoles } = require('../middleware/roleMiddleware');
const { validar } = require('../middleware/validate');
const {
  listarProductos,
  obtenerProducto,
  registrarProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productController');

router.get('/', autenticarToken, listarProductos);
router.get('/:id', autenticarToken, obtenerProducto);

router.post(
  '/',
  autenticarToken,
  autorizarRoles('administrador', 'bodeguero'),
  validar('productoCrear'),
  registrarProducto
);

router.put(
  '/:id',
  autenticarToken,
  autorizarRoles('administrador', 'bodeguero'),
  validar('productoActualizar'),
  actualizarProducto
);

router.delete(
  '/:id',
  autenticarToken,
  autorizarRoles('administrador'),
  eliminarProducto
);

module.exports = router;
