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
const {
  registrarEntrada,
  registrarSalida,
  consultarInventarioActual
} = require('../controllers/inventoryController');

// POST /api/inventario/entrada - Registrar entrada de producto (requiere token)
router.post('/entrada', autenticarToken, registrarEntrada);

// POST /api/inventario/salida - Registrar salida de producto (requiere token)
router.post('/salida', autenticarToken, registrarSalida);

// GET /api/inventario/actual - Consultar inventario actual (requiere token)
router.get('/actual', autenticarToken, consultarInventarioActual);

module.exports = router;
