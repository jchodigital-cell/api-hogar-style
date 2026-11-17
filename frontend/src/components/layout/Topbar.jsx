/**
 * src/components/layout/Topbar.jsx
 *
 * Barra superior con el título de la página, acceso rápido a alertas y menú
 * de usuario. Incluye el botón para abrir el menú en dispositivos móviles.
 */

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, Menu, Settings, UserRound } from 'lucide-react';
import { PAGE_TITLES } from '../../config/navigation';
import { ROLE_LABELS } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

/**
 * @param {object} props Propiedades.
 * @param {Function} props.onMenuClick Abre el menú lateral.
 * @param {number} props.lowStockCount Productos bajo stock.
 */
export default function Topbar({ onMenuClick, lowStockCount = 0 }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const pagina = PAGE_TITLES[location.pathname] || {
    title: 'Hogar Style',
    subtitle: 'Sistema de Control de Inventarios'
  };

  // Cierra el menú de usuario al hacer clic fuera o al cambiar de página.
  useEffect(() => {
    const manejarClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', manejarClick);
    return () => document.removeEventListener('mousedown', manejarClick);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button type="button" className="icon-btn topbar__menu" onClick={onMenuClick} aria-label="Abrir menú">
          <Menu size={21} />
        </button>
        <div>
          <h1 className="topbar__title">{pagina.title}</h1>
          <p className="topbar__subtitle">{pagina.subtitle}</p>
        </div>
      </div>

      <div className="topbar__right">
        <Link
          to="/alertas"
          className="topbar__notification"
          aria-label={`${lowStockCount} productos bajo stock mínimo`}
          title="Ver alertas de stock"
        >
          <Bell size={19} />
          {lowStockCount > 0 && <span className="topbar__notification-badge">{lowStockCount}</span>}
        </Link>

        <div className="topbar__user" ref={menuRef}>
          <button
            type="button"
            className="topbar__user-button"
            onClick={() => setMenuOpen((abierto) => !abierto)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <Avatar name={user?.nombre || 'Usuario'} size="sm" />
            <span className="topbar__user-text">
              <strong>{user?.nombre}</strong>
              <small>{ROLE_LABELS[user?.rol] || user?.rol}</small>
            </span>
            <ChevronDown size={16} className={menuOpen ? 'rotate-180' : ''} />
          </button>

          {menuOpen && (
            <div className="user-menu" role="menu">
              <div className="user-menu__header">
                <p>{user?.nombre}</p>
                <span>@{user?.usuario}</span>
              </div>
              <Link to="/configuracion" className="user-menu__item" role="menuitem">
                <Settings size={16} />
                Configuración
              </Link>
              <Link to="/configuracion" className="user-menu__item" role="menuitem">
                <UserRound size={16} />
                Mi perfil
              </Link>
              <button type="button" className="user-menu__item is-danger" onClick={logout} role="menuitem">
                <LogOut size={16} />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
