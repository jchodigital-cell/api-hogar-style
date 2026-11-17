/**
 * src/context/PreferencesContext.jsx
 *
 * Preferencias visuales del usuario persistidas en localStorage.
 * - compact: reduce la densidad de las tablas.
 * - showStockNotifications: muestra el indicador de alertas en la barra superior.
 */

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PREFERENCES_STORAGE_KEY } from '../config/constants';

const PreferencesContext = createContext(null);

const PREFERENCIAS_INICIALES = {
  compact: false,
  showStockNotifications: true
};

/**
 * Lee las preferencias guardadas de forma segura.
 *
 * @returns {{compact: boolean, showStockNotifications: boolean}} Preferencias.
 */
function leerPreferencias() {
  try {
    const guardadas = JSON.parse(localStorage.getItem(PREFERENCES_STORAGE_KEY) || '{}');
    return { ...PREFERENCIAS_INICIALES, ...guardadas };
  } catch {
    return PREFERENCIAS_INICIALES;
  }
}

/**
 * Proveedor de preferencias.
 */
export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(leerPreferencias);

  useEffect(() => {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    document.documentElement.dataset.density = preferences.compact ? 'compact' : 'comfortable';
  }, [preferences]);

  const value = useMemo(
    () => ({
      ...preferences,
      /**
       * Actualiza una preferencia puntual.
       *
       * @param {'compact'|'showStockNotifications'} key Clave.
       * @param {boolean} value Valor.
       */
      setPreference: (key, value) =>
        setPreferences((actuales) => ({ ...actuales, [key]: value })),
      resetPreferences: () => setPreferences(PREFERENCIAS_INICIALES)
    }),
    [preferences]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

/**
 * Hook de preferencias.
 *
 * @returns {object} Preferencias y setters.
 */
export function usePreferences() {
  const contexto = useContext(PreferencesContext);
  if (!contexto) {
    throw new Error('usePreferences debe usarse dentro de <PreferencesProvider>.');
  }
  return contexto;
}
