/**
 * src/routes/PermissionRoute.jsx
 *
 * Verifica que el rol del usuario tenga el permiso requerido para la ruta.
 * Si no lo tiene, muestra la pantalla de acceso denegado.
 */

import { useAuth } from '../context/AuthContext';
import AccessDeniedPage from '../pages/AccessDeniedPage';

export default function PermissionRoute({ permission, children }) {
  const { can } = useAuth();

  if (!can(permission)) {
    return <AccessDeniedPage />;
  }

  return children;
}
