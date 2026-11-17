/**
 * src/utils/formatters.js
 *
 * Funciones de formato reutilizables para moneda, números, fechas y estados.
 * Se centralizan para mantener consistencia visual en toda la aplicación.
 */

import { CURRENCY_FORMAT } from '../config/constants';

/**
 * Formatea un valor monetario con separadores colombianos.
 *
 * @param {number|string} value Valor a formatear.
 * @returns {string} Texto con formato "$ 1.234,56".
 */
export function formatCurrency(value) {
  const numero = Number(value);
  if (Number.isNaN(numero)) return '$ 0,00';

  return `$ ${numero.toLocaleString(CURRENCY_FORMAT.locale, {
    minimumFractionDigits: CURRENCY_FORMAT.minimumFractionDigits,
    maximumFractionDigits: CURRENCY_FORMAT.maximumFractionDigits
  })}`;
}

/**
 * Formatea un número entero o decimal con separadores de miles.
 *
 * @param {number|string} value Valor a formatear.
 * @param {number} [decimals=0] Cantidad de decimales.
 * @returns {string} Número formateado.
 */
export function formatNumber(value, decimals = 0) {
  const numero = Number(value);
  if (Number.isNaN(numero)) return '0';

  return numero.toLocaleString('es-CO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

/**
 * Formatea una fecha ISO a formato corto (día/mes/año).
 *
 * @param {string|Date} value Fecha a formatear.
 * @returns {string} Fecha legible o "—".
 */
export function formatDate(value) {
  if (!value) return '—';
  const fecha = new Date(value);
  if (Number.isNaN(fecha.getTime())) return '—';

  return fecha.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

/**
 * Formatea una fecha ISO incluyendo la hora.
 *
 * @param {string|Date} value Fecha a formatear.
 * @returns {string} Fecha y hora legibles o "—".
 */
export function formatDateTime(value) {
  if (!value) return '—';
  const fecha = new Date(value);
  if (Number.isNaN(fecha.getTime())) return '—';

  return fecha.toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Formatea una fecha larga para encabezados y reportes.
 *
 * @param {string|Date} value Fecha a formatear.
 * @returns {string} Ejemplo: "martes, 17 de noviembre de 2026".
 */
export function formatLongDate(value = new Date()) {
  const fecha = new Date(value);
  return fecha.toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/**
 * Calcula el estado del stock de un producto.
 *
 * @param {number} stockActual Existencias actuales.
 * @param {number} stockMinimo Umbral mínimo configurado.
 * @returns {'bajo'|'ok'} Estado del inventario.
 */
export function getStockStatus(stockActual, stockMinimo) {
  return Number(stockActual) <= Number(stockMinimo) ? 'bajo' : 'ok';
}

/**
 * Obtiene las iniciales de un nombre para el avatar.
 *
 * @param {string} nombre Nombre completo.
 * @returns {string} Hasta dos iniciales.
 */
export function getInitials(nombre = '') {
  return String(nombre)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('');
}

/**
 * Capitaliza la primera letra de un texto.
 *
 * @param {string} texto Texto de entrada.
 * @returns {string} Texto capitalizado.
 */
export function capitalize(texto = '') {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Recorta un texto largo y agrega puntos suspensivos.
 *
 * @param {string} texto Texto original.
 * @param {number} [max=80] Longitud máxima.
 * @returns {string} Texto recortado.
 */
export function truncate(texto = '', max = 80) {
  return texto.length > max ? `${texto.slice(0, max).trim()}…` : texto;
}

/**
 * Devuelve la fecha de hoy en formato ISO corto (YYYY-MM-DD).
 *
 * @returns {string} Fecha actual.
 */
export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
