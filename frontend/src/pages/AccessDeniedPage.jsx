/**
 * src/pages/AccessDeniedPage.jsx
 *
 * Pantalla mostrada cuando el rol autenticado no posee el permiso requerido
 * para una ruta. Se renderiza dentro del layout principal, por lo que el
 * usuario conserva el menú y puede volver a una sección permitida.
 */

import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, ShieldX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ROLE_LABELS } from '../config/constants';

export default function AccessDeniedPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useDocumentTitle('Acceso restringido');

  return (
    <div className="page">
      <div className="error-page">
        <div className="error-card">
          <span className="error-card__code" aria-hidden="true">
            403
          </span>
          <span className="error-card__icon is-danger" aria-hidden="true">
            <ShieldX size={32} />
          </span>

          <h1 className="error-card__title">Acceso restringido</h1>
          <p className="error-card__description">
            Tu rol <strong>{ROLE_LABELS[user?.rol] || user?.rol || 'invitado'}</strong> no tiene
            permisos para consultar esta sección del sistema.
          </p>
          <p className="error-card__hint">
            Si necesitas acceder a este módulo, solicita al administrador que ajuste los permisos
            de tu cuenta.
          </p>

          <div className="error-card__actions">
            <button
              type="button"
              className="btn btn--outline btn--md"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Volver</span>
            </button>
            <button
              type="button"
              className="btn btn--primary btn--md"
              onClick={() => navigate('/dashboard')}
            >
              <LayoutDashboard size={16} aria-hidden="true" />
              <span>Ir al dashboard</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
