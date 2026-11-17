/**
 * src/services/alertService.js
 *
 * Servicios de alertas de stock mínimo.
 */

import { api } from '../config/api';
import { API_ENDPOINTS } from '../config/constants';

/**
 * Obtiene las alertas activas.
 *
 * @returns {Promise<object>} { total, datos }
 */
export async function listarAlertasActivas() {
  const { data } = await api.get(API_ENDPOINTS.alertasActivas);
  return data;
}

/**
 * Configura el stock mínimo de un producto y genera la alerta si aplica.
 *
 * @param {{producto_id: number|string, stock_minimo: number}} configuracion Datos.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function configurarAlerta(configuracion) {
  const { data } = await api.post(API_ENDPOINTS.alertasConfigurar, configuracion);
  return data;
}

/**
 * Resuelve manualmente una alerta activa.
 *
 * @param {number|string} id Identificador de la alerta.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function resolverAlerta(id) {
  const { data } = await api.put(`${API_ENDPOINTS.alertasBase}/${id}/resolver`);
  return data;
}
