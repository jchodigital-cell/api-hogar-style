/**
 * src/components/ui/EmptyState.jsx
 *
 * Estado vacío reutilizable para tablas y listados sin resultados.
 */

import { PackageOpen } from 'lucide-react';

/**
 * @param {object} props Propiedades.
 * @param {import('react').ElementType} [props.icon=PackageOpen] Icono.
 * @param {string} props.title Título.
 * @param {string} [props.description] Descripción.
 * @param {import('react').ReactNode} [props.action] Acción sugerida.
 */
export default function EmptyState({ icon: Icon = PackageOpen, title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">
        <Icon size={28} />
      </span>
      <h3 className="empty-state__title">{title}</h3>
      {description && <p className="empty-state__description">{description}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}
