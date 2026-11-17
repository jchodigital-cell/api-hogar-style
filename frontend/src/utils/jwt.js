/**
 * src/utils/jwt.js
 *
 * Utilidades para leer el payload de un JWT sin verificarlo en el cliente.
 * La verificación real de la firma siempre la realiza el backend.
 */

/**
 * Decodifica el payload de un token JWT.
 *
 * @param {string} token Token JWT.
 * @returns {object|null} Payload decodificado o null si es inválido.
 */
export function decodificarToken(token) {
  try {
    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return null;

    const payload = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
    const decodificado = decodeURIComponent(
      atob(payload)
        .split('')
        .map((caracter) => `%${`00${caracter.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );

    return JSON.parse(decodificado);
  } catch {
    return null;
  }
}

/**
 * Comprueba si un token ya expiró.
 *
 * @param {string} token Token JWT.
 * @returns {boolean} true si expiró o es inválido.
 */
export function tokenExpirado(token) {
  const payload = decodificarToken(token);
  if (!payload || !payload.exp) return true;
  return payload.exp * 1000 <= Date.now();
}

/**
 * Obtiene la fecha de expiración legible de un token.
 *
 * @param {string} token Token JWT.
 * @returns {Date|null} Fecha de expiración.
 */
export function fechaExpiracionToken(token) {
  const payload = decodificarToken(token);
  if (!payload?.exp) return null;
  return new Date(payload.exp * 1000);
}
