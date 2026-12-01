/**
 * src/config/api.js
 *
 * Configuración central de Axios para consumir la API REST de Hogar Style.
 * La URL se toma de variables de entorno de Vite (`VITE_API_URL`), por lo que
 * las credenciales de MySQL NUNCA se exponen en el Front-End.
 */

import axios from 'axios';
import { TOKEN_STORAGE_KEY } from './constants';

/** URL base de la API. En desarrollo se usa el proxy de Vite (`/api`). */
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

/** Cliente Axios reutilizable por todos los servicios. */
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

/**
 * Interceptor de solicitudes: adjunta el token JWT almacenado para que el
 * backend pueda autenticar las rutas protegidas.
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Interceptor de respuestas: normaliza los errores del backend y cierra la
 * sesión cuando el token es inválido, expirado o no fue enviado.
 *
 * Nota: un 403 de permisos (rol insuficiente) NO cierra la sesión.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const mensajeBackend = error.response?.data?.mensaje || '';
    const esErrorDeToken =
      status === 401 ||
      (status === 403 && /token|autenticaci[oó]n/i.test(mensajeBackend));

    if (esErrorDeToken) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem('hogar_style_user');
      window.dispatchEvent(new CustomEvent('hogarstyle:unauthorized'));
    }

    return Promise.reject(error);
  }
);

/**
 * Extrae un mensaje legible de un error producido por Axios.
 *
 * @param {unknown} error Error capturado en un componente o servicio.
 * @param {string} fallback Mensaje por defecto.
 * @returns {string} Mensaje para mostrar al usuario.
 */
export function obtenerMensajeError(error, fallback = 'Ocurrió un error inesperado.') {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data?.mensaje) return data.mensaje;
    if (data?.detalle) return data.detalle;
    if (error.code === 'ECONNABORTED') {
      return 'La solicitud tardó demasiado. Verifica que el backend esté en ejecución.';
    }
    if (!error.response) {
      return `No fue posible conectar con la API (${API_BASE_URL}). Verifica que el backend esté activo y que CORS permita este dominio.`;
    }
    return `Error ${error.response.status}: ${error.message}`;
  }

  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
