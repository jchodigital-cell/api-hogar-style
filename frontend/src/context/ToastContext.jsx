/**
 * src/context/ToastContext.jsx
 *
 * Sistema global de notificaciones (éxito, error, advertencia e información).
 * Reemplaza a los `alert()` nativos por avisos no bloqueantes.
 */

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const ICONOS = {
  success: CheckCircle2,
  error: XCircle,
  warning: TriangleAlert,
  info: Info
};

/**
 * Proveedor de notificaciones.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  /** Elimina una notificación por id. */
  const remover = useCallback((id) => {
    setToasts((actuales) => actuales.filter((toast) => toast.id !== id));
  }, []);

  /**
   * Agrega una notificación.
   *
   * @param {'success'|'error'|'warning'|'info'} type Tipo.
   * @param {string} message Mensaje principal.
   * @param {string} [title] Título opcional.
   * @param {number} [duracion] Duración en ms.
   */
  const notify = useCallback(
    (type, message, title = '', duracion = 4500) => {
      idRef.current += 1;
      const id = idRef.current;
      setToasts((actuales) => [...actuales, { id, type, message, title }]);
      window.setTimeout(() => remover(id), duracion);
    },
    [remover]
  );

  const value = useMemo(
    () => ({
      notify,
      success: (message, title = 'Operación exitosa') => notify('success', message, title),
      error: (message, title = 'No fue posible completar la operación') =>
        notify('error', message, title, 6500),
      warning: (message, title = 'Atención') => notify('warning', message, title, 5500),
      info: (message, title = 'Información') => notify('info', message, title)
    }),
    [notify]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="toast-container" role="region" aria-live="polite" aria-label="Notificaciones">
        {toasts.map((toast) => {
          const Icono = ICONOS[toast.type] || Info;
          return (
            <div key={toast.id} className={`toast toast--${toast.type}`} role="status">
              <span className="toast__icon" aria-hidden="true">
                <Icono size={20} />
              </span>
              <div className="toast__content">
                {toast.title && <strong className="toast__title">{toast.title}</strong>}
                <p className="toast__message">{toast.message}</p>
              </div>
              <button
                type="button"
                className="toast__close"
                onClick={() => remover(toast.id)}
                aria-label="Cerrar notificación"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Hook de acceso a las notificaciones.
 *
 * @returns {object} API de notificaciones.
 */
export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) {
    throw new Error('useToast debe usarse dentro de <ToastProvider>.');
  }
  return contexto;
}
