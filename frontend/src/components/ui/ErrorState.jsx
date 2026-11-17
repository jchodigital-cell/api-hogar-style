/**
 * src/components/ui/ErrorState.jsx
 *
 * Mensaje de error con opción de reintentar la consulta.
 */

import { RefreshCw, WifiOff } from 'lucide-react';
import Button from './Button';

/**
 * @param {object} props Propiedades.
 * @param {string} props.message Mensaje de error.
 * @param {Function} [props.onRetry] Acción para reintentar.
 * @param {import('react').ElementType} [props.icon=WifiOff] Icono.
 */
export default function ErrorState({ message, onRetry, icon: Icon = WifiOff }) {
  return (
    <div className="error-state" role="alert">
      <span className="error-state__icon" aria-hidden="true">
        <Icon size={26} />
      </span>
      <div>
        <h3 className="error-state__title">No fue posible cargar la información</h3>
        <p className="error-state__message">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" icon={RefreshCw} onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}
