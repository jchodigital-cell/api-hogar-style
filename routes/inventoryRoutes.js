/**
 * routes/inventoryRoutes.js
 * 
 * Rutas de Gestión de Inventario (sección "Gestión de Inventario" del mapa mental).
 * Requieren autenticación JWT.
 * 
 * Endpoints:
 *   POST /api/inventario/entrada   -> Registrar entrada de producto
 *   POST /api/inventario/salida    -> Registrar salida de producto
 *   GET  /api/inventario/actual    -> Consultar inventario actual
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const { autorizarRoles } = require('../middleware/roleMiddleware');
const {
  registrarEntrada,
  registrarSalida,
  consultarInventarioActual
} = require('../controllers/inventoryController');
const { listarMovimientos } = require('../controllers/movementController');

// POST /api/inventario/entrada - Registrar entrada (administrador y bodeguero)
router.post('/entrada', autenticarToken, autorizarRoles('administrador', 'bodeguero'), registrarEntrada);

// POST /api/inventario/salida - Registrar salida (administrador, bodeguero y vendedor)
router.post(
  '/salida',
  autenticarToken,
  autorizarRoles('administrador', 'bodeguero', 'vendedor'),
  registrarSalida
);

// GET /api/inventario/actual - Consultar inventario actual (requiere token)
router.get('/actual', autenticarToken, consultarInventarioActual);

// GET /api/inventario/movimientos - Historial de entradas y salidas (requiere token)
router.get('/movimientos', autenticarToken, listarMovimientos);

module.exports = router;
