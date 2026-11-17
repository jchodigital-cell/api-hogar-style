/**
 * src/pages/NotFoundPage.jsx
 *
 * Pantalla 404 para rutas inexistentes. Mantiene la identidad visual del
 * sistema y ofrece accesos directos a las secciones principales.
 */

import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutDashboard } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  const navigate = useNavigate();

  useDocumentTitle('Página no encontrada');

  return (
    <div className="page">
      <div className="error-page">
        <div className="error-card">
          <span className="error-card__code" aria-hidden="true">
            404
          </span>
          <span className="error-card__icon is-info" aria-hidden="true">
            <Compass size={32} />
          </span>

          <h1 className="error-card__title">Página no encontrada</h1>
          <p className="error-card__description">
            La dirección que intentaste abrir no existe o fue movida a otra sección del sistema.
          </p>
          <p className="error-card__hint">
            Verifica la URL o utiliza los accesos directos para continuar trabajando.
          </p>

          <div className="error-card__actions">
            <button
              type="button"
              className="btn btn--outline btn--md"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Volver atrás</span>
            </button>
            <Link to="/dashboard" className="btn btn--primary btn--md">
              <LayoutDashboard size={16} aria-hidden="true" />
              <span>Ir al dashboard</span>
            </Link>
          </div>

          <nav className="error-card__links" aria-label="Secciones principales">
            <Link to="/productos">Productos</Link>
            <Link to="/inventario">Inventario</Link>
            <Link to="/reportes">Reportes</Link>
          </nav>
        </div>
      </div>
    </div>
  );
}
