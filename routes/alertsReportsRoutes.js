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
const {
  configurarAlerta,
  verAlertasActivas,
  generarReporteInventario,
  generarReporteMasVendidos
} = require('../controllers/alertsReportsController');

// POST /api/alertas/configurar - Configurar alerta de inventario mínimo (requiere token)
router.post('/alertas/configurar', autenticarToken, configurarAlerta);

// GET /api/alertas/activas - Ver alertas activas (requiere token)
router.get('/alertas/activas', autenticarToken, verAlertasActivas);

// GET /api/reportes/inventario - Generar reporte de inventario (requiere token)
router.get('/reportes/inventario', autenticarToken, generarReporteInventario);

// GET /api/reportes/mas-vendidos - Generar reporte de productos más vendidos (requiere token)
router.get('/reportes/mas-vendidos', autenticarToken, generarReporteMasVendidos);

module.exports = router;
