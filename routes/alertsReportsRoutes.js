/**
 * routes/alertsReportsRoutes.js
 * 
 * Rutas de Alertas y Reportes (sección "Alertas y Reportes" del mapa mental).
 * Requieren autenticación JWT.
 * 
 * Endpoints:
 *   POST /api/alertas/configurar      -> Configurar alerta de stock mínimo
 *   GET  /api/alertas/activas         -> Ver alertas activas
 *   GET  /api/reportes/inventario     -> Generar reporte de inventario
 *   GET  /api/reportes/mas-vendidos   -> Generar reporte de productos más vendidos
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const { autorizarRoles } = require('../middleware/roleMiddleware');
const {
  configurarAlerta,
  verAlertasActivas,
  generarReporteInventario,
  generarReporteMasVendidos
} = require('../controllers/alertsReportsController');
const { resolverAlerta } = require('../controllers/alertController');

// POST /api/alertas/configurar - Configurar alerta (administrador y bodeguero)
router.post(
  '/alertas/configurar',
  autenticarToken,
  autorizarRoles('administrador', 'bodeguero'),
  configurarAlerta
);

// GET /api/alertas/activas - Ver alertas activas (requiere token)
router.get('/alertas/activas', autenticarToken, verAlertasActivas);

// PUT /api/alertas/:id/resolver - Resolver alerta (administrador y bodeguero)
router.put(
  '/alertas/:id/resolver',
  autenticarToken,
  autorizarRoles('administrador', 'bodeguero'),
  resolverAlerta
);

// GET /api/reportes/inventario - Generar reporte de inventario (requiere token)
router.get('/reportes/inventario', autenticarToken, generarReporteInventario);

// GET /api/reportes/mas-vendidos - Generar reporte de productos más vendidos (requiere token)
router.get('/reportes/mas-vendidos', autenticarToken, generarReporteMasVendidos);

module.exports = router;
