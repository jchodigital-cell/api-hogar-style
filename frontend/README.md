# 🖥️ Front-End React JS — Sistema de Control de Inventarios Hogar Style

Aplicación web desarrollada con **React JS 18**, **Vite**, **React Router 7** y **Axios** para consumir la API REST existente del Sistema de Control de Inventarios de la Miscelánea **Hogar Style**.

> **Evidencia SENA:** GA7-220501096-AA4-EV03 · Construcción del Front-End con React JS.
> **Alcance:** este directorio contiene únicamente el cliente web. El backend Node.js/Express/MySQL permanece en la raíz del repositorio y no fue reemplazado.

---

## 📋 Tabla de contenidos

1. [Objetivo](#-objetivo)
2. [Tecnologías](#-tecnologías)
3. [Requisitos previos](#-requisitos-previos)
4. [Instalación y ejecución](#-instalación-y-ejecución)
5. [Variables de entorno](#-variables-de-entorno)
6. [Credenciales de demostración](#-credenciales-de-demostración)
7. [Módulos y rutas](#-módulos-y-rutas)
8. [Matriz de roles y permisos](#-matriz-de-roles-y-permisos)
9. [Estructura del proyecto](#-estructura-del-proyecto)
10. [Integración con la API REST](#-integración-con-la-api-rest)
11. [Sistema de diseño](#-sistema-de-diseño)
12. [Accesibilidad y diseño responsivo](#-accesibilidad-y-diseño-responsivo)
13. [Validaciones y manejo de errores](#-validaciones-y-manejo-de-errores)
14. [Pruebas realizadas](#-pruebas-realizadas)
15. [Decisiones de diseño y alcance](#-decisiones-de-diseño-y-alcance)
16. [Solución de problemas](#-solución-de-problemas)
17. [Documentación y capturas](#-documentación-y-capturas)

---

## 🎯 Objetivo

Construir la interfaz de usuario del sistema de inventarios aplicando los conceptos de React JS exigidos por la evidencia:

- Componentes funcionales reutilizables y composición de UI.
- JSX, ES6+ y separación de responsabilidades.
- Hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useContext`, hooks personalizados).
- Enrutamiento con React Router (`BrowserRouter`, rutas anidadas, rutas protegidas, `Navigate`, `Link`, `useSearchParams`).
- Consumo de servicios REST con Axios, variables de entorno y manejo centralizado de errores.
- Formularios controlados con validaciones, estados de carga, confirmaciones y notificaciones.
- Diseño responsivo con CSS3 y una identidad visual corporativa consistente.

---

## 🧰 Tecnologías

| Tecnología | Versión | Uso |
|---|---:|---|
| React JS | 18.3 | Biblioteca de interfaz basada en componentes |
| React DOM | 18.3 | Renderizado en el navegador |
| Vite | 7.3 | Servidor de desarrollo y empaquetado |
| React Router DOM | 7.18 | Navegación SPA y rutas protegidas |
| Axios | 1.7 | Cliente HTTP con interceptores |
| Lucide React | 0.468 | Iconografía SVG |
| CSS3 | — | Sistema de diseño propio con variables CSS |
| JavaScript ES6+ | — | Módulos, funciones flecha, async/await, destructuring |

No se utilizan frameworks CSS ni bibliotecas de gráficos: los estilos y las visualizaciones (barras de progreso, distribución por categoría) se construyen con HTML5, CSS3 y componentes propios.

---

## ✅ Requisitos previos

- Node.js 18 o superior y npm.
- MySQL/MariaDB local (XAMPP, Laragon, Docker) o una base gestionada en la nube.
- API REST del proyecto ejecutándose en `http://localhost:3000` (o su URL pública).
- Git (recomendado).

Verifica la API antes de iniciar el frontend:

```bash
curl http://localhost:3000/health
```

Respuesta esperada:

```json
{ "error": false, "mensaje": "API y base de datos operativas." }
```

---

## 🚀 Instalación y ejecución

### 1. Iniciar el backend

Desde la raíz del repositorio:

```bash
npm install
copy .env.example .env
npm run dev
```

El backend queda disponible en `http://localhost:3000`.

### 2. Instalar dependencias del frontend

```bash
cd frontend
npm install
```

### 3. Configurar variables de entorno

```bash
copy .env.example .env
```

El valor recomendado para desarrollo es `VITE_API_URL=/api`, de modo que Vite aplique el proxy hacia el backend.

### 4. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abre la aplicación en **http://localhost:5173**.

### 5. Compilar para producción

```bash
npm run build
npm run preview
```

El resultado se genera en `frontend/dist/` (ignorado por Git).

### 6. Desplegar en Netlify

El repositorio incluye [`../netlify.toml`](../netlify.toml) con:

- `base = "frontend"`.
- Build `npm ci && npm run build`.
- Publicación en `dist`.
- Redirección SPA (`/* → /index.html`).
- Cabeceras de seguridad y caché de assets.

En Netlify:

1. Importa el repositorio.
2. Configura la variable de entorno:
   ```env
   VITE_API_URL=https://<backend>.onrender.com/api
   ```
3. Despliega.
4. Verifica login, recarga de rutas profundas y CORS.

> El despliegue público está pendiente de aprovisionamiento. Consulta [`../docs/DESPLIEGUE.md`](../docs/DESPLIEGUE.md) y [`../ENLACES_DESPLIEGUE.txt`](../ENLACES_DESPLIEGUE.txt).

### 7. Pruebas del sistema

Desde la raíz del repositorio:

```bash
npm test
```

Incluye pruebas unitarias y de integración. La compilación del frontend se valida con `npm run build`.

### Scripts disponibles

| Script | Descripción |
|---|---|
| `npm run dev` | Inicia Vite en el puerto 5173 con recarga en caliente |
| `npm run build` | Genera el paquete optimizado para producción |
| `npm run preview` | Sirve localmente el paquete compilado |

---

## 🔐 Variables de entorno

Archivo `frontend/.env` (no se versiona):

```env
VITE_API_URL=/api
VITE_APP_NAME=Sistema de Control de Inventarios - Hogar Style
VITE_REPO_URL=https://github.com/jchodigital-cell/api-hogar-style
```

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API. Con `/api` se usa el proxy de Vite; también admite `http://localhost:3000/api` o `https://<backend>.onrender.com/api`. |
| `VITE_APP_NAME` | Nombre visible de la aplicación. |
| `VITE_REPO_URL` | Enlace al repositorio (opcional). |

En producción (Netlify) la única variable imprescindible es:

```env
VITE_API_URL=https://<backend>.onrender.com/api
```

> ⚠️ **Nunca** se incluyen credenciales de MySQL, `JWT_SECRET` ni contraseñas en el frontend. Vite solo expone variables con prefijo `VITE_`, y el navegador únicamente recibe el token JWT de la sesión.

El proxy de desarrollo está definido en `vite.config.js`:

```js
server: {
  port: 5173,
  proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } }
}
```

---

## 👤 Credenciales de demostración

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | administrador |
| `vendedor1` | `vendedor123` | vendedor |

La pantalla de login muestra accesos rápidos de demostración que rellenan el formulario; el ingreso siempre se valida contra `POST /api/auth/login`.

> Estas cuentas provienen de `database/seed_demo.sql` y son **solo para desarrollo local**. En producción deben eliminarse o cambiarse, y el administrador se crea con `npm run db:admin`.

> Las contraseñas de demostración fueron regeneradas con bcrypt en la base de datos para que los hashes del esquema semilla sean válidos.

---

## 🧩 Módulos y rutas

| Módulo | Ruta | Descripción |
|---|---|---|
| Login | `/login` | Autenticación con JWT y accesos de demostración |
| Dashboard | `/dashboard` | Indicadores, distribución por categoría, alertas, movimientos y más vendidos |
| Productos | `/productos` | CRUD, búsqueda, filtros, orden, paginación y exportación CSV |
| Categorías | `/categorias` | Categorías derivadas de `productos.categoria`; renombrar y eliminar |
| Existencias | `/inventario` | Stock actual, búsqueda, filtros e historial de movimientos |
| Entradas | `/inventario/entradas` | Registro de entradas con confirmación y vista previa del stock |
| Salidas | `/inventario/salidas` | Registro de salidas con validación de stock disponible |
| Alertas | `/alertas` | Productos bajo mínimo, alertas activas y configuración de umbrales |
| Reportes | `/reportes` | Reporte de inventario y productos más vendidos; exportación e impresión |
| Usuarios | `/usuarios` | Administración de cuentas, roles y estado (solo administrador) |
| Configuración | `/configuracion` | Estado de API/MySQL, sesión, preferencias y datos de la evidencia |
| Acceso denegado | `/acceso-denegado` | Respuesta 403 para rutas sin permiso |
| No encontrada | `*` | Página 404 dentro del layout |

Todas las rutas privadas están envueltas por `ProtectedRoute` (sesión válida) y `PermissionRoute` (permiso del rol).

---

## 🛡️ Matriz de roles y permisos

| Capacidad | Administrador | Bodeguero | Vendedor |
|---|:---:|:---:|:---:|
| Dashboard, productos (lectura), categorías, inventario, alertas, reportes, configuración | ✅ | ✅ | ✅ |
| Crear y editar productos | ✅ | ✅ | ❌ |
| Desactivar productos | ✅ | ❌ | ❌ |
| Registrar entradas | ✅ | ✅ | ❌ |
| Registrar salidas | ✅ | ✅ | ✅ |
| Configurar y resolver alertas | ✅ | ✅ | ❌ |
| Administrar usuarios | ✅ | ❌ | ❌ |
| Renombrar y eliminar categorías | ✅ | ❌ | ❌ |

La matriz se define en `src/config/permissions.js`. El backend refuerza las operaciones sensibles con `middleware/roleMiddleware.js`; el frontend oculta opciones y bloquea rutas para ofrecer una experiencia coherente.

---

## 📁 Estructura del proyecto

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── public/
└── src/
    ├── main.jsx                     # Punto de entrada de React
    ├── App.jsx                      # Providers, router y mapa de rutas
    ├── components/
    │   ├── layout/                  # AppLayout, Sidebar, Topbar
    │   ├── ui/                      # Button, Card, Modal, Table, Badge, Toggle...
    │   ├── dashboard/               # CategoryChart, MovementList, TopSellers
    │   ├── products/                # ProductFormModal
    │   ├── inventory/               # MovementForm, MovementPage
    │   ├── alerts/                  # AlertConfigModal
    │   ├── categories/              # CategoryRenameModal
    │   └── users/                   # UserFormModal
    ├── pages/                       # Una página por módulo funcional
    ├── routes/                      # ProtectedRoute y PermissionRoute
    ├── services/                    # Un servicio por recurso de la API
    ├── hooks/                       # useApiData, useDebounce, useDocumentTitle
    ├── context/                     # Auth, Toast y Preferences
    ├── config/                      # api.js, constants.js, navigation.js, permissions.js
    ├── utils/                       # Formatters, validators, csv, jwt
    └── styles/                      # tokens, base, layout, components, pages
```

### Convenciones aplicadas

- **Componentes** en PascalCase y una responsabilidad por archivo.
- **Servicios** con funciones nombradas en español (`listarProductos`, `registrarEntrada`).
- **Hooks personalizados** para carga de datos, debounce y título del documento.
- **Comentarios JSDoc** en servicios, hooks, utilidades y componentes reutilizables.
- **Sin duplicación**: el formulario de movimientos se comparte entre entradas y salidas mediante la prop `tipo`.

---

## 🔌 Integración con la API REST

El cliente Axios (`src/config/api.js`) centraliza:

- `baseURL` desde `import.meta.env.VITE_API_URL`.
- Inyección del token `Authorization: Bearer <token>`.
- Normalización de mensajes de error del backend.
- Cierre automático de sesión ante respuestas `401`.

| Servicio frontend | Endpoint(s) |
|---|---|
| `authService` | `POST /api/auth/login` |
| `productService` | `GET/POST/PUT/DELETE /api/productos` |
| `categoryService` | `GET /api/categorias`, `PUT/DELETE /api/categorias/:nombre` |
| `inventoryService` | `GET /api/inventario/actual`, `GET /api/inventario/movimientos`, `POST /api/inventario/entrada`, `POST /api/inventario/salida` |
| `alertService` | `GET /api/alertas/activas`, `POST /api/alertas/configurar`, `PUT /api/alertas/:id/resolver` |
| `reportService` | `GET /api/reportes/inventario`, `GET /api/reportes/mas-vendidos?dias=30` |
| `userService` | `GET/POST/PUT/DELETE /api/usuarios` |
| `systemService` | `GET /api/health` |

Los datos mostrados provienen **siempre** de la API y de MySQL; no existen arreglos simulados ni datos quemados en los componentes.

---

## 🎨 Sistema de diseño

Paleta corporativa definida en `src/styles/tokens.css`:

| Token | Color | Uso |
|---|---|---|
| `--color-primary` | `#2C3E50` | Sidebar, títulos, barra superior |
| `--color-white` | `#FFFFFF` | Superficies y tarjetas |
| `--color-success` | `#27AE60` | Acciones afirmativas, stock disponible |
| `--color-danger` | `#E74C3C` | Errores, stock bajo, eliminación |
| `--color-muted` | `#7F8C8D` | Texto secundario y metadatos |

Incluye:

- Sidebar con navegación agrupada, contador de alertas y menú off-canvas en móvil.
- Topbar con breadcrumb, notificaciones y menú de usuario.
- Tarjetas de indicadores, tablas, badges, formularios, modales y diálogos de confirmación.
- Notificaciones tipo toast y estados vacíos, de carga y de error.
- Estilos de impresión para los reportes.

---

## ♿ Accesibilidad y diseño responsivo

- Enlace «Saltar al contenido principal».
- Etiquetas asociadas a todos los campos (`label` + `htmlFor`) y mensajes de error con `aria-invalid`.
- Diálogos con `role="dialog"`, cierre con `Escape`, foco inicial y bloqueo del scroll.
- Uso de `aria-label` en botones de icono, `aria-current` en la navegación y regiones `role="status"` para notificaciones.
- Navegación completa con teclado y foco visible.
- Puntos de quiebre: 1180 px (paneles), 1024 px (sidebar off-canvas), 900 px (2 columnas), 860 px (tablas convertidas en tarjetas), 720 px (1 columna) y 480 px.
- Reportes con hoja de estilos `@media print`.

---

## ✔️ Validaciones y manejo de errores

- Validaciones de campos obligatorios, longitudes, correo, precios positivos, stock entero y stock insuficiente.
- Confirmación previa para operaciones destructivas o que alteran inventario.
- Mensajes del backend traducidos y mostrados en formularios o toasts.
- Estados de carga con `Skeleton`/`Spinner` y reintento en errores de red.
- Token expirado: limpieza de sesión y redirección al login.
- Errores 403 y 404 con páginas propias dentro del layout.

---

## 🧪 Pruebas realizadas

| Prueba | Resultado |
|---|---|
| Instalación con `npm install` | ✅ |
| Compilación con `npm run build` | ✅ 1712 módulos, sin errores |
| Inicio con `npm run dev` en el puerto 5173 | ✅ |
| Login de administrador y vendedor | ✅ |
| Navegación por los 10 módulos y rutas 403/404 | ✅ |
| Creación, búsqueda, edición y desactivación de productos | ✅ |
| Renombrado y eliminación de categorías | ✅ (flujo probado con datos de la API) |
| Entrada de inventario con confirmación y actualización de stock | ✅ |
| Salida con validación de stock insuficiente | ✅ |
| Creación y resolución de alertas; configuración de umbral | ✅ |
| Reporte de inventario y de más vendidos; exportación CSV | ✅ |
| CRUD de usuarios (crear y desactivar) | ✅ |
| Restricción de rutas y acciones para vendedor | ✅ |
| Preferencias de interfaz (modo compacto, notificaciones) | ✅ |
| Consola del navegador sin errores | ✅ (solo avisos de futuras versiones de React Router) |
| Diseño responsivo en 1440, 790 y 390 px | ✅ |

---

## 📌 Decisiones de diseño y alcance

1. **Categorías derivadas:** el esquema original almacena la categoría como texto en `productos.categoria`; no existe una tabla `categorias`. Por tanto, el módulo de categorías agrupa valores distintos y permite renombrarlos o eliminarlos actualizando los productos, sin alterar el modelo.
2. **Proveedores no implementados:** no existe tabla, endpoint ni artefacto previo de proveedores en el proyecto. Para no inventar funcionalidad ni romper el esquema, el módulo se omite y se justifica en el informe técnico.
3. **Extensiones mínimas del backend:** se agregaron endpoints de categorías, usuarios, historial de movimientos, resolución de alertas y verificación de estado; además, la salida genera alertas automáticas y la entrada resuelve las alertas cuando el stock se normaliza. Estas extensiones son compatibles con los endpoints existentes.
4. **Sin credenciales de MySQL:** el frontend solo consume la API; la conexión a la base de datos permanece exclusivamente en el backend.

---

## 🛠️ Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| `502 Bad Gateway` en el navegador | Vite no está ejecutándose | Ejecutar `npm run dev` en `frontend/` |
| Error de red al iniciar sesión | Backend detenido o MySQL apagado | Iniciar `npm run dev` en la raíz y MySQL en XAMPP |
| `401` al navegar | Token expirado | Volver a iniciar sesión |
| `403` en una operación | Rol sin permiso | Usar una cuenta con el rol adecuado |
| Cambios sin reflejarse | Caché del navegador o proxy | Recargar con `Ctrl+F5` y verificar `/api/health` |
| Puerto ocupado | Otro proceso en 3000 o 5173 | Liberar el puerto o ajustar `vite.config.js` |

---

## 📚 Documentación y capturas

- **Informe técnico completo:** [`../docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md`](../docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md)
- **Capturas de pantalla:** [`../docs/capturas/`](../docs/capturas/)
- **Documentación de la API:** [`../README.md`](../README.md)

---

**Proyecto formativo SENA · Miscelánea Hogar Style · GA7-220501096-AA4-EV03**
