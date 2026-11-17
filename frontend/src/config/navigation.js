/**
 * src/config/navigation.js
 *
 * Definición declarativa del menú lateral. Cada ítem declara la ruta, el
 * permiso requerido y la clave del icono que renderiza `Sidebar`.
 */

import { PERMISSIONS } from './permissions';

export const NAVIGATION_SECTIONS = [
  {
    id: 'principal',
    label: 'Principal',
    items: [
      {
        path: '/dashboard',
        label: 'Dashboard',
        icon: 'dashboard',
        permission: PERMISSIONS.DASHBOARD_VIEW,
        end: true
      }
    ]
  },
  {
    id: 'catalogo',
    label: 'Catálogo',
    items: [
      {
        path: '/productos',
        label: 'Productos',
        icon: 'products',
        permission: PERMISSIONS.PRODUCTS_VIEW
      },
      {
        path: '/categorias',
        label: 'Categorías',
        icon: 'categories',
        permission: PERMISSIONS.CATEGORIES_VIEW
      }
    ]
  },
  {
    id: 'inventario',
    label: 'Inventario',
    items: [
      {
        path: '/inventario',
        label: 'Existencias',
        icon: 'inventory',
        permission: PERMISSIONS.INVENTORY_VIEW,
        end: true
      },
      {
        path: '/inventario/entradas',
        label: 'Entradas',
        icon: 'entry',
        permission: PERMISSIONS.INVENTORY_ENTRY
      },
      {
        path: '/inventario/salidas',
        label: 'Salidas',
        icon: 'exit',
        permission: PERMISSIONS.INVENTORY_EXIT
      },
      {
        path: '/alertas',
        label: 'Alertas de stock',
        icon: 'alerts',
        permission: PERMISSIONS.ALERTS_VIEW,
        badge: 'alerts'
      }
    ]
  },
  {
    id: 'analisis',
    label: 'Análisis',
    items: [
      {
        path: '/reportes',
        label: 'Reportes',
        icon: 'reports',
        permission: PERMISSIONS.REPORTS_VIEW
      }
    ]
  },
  {
    id: 'administracion',
    label: 'Administración',
    items: [
      {
        path: '/usuarios',
        label: 'Usuarios',
        icon: 'users',
        permission: PERMISSIONS.USERS_VIEW
      },
      {
        path: '/configuracion',
        label: 'Configuración',
        icon: 'settings',
        permission: PERMISSIONS.SETTINGS_VIEW
      }
    ]
  }
];

/**
 * Títulos mostrados en la barra superior según la ruta activa.
 */
export const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Resumen general del inventario' },
  '/productos': { title: 'Gestión de productos', subtitle: 'Catálogo, precios y niveles de stock' },
  '/categorias': { title: 'Gestión de categorías', subtitle: 'Organización del catálogo por categoría' },
  '/inventario': { title: 'Existencias', subtitle: 'Inventario actual y trazabilidad de movimientos' },
  '/inventario/entradas': { title: 'Registrar entrada', subtitle: 'Ingreso de mercancía al inventario' },
  '/inventario/salidas': { title: 'Registrar salida', subtitle: 'Ventas y despachos de productos' },
  '/alertas': { title: 'Alertas de stock mínimo', subtitle: 'Productos que requieren reposición' },
  '/reportes': { title: 'Reportes de inventario', subtitle: 'Indicadores y análisis para la toma de decisiones' },
  '/usuarios': { title: 'Gestión de usuarios', subtitle: 'Cuentas, roles y estado de acceso' },
  '/configuracion': { title: 'Configuración', subtitle: 'Preferencias y estado del sistema' }
};
