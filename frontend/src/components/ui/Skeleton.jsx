/**
 * src/components/ui/Skeleton.jsx
 *
 * Esqueletos de carga para mejorar la percepción de velocidad.
 */

/**
 * @param {object} props Propiedades.
 * @param {number} [props.lines=3] Cantidad de líneas.
 * @param {string} [props.height='14px'] Altura de cada línea.
 */
export default function Skeleton({ lines = 3, height = '14px', className = '' }) {
  return (
    <div className={`skeleton ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: lines }).map((_, index) => (
        <span
          key={index}
          className="skeleton__line"
          style={{ height, width: index === lines - 1 ? '65%' : '100%' }}
        />
      ))}
    </div>
  );
}

/** Esqueleto con forma de tarjeta de indicador. */
export function StatSkeleton() {
  return (
    <div className="stat-card stat-card--skeleton" aria-hidden="true">
      <span className="skeleton__line" style={{ width: 40, height: 40, borderRadius: 12 }} />
      <span className="skeleton__line" style={{ width: '60%', height: 12, marginTop: 16 }} />
      <span className="skeleton__line" style={{ width: '40%', height: 26, marginTop: 8 }} />
    </div>
  );
}
