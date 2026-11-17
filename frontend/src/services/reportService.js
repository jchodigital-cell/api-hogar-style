/**
 * src/services/reportService.js
 *
 * Consumo de los endpoints de reportes de inventario y productos más vendidos.
 */

import { api } from '../config/api';
import { API_ENDPOINTS } from '../config/constants';

/**
 * Genera el reporte de inventario.
 *
 * @returns {Promise<object>} { resumen, datos, fecha_generacion }
 */
export async function obtenerReporteInventario() {
  const { data } = await api.get(API_ENDPOINTS.reporteInventario);
  return data;
}

/**
 * Genera el reporte de productos más vendidos.
 *
 * @param {number} [dias=30] Periodo de análisis en días.
 * @returns {Promise<object>} { periodo_dias, datos, fecha_generacion }
 */
export async function obtenerReporteMasVendidos(dias = 30) {
  const { data } = await api.get(API_ENDPOINTS.reporteMasVendidos, {
    params: { dias }
  });
  return data;
}
