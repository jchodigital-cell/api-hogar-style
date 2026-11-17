/**
 * src/services/userService.js
 *
 * Servicios administrativos de usuarios (requieren rol administrador).
 */

import { api } from '../config/api';
import { API_ENDPOINTS } from '../config/constants';

/**
 * Lista los usuarios del sistema.
 *
 * @returns {Promise<object>} { total, datos }
 */
export async function listarUsuarios() {
  const { data } = await api.get(API_ENDPOINTS.usuarios);
  return data;
}

/**
 * Crea un usuario.
 *
 * @param {object} usuario Datos del usuario.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function crearUsuario(usuario) {
  const { data } = await api.post(API_ENDPOINTS.usuarios, usuario);
  return data;
}

/**
 * Actualiza un usuario.
 *
 * @param {number|string} id Identificador del usuario.
 * @param {object} cambios Campos a actualizar.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function actualizarUsuario(id, cambios) {
  const { data } = await api.put(`${API_ENDPOINTS.usuarios}/${id}`, cambios);
  return data;
}

/**
 * Desactiva un usuario (eliminación lógica).
 *
 * @param {number|string} id Identificador del usuario.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function desactivarUsuario(id) {
  const { data } = await api.delete(`${API_ENDPOINTS.usuarios}/${id}`);
  return data;
}
