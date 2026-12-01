/**
 * routes/inventoryRoutes.js
 *
 * Rutas de Gestión de Inventario. Todas requieren token JWT.
 *
 * Endpoints:
 *   POST /api/inventario/entrada   -> Registrar entrada
 *   POST /api/inventario/salida    -> Registrar salida
 *   GET  /api/inventario/actual    -> Consultar inventario actual
 *   GET  /api/inventario/movimientos -> Historial (kardex)
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const { autorizarRoles } = require('../middleware/roleMiddleware');
const { validar } = require('../middleware/validate');
const {
  registrarEntrada,
  registrarSalida,
  consultarInventarioActual
} = require('../controllers/inventoryController');
const { listarMovimientos } = require('../controllers/movementController');

router.post(
  '/entrada',
  autenticarToken,
  autorizarRoles('administrador', 'bodeguero'),
  validar('movimiento'),
  registrarEntrada
);

router.post(
  '/salida',
  autenticarToken,
  autorizarRoles('administrador', 'bodeguero', 'vendedor'),
  validar('movimiento'),
  registrarSalida
);

router.get('/actual', autenticarToken, consultarInventarioActual);
router.get('/movimientos', autenticarToken, listarMovimientos);

module.exports = router;
