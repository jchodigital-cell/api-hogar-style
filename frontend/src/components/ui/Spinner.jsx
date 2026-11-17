/**
 * src/components/ui/Spinner.jsx
 *
 * Indicador de carga circular.
 */

import { Loader2 } from 'lucide-react';

/**
 * @param {object} props Propiedades.
 * @param {number} [props.size=24] Tamaño en píxeles.
 * @param {string} [props.label='Cargando...'] Texto accesible.
 */
export default function Spinner({ size = 24, label = 'Cargando...', className = '' }) {
  return (
    <span className={`spinner ${className}`.trim()} role="status" aria-live="polite">
      <Loader2 size={size} className="spin" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/**
 * Bloque de carga para tablas y tarjetas.
 */
export function LoadingBlock({ label = 'Cargando información...' }) {
  return (
    <div className="loading-block">
      <Spinner size={28} label={label} />
      <p>{label}</p>
    </div>
  );
}
