/**
 * src/components/ui/Card.jsx
 *
 * Tarjeta contenedora con encabezado opcional y acciones.
 */

/**
 * @param {object} props Propiedades.
 * @param {string} [props.title] Título.
 * @param {string} [props.subtitle] Descripción.
 * @param {import('react').ReactNode} [props.actions] Acciones del encabezado.
 * @param {boolean} [props.noPadding=false] Quita el padding interno.
 */
export default function Card({
  title,
  subtitle,
  actions,
  noPadding = false,
  className = '',
  children
}) {
  return (
    <section className={`card ${noPadding ? 'card--flush' : ''} ${className}`.trim()}>
      {(title || actions) && (
        <header className="card__header">
          <div>
            {title && <h2 className="card__title">{title}</h2>}
            {subtitle && <p className="card__subtitle">{subtitle}</p>}
          </div>
          {actions && <div className="card__actions">{actions}</div>}
        </header>
      )}
      <div className="card__body">{children}</div>
    </section>
  );
}
