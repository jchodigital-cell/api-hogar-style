/**
 * src/config/constants.js
 *
 * Constantes compartidas por la aplicación: claves de almacenamiento,
 * etiquetas de roles, motivos frecuentes y tamaños de página.
 */

export const TOKEN_STORAGE_KEY = 'hogar_style_token';
export const USER_STORAGE_KEY = 'hogar_style_user';
export const PREFERENCES_STORAGE_KEY = 'hogar_style_preferences';

export const APP_NAME = 'Hogar Style';
export const APP_SUBTITLE = 'Control de Inventarios';
export const APP_VERSION = '1.1.0';
export const SENA_EVIDENCE = 'GA7-220501096-AA4-EV03';

export const ROLES = {
  ADMINISTRADOR: 'administrador',
  VENDEDOR: 'vendedor',
  BODEGUERO: 'bodeguero'
};

export const ROLE_LABELS = {
  administrador: 'Administrador',
  vendedor: 'Vendedor',
  bodeguero: 'Bodeguero'
};

export const ROLE_DESCRIPTIONS = {
  administrador: 'Acceso total al sistema y a la administración de usuarios.',
  vendedor: 'Consulta de productos, registro de salidas y reportes.',
  bodeguero: 'Gestión de productos, entradas de inventario y alertas.'
};

export const USER_STATUS = {
  ACTIVO: 'activo',
  INACTIVO: 'inactivo'
};

export const MOVEMENT_TYPES = {
  ENTRADA: 'entrada',
  SALIDA: 'salida'
};

export const MOTIVOS_ENTRADA = [
  'Compra al proveedor',
  'Reposición de stock',
  'Devolución de cliente',
  'Ajuste de inventario',
  'Traslado entre bodegas'
];

export const MOTIVOS_SALIDA = [
  'Venta a cliente',
  'Venta al por mayor',
  'Producto averiado',
  'Devolución al proveedor',
  'Ajuste de inventario',
  'Consumo interno'
];

export const PRODUCT_PAGE_SIZE = 8;
export const USER_PAGE_SIZE = 8;
export const MOVEMENT_PAGE_SIZE = 10;

export const CURRENCY_FORMAT = {
  locale: 'es-CO',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
};

export const API_ENDPOINTS = {
  login: '/auth/login',
  register: '/auth/register',
  productos: '/productos',
  categorias: '/categorias',
  inventarioActual: '/inventario/actual',
  inventarioMovimientos: '/inventario/movimientos',
  inventarioEntrada: '/inventario/entrada',
  inventarioSalida: '/inventario/salida',
  alertasActivas: '/alertas/activas',
  alertasConfigurar: '/alertas/configurar',
  alertasBase: '/alertas',
  reporteInventario: '/reportes/inventario',
  reporteMasVendidos: '/reportes/mas-vendidos',
  usuarios: '/usuarios',
  health: '/health'
};
