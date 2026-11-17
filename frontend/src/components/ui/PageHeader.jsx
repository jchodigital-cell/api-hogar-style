/**
 * src/components/ui/PageHeader.jsx
 *
 * Encabezado estándar de las páginas: título, descripción y acciones.
 */

/**
 * @param {object} props Propiedades.
 * @param {string} props.title Título.
 * @param {string} [props.subtitle] Descripción.
 * @param {import('react').ReactElement} [props.icon] Icono decorativo.
 * @param {import('react').ReactNode} [props.actions] Acciones.
 */
export default function PageHeader({ title, subtitle, icon: Icon, actions }) {
  return (
    <div className="page-header">
      <div className="page-header__main">
        {Icon && (
          <span className="page-header__icon" aria-hidden="true">
            <Icon size={22} />
          </span>
        )}
        <div>
          <h1 className="page-header__title">{title}</h1>
          {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </div>
  );
}
