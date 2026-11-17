/**
 * src/services/productService.js
 *
 * Operaciones CRUD de productos contra la API REST existente.
 */

import { api } from '../config/api';
import { API_ENDPOINTS } from '../config/constants';

/**
 * Lista los productos activos.
 *
 * @returns {Promise<object>} { total, datos }
 */
export async function listarProductos() {
  const { data } = await api.get(API_ENDPOINTS.productos);
  return data;
}

/**
 * Registra un producto.
 *
 * @param {object} producto Datos del producto.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function crearProducto(producto) {
  const { data } = await api.post(API_ENDPOINTS.productos, producto);
  return data;
}

/**
 * Actualiza un producto existente.
 *
 * @param {number|string} id Identificador del producto.
 * @param {object} cambios Campos a actualizar.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function actualizarProducto(id, cambios) {
  const { data } = await api.put(`${API_ENDPOINTS.productos}/${id}`, cambios);
  return data;
}

/**
 * Elimina lógicamente un producto (lo marca como inactivo).
 *
 * @param {number|string} id Identificador del producto.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function eliminarProducto(id) {
  const { data } = await api.delete(`${API_ENDPOINTS.productos}/${id}`);
  return data;
}
