/**
 * src/hooks/useApiData.js
 *
 * Hook reutilizable para consumir la API con estados de carga, error y datos.
 * Evita duplicar la lógica de `useEffect` en cada página.
 *
 * Ejemplo:
 *   const cargar = useCallback(() => productService.listarProductos(), []);
 *   const { data, loading, error, reload } = useApiData(cargar);
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { obtenerMensajeError } from '../config/api';

/**
 * @param {Function} loader Función que retorna una promesa con los datos.
 * @param {Array} [deps=[]] Dependencias que disparan una nueva consulta.
 * @param {object} [options] Opciones adicionales.
 * @param {boolean} [options.enabled=true] Permite pausar la consulta.
 * @param {*} [options.initialData=null] Datos iniciales.
 * @returns {{data: *, loading: boolean, error: string|null, reload: Function, setData: Function}}
 */
export function useApiData(loader, deps = [], { enabled = true, initialData = null } = {}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  // Se conserva la referencia más reciente del loader sin obligar a memorizarlo.
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    if (!enabled) return undefined;

    let activo = true;
    setLoading(true);
    setError(null);

    Promise.resolve()
      .then(() => loaderRef.current())
      .then((resultado) => {
        if (activo) setData(resultado);
      })
      .catch((err) => {
        if (activo) setError(obtenerMensajeError(err, 'No fue posible cargar la información.'));
      })
      .finally(() => {
        if (activo) setLoading(false);
      });

    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version, enabled]);

  /** Fuerza una nueva consulta al backend. */
  const reload = useCallback(() => setVersion((valor) => valor + 1), []);

  return { data, loading, error, reload, setData };
}
