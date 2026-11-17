/**
 * src/components/layout/Sidebar.jsx
 *
 * Menú lateral de navegación. Filtra las opciones según los permisos del rol
 * y se adapta a dispositivos móviles mediante un panel deslizante.
 */

import { NavLink } from 'react-router-dom';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  FileBarChart,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Tags,
  TriangleAlert,
  Users,
  X
} from 'lucide-react';
import { NAVIGATION_SECTIONS } from '../../config/navigation';
import { APP_NAME, APP_SUBTITLE, APP_VERSION, SENA_EVIDENCE, ROLE_LABELS } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

/** Mapa de iconos usado por la configuración declarativa del menú. */
const ICONOS = {
  dashboard: LayoutDashboard,
  products: Package,
  categories: Tags,
  inventory: Boxes,
  entry: ArrowDownToLine,
  exit: ArrowUpFromLine,
  alerts: TriangleAlert,
  reports: FileBarChart,
  users: Users,
  settings: Settings
};

/**
 * @param {object} props Propiedades.
 * @param {boolean} props.open Indica si está abierto en móvil.
 * @param {Function} props.onClose Cierra el menú móvil.
 * @param {number} props.lowStockCount Productos bajo stock mínimo.
 */
export default function Sidebar({ open, onClose, lowStockCount = 0 }) {
  const { user, logout, can } = useAuth();

  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`.trim()} aria-label="Navegación principal">
      <div className="sidebar__brand">
        <span className="sidebar__logo" aria-hidden="true">
          HS
        </span>
        <div className="sidebar__brand-text">
          <strong>{APP_NAME}</strong>
          <span>{APP_SUBTITLE}</span>
        </div>
        <button
          type="button"
          className="icon-btn sidebar__close"
          onClick={onClose}
          aria-label="Cerrar menú"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="sidebar__nav">
        {NAVIGATION_SECTIONS.map((section) => {
          const items = section.items.filter((item) => can(item.permission));
          if (items.length === 0) return null;

          return (
            <div className="sidebar__section" key={section.id}>
              <p className="sidebar__section-label">{section.label}</p>
              {items.map((item) => {
                const Icono = ICONOS[item.icon] || Package;
                const mostrarBadge = item.badge === 'alerts' && lowStockCount > 0;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    className={({ isActive }) =>
                      `sidebar__link ${isActive ? 'is-active' : ''}`.trim()
                    }
                    onClick={onClose}
                  >
                    <Icono size={18} aria-hidden="true" />
                    <span className="sidebar__link-text">{item.label}</span>
                    {mostrarBadge && (
                      <span className="sidebar__badge" aria-label={`${lowStockCount} alertas`}>
                        {lowStockCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>

      <footer className="sidebar__footer">
        <div className="sidebar__user">
          <Avatar name={user?.nombre || 'Usuario'} size="sm" />
          <div className="sidebar__user-info">
            <strong>{user?.nombre || 'Usuario'}</strong>
            <span>{ROLE_LABELS[user?.rol] || user?.rol}</span>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn--light"
            onClick={logout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut size={17} />
          </button>
        </div>
        <p className="sidebar__version">
          v{APP_VERSION} · {SENA_EVIDENCE}
        </p>
      </footer>
    </aside>
  );
}
