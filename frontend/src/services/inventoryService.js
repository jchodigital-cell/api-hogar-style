/**
 * src/services/inventoryService.js
 *
 * Consulta del inventario y registro de entradas, salidas y movimientos.
 */

import { api } from '../config/api';
import { API_ENDPOINTS } from '../config/constants';

/**
 * Consulta el inventario actual con el estado de stock de cada producto.
 *
 * @returns {Promise<object>} { resumen, datos }
 */
export async function obtenerInventarioActual() {
  const { data } = await api.get(API_ENDPOINTS.inventarioActual);
  return data;
}

/**
 * Consulta el historial de movimientos.
 *
 * @param {{tipo?: string, producto_id?: number|string, limite?: number}} [filtros] Filtros.
 * @returns {Promise<object>} { total, resumen, datos }
 */
export async function listarMovimientos(filtros = {}) {
  const { data } = await api.get(API_ENDPOINTS.inventarioMovimientos, {
    params: filtros
  });
  return data;
}

/**
 * Registra una entrada de inventario.
 *
 * @param {{producto_id: number|string, cantidad: number, motivo: string, usuario_id: number}} movimiento Datos.
 * @returns {Promise<object>} Respuesta del backend con el nuevo stock.
 */
export async function registrarEntrada(movimiento) {
  const { data } = await api.post(API_ENDPOINTS.inventarioEntrada, movimiento);
  return data;
}

/**
 * Registra una salida de inventario.
 *
 * @param {{producto_id: number|string, cantidad: number, motivo: string, usuario_id: number}} movimiento Datos.
 * @returns {Promise<object>} Respuesta del backend con el nuevo stock.
 */
export async function registrarSalida(movimiento) {
  const { data } = await api.post(API_ENDPOINTS.inventarioSalida, movimiento);
  return data;
}
