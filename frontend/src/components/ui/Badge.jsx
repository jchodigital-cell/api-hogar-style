/**
 * src/components/ui/Badge.jsx
 *
 * Etiqueta de estado reutilizable.
 */

/**
 * @param {object} props Propiedades.
 * @param {'success'|'danger'|'warning'|'info'|'neutral'|'primary'} [props.tone]
 * @param {boolean} [props.dot] Muestra un punto de estado.
 */
export default function Badge({ tone = 'neutral', dot = false, children, className = '' }) {
  return (
    <span className={`badge badge--${tone} ${className}`.trim()}>
      {dot && <span className="badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
