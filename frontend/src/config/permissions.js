/**
 * src/config/permissions.js
 *
 * Matriz de permisos del Front-End por rol. El backend valida el token y los
 * roles en los endpoints administrativos; esta matriz controla qué opciones
 * se muestran y a qué rutas puede acceder cada usuario en la interfaz.
 */

import { ROLES } from './constants';

export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard.view',
  PRODUCTS_VIEW: 'products.view',
  PRODUCTS_CREATE: 'products.create',
  PRODUCTS_EDIT: 'products.edit',
  PRODUCTS_DELETE: 'products.delete',
  CATEGORIES_VIEW: 'categories.view',
  CATEGORIES_MANAGE: 'categories.manage',
  INVENTORY_VIEW: 'inventory.view',
  INVENTORY_ENTRY: 'inventory.entry',
  INVENTORY_EXIT: 'inventory.exit',
  ALERTS_VIEW: 'alerts.view',
  ALERTS_CONFIGURE: 'alerts.configure',
  REPORTS_VIEW: 'reports.view',
  USERS_VIEW: 'users.view',
  USERS_MANAGE: 'users.manage',
  SETTINGS_VIEW: 'settings.view'
};

const PERMISOS_POR_ROL = {
  administrador: ['*'],
  bodeguero: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.PRODUCTS_CREATE,
    PERMISSIONS.PRODUCTS_EDIT,
    PERMISSIONS.CATEGORIES_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_ENTRY,
    PERMISSIONS.ALERTS_VIEW,
    PERMISSIONS.ALERTS_CONFIGURE,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.SETTINGS_VIEW
  ],
  vendedor: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.CATEGORIES_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_EXIT,
    PERMISSIONS.ALERTS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.SETTINGS_VIEW
  ]
};

/**
 * Determina si un rol posee un permiso determinado.
 *
 * @param {string} rol Rol del usuario autenticado.
 * @param {string} permiso Permiso solicitado.
 * @returns {boolean} true si tiene acceso.
 */
export function tienePermiso(rol, permiso) {
  const permisos = PERMISOS_POR_ROL[rol] || [];
  return permisos.includes('*') || permisos.includes(permiso);
}

/**
 * Permiso mínimo requerido para acceder a cada ruta protegida.
 */
export const ROUTE_PERMISSIONS = {
  '/dashboard': PERMISSIONS.DASHBOARD_VIEW,
  '/productos': PERMISSIONS.PRODUCTS_VIEW,
  '/categorias': PERMISSIONS.CATEGORIES_VIEW,
  '/inventario': PERMISSIONS.INVENTORY_VIEW,
  '/inventario/entradas': PERMISSIONS.INVENTORY_ENTRY,
  '/inventario/salidas': PERMISSIONS.INVENTORY_EXIT,
  '/alertas': PERMISSIONS.ALERTS_VIEW,
  '/reportes': PERMISSIONS.REPORTS_VIEW,
  '/usuarios': PERMISSIONS.USERS_VIEW,
  '/configuracion': PERMISSIONS.SETTINGS_VIEW
};

export { PERMISOS_POR_ROL };
