/**
 * src/hooks/useDebounce.js
 *
 * Hook para retrasar la actualización de un valor. Se usa en los buscadores
 * para evitar filtrar en cada pulsación de tecla.
 */

import { useEffect, useState } from 'react';

/**
 * @param {*} value Valor a debounce.
 * @param {number} [delay=300] Retardo en milisegundos.
 * @returns {*} Valor retrasado.
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
