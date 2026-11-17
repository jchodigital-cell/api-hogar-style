/**
 * src/routes/ProtectedRoute.jsx
 *
 * Protege las rutas privadas. Si no hay sesión, redirige al login guardando
 * la ruta de origen para volver después de autenticarse.
 */

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
