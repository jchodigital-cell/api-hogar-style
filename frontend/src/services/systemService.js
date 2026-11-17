/**
 * src/services/systemService.js
 *
 * Verificación del estado de la API y de la conexión con MySQL.
 */

import { api } from '../config/api';
import { API_ENDPOINTS } from '../config/constants';

/**
 * Consulta el endpoint de salud de la API.
 *
 * @returns {Promise<object>} Estado de la API y de la base de datos.
 */
export async function verificarEstadoSistema() {
  const { data } = await api.get(API_ENDPOINTS.health);
  return data;
}
