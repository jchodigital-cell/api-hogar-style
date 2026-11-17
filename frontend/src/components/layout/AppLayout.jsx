/**
 * src/components/layout/AppLayout.jsx
 *
 * Estructura principal de la aplicación autenticada: menú lateral, barra
 * superior y área de contenido con <Outlet />. Consulta periódicamente el
 * inventario para mantener actualizado el indicador de alertas.
 */

import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useApiData } from '../../hooks/useApiData';
import { obtenerInventarioActual } from '../../services/inventoryService';
import { usePreferences } from '../../context/PreferencesContext';
import { APP_VERSION, SENA_EVIDENCE } from '../../config/constants';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { showStockNotifications } = usePreferences();

  // Se refresca al navegar para reflejar cambios recientes en el stock.
  const { data: inventario } = useApiData(
    () => obtenerInventarioActual(),
    [location.pathname],
    { enabled: showStockNotifications }
  );

  const lowStockCount = showStockNotifications
    ? inventario?.resumen?.productos_bajo_stock_minimo || 0
    : 0;

  // Cierra el panel móvil al cambiar de ruta.
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#contenido-principal">
        Saltar al contenido principal
      </a>

      <div className="app-shell">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          lowStockCount={lowStockCount}
        />

        {sidebarOpen && (
          <button
            type="button"
            className="sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú"
          />
        )}

        <div className="app-main">
          <Topbar onMenuClick={() => setSidebarOpen(true)} lowStockCount={lowStockCount} />
          <main className="app-content" id="contenido-principal">
            <Outlet />
          </main>
          <footer className="app-footer">
            <span>
              Sistema de Control de Inventarios · {SENA_EVIDENCE} · v{APP_VERSION}
            </span>
            <span>Desarrollado con React JS + API REST + MySQL</span>
          </footer>
        </div>
      </div>
    </>
  );
}
