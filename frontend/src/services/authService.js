/**
 * src/services/authService.js
 *
 * Servicios de autenticación. Consume los endpoints reales del backend.
 */

import { api } from '../config/api';
import { API_ENDPOINTS } from '../config/constants';

/**
 * Inicia sesión en la API.
 *
 * @param {{usuario: string, password: string}} credenciales Datos de acceso.
 * @returns {Promise<object>} Respuesta con los datos del usuario y el token.
 */
export async function iniciarSesion(credenciales) {
  const { data } = await api.post(API_ENDPOINTS.login, credenciales);
  return data;
}

/**
 * Registra un usuario mediante el endpoint público existente.
 *
 * @param {object} datos Datos del usuario.
 * @returns {Promise<object>} Respuesta del backend.
 */
export async function registrarUsuario(datos) {
  const { data } = await api.post(API_ENDPOINTS.register, datos);
  return data;
}
