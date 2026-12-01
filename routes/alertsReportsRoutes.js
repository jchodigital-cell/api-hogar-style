/**
 * routes/alertsReportsRoutes.js
 *
 * Rutas de Alertas y Reportes. Requieren autenticación JWT.
 */

const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../middleware/authMiddleware');
const { autorizarRoles } = require('../middleware/roleMiddleware');
const { validar } = require('../middleware/validate');
const {
  configurarAlerta,
  verAlertasActivas,
  generarReporteInventario,
  generarReporteMasVendidos
} = require('../controllers/alertsReportsController');
const { resolverAlerta } = require('../controllers/alertController');

router.post(
  '/alertas/configurar',
  autenticarToken,
  autorizarRoles('administrador', 'bodeguero'),
  validar('configurarAlerta'),
  configurarAlerta
);

router.get('/alertas/activas', autenticarToken, verAlertasActivas);

router.put(
  '/alertas/:id/resolver',
  autenticarToken,
  autorizarRoles('administrador', 'bodeguero'),
  resolverAlerta
);

router.get('/reportes/inventario', autenticarToken, generarReporteInventario);
router.get('/reportes/mas-vendidos', autenticarToken, generarReporteMasVendidos);

module.exports = router;
