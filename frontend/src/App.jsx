/**
 * src/App.jsx
 *
 * Configuración central de la aplicación: proveedores de contexto, enrutador
 * y mapa de rutas protegidas. Cada ruta privada se envuelve en
 * `ProtectedRoute` (sesión) y `PermissionRoute` (rol) para aplicar la matriz
 * de permisos definida en `config/permissions.js`.
 */

import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PreferencesProvider } from './context/PreferencesContext';
import ProtectedRoute from './routes/ProtectedRoute';
import PermissionRoute from './routes/PermissionRoute';
import AppLayout from './components/layout/AppLayout';
import { ROUTE_PERMISSIONS } from './config/permissions';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import CategoriesPage from './pages/CategoriesPage';
import InventoryPage from './pages/InventoryPage';
import EntryPage from './pages/EntryPage';
import ExitPage from './pages/ExitPage';
import AlertsPage from './pages/AlertsPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';
import SettingsPage from './pages/SettingsPage';
import AccessDeniedPage from './pages/AccessDeniedPage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * Restaura el scroll al inicio cada vez que cambia la ruta, evitando que el
 * usuario quede a mitad de una página larga al navegar.
 */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <PreferencesProvider>
          <ToastProvider>
            <Routes>
              {/* Ruta pública */}
              <Route path="/login" element={<LoginPage />} />

              {/* Rutas privadas dentro del layout principal */}
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/dashboard" replace />} />

                <Route
                  path="/dashboard"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/dashboard']}>
                      <DashboardPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="/productos"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/productos']}>
                      <ProductsPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="/categorias"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/categorias']}>
                      <CategoriesPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="/inventario"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/inventario']}>
                      <InventoryPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="/inventario/entradas"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/inventario/entradas']}>
                      <EntryPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="/inventario/salidas"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/inventario/salidas']}>
                      <ExitPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="/alertas"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/alertas']}>
                      <AlertsPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="/reportes"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/reportes']}>
                      <ReportsPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="/usuarios"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/usuarios']}>
                      <UsersPage />
                    </PermissionRoute>
                  }
                />
                <Route
                  path="/configuracion"
                  element={
                    <PermissionRoute permission={ROUTE_PERMISSIONS['/configuracion']}>
                      <SettingsPage />
                    </PermissionRoute>
                  }
                />

                {/* Acceso denegado y rutas inexistentes dentro del layout */}
                <Route path="/acceso-denegado" element={<AccessDeniedPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </ToastProvider>
        </PreferencesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
