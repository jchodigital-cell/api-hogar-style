/**
 * src/services/categoryService.js
 *
 * Servicios del catálogo de categorías (derivadas del campo productos.categoria).
 */

import { api } from '../config/api';
import { API_ENDPOINTS } from '../config/constants';

/**
 * Lista las categorías con sus indicadores.
 *
 * @returns {Promise<object>} { total, datos }
 */
export async function listarCategorias() {
  const { data } = await api.get(API_ENDPOINTS.categorias);
  return data;
}

/**
 * Renombra una categoría en todos sus productos.
 *
 * @param {string} nombre Nombre actual.
 * @param {string} nuevoNombre Nuevo nombre.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function renombrarCategoria(nombre, nuevoNombre) {
  const { data } = await api.put(
    `${API_ENDPOINTS.categorias}/${encodeURIComponent(nombre)}`,
    { nuevo_nombre: nuevoNombre }
  );
  return data;
}

/**
 * Elimina una categoría (los productos quedan sin categoría).
 *
 * @param {string} nombre Nombre de la categoría.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function eliminarCategoria(nombre) {
  const { data } = await api.delete(
    `${API_ENDPOINTS.categorias}/${encodeURIComponent(nombre)}`
  );
  return data;
}
