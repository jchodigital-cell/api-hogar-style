# Informe Técnico — Front-End React JS
## Sistema de Control de Inventarios · Miscelánea Hogar Style

| Dato | Valor |
|---|---|
| **Programa de formación** | Análisis y Desarrollo de Software (ADSO) |
| **Evidencia** | GA7-220501096-AA4-EV03 — Construcción del Front-End con React JS |
| **Proyecto formativo** | Sistema de Control de Inventarios — Miscelánea Hogar Style |
| **Tecnologías principales** | React JS 18, Vite 7, React Router 7, Axios, Node.js, Express, MySQL |
| **Repositorio** | `Web_API_Hogar_Style` (Git, rama `main`) |
| **Fecha del informe** | 17 de noviembre de 2026 |
| **Aprendiz** | Juan Carlos Hernández Olivar |
| **Instructor** | Juan Camilo Pabón |

---

## Resumen ejecutivo

Se construyó el Front-End del Sistema de Control de Inventarios de la Miscelánea Hogar Style con **React JS 18**, **Vite**, **React Router 7** y **Axios**, consumiendo la API REST previamente desarrollada en Node.js, Express y MySQL. La aplicación implementa los módulos de autenticación, dashboard, productos, categorías, inventario (entradas y salidas), alertas de stock mínimo, reportes, usuarios y configuración.

El resultado es una **Single Page Application (SPA)** con rutas protegidas por sesión y por rol, componentes reutilizables, formularios validados, confirmaciones, notificaciones, estados de carga, manejo centralizado de errores, diseño responsivo y la identidad visual corporativa (`#2C3E50`, `#FFFFFF`, `#27AE60`, `#E74C3C`, `#7F8C8D`).

Se conservó y amplió el backend existente sin reemplazarlo, se documentaron los artefactos del ciclo de vida, se ejecutaron pruebas funcionales y de integración contra MySQL real y se versionó todo el trabajo con commits descriptivos. La compilación de producción finalizó correctamente con **1712 módulos**, **61,27 kB de CSS** y **382,52 kB de JavaScript**.

---

## 1. Introducción

La Miscelánea Hogar Style requiere controlar sus productos, existencias, entradas, salidas y alertas de reposición. El proyecto ya contaba con una API REST y una base de datos MySQL operativas; sin embargo, la interacción con el sistema se realizaba mediante herramientas técnicas como Postman, lo que limita su uso por parte del personal administrativo y de ventas.

La evidencia **GA7-220501096-AA4-EV03** exige construir la interfaz de usuario con React JS aplicando componentes, JSX, hooks, enrutamiento, consumo de servicios y estilos. Por ello se desarrolló un cliente web que traduce las capacidades de la API en una experiencia de usuario completa, segura y responsiva, sin duplicar la lógica de negocio ni las credenciales de la base de datos.

El presente informe documenta el análisis, diseño, construcción, integración, pruebas y control de versiones del Front-End, así como la relación con los artefactos del ciclo de vida del software y los criterios de evaluación de la evidencia.

---

## 2. Justificación

- **Usabilidad:** una interfaz gráfica permite que administradores, bodegueros y vendedores operen el inventario sin conocer la estructura de la API.
- **Oportunidad:** el dashboard y las alertas facilitan detectar productos con stock bajo y actuar antes de una ruptura de inventario.
- **Trazabilidad:** cada entrada y salida queda registrada con usuario, fecha, cantidad y motivo.
- **Seguridad:** el acceso se controla con JWT y una matriz de permisos por rol, tanto en la interfaz como en el backend.
- **Mantenibilidad:** la separación en componentes, páginas, servicios, hooks y estilos permite evolucionar el sistema sin afectar el backend.
- **Cumplimiento académico:** el desarrollo evidencia el uso de React JS, ES6+, JSX, hooks, React Router, consumo de API, CSS3, control de versiones y documentación técnica.

---

## 3. Objetivos

### 3.1 Objetivo general

Construir el Front-End del Sistema de Control de Inventarios de la Miscelánea Hogar Style con React JS, integrado a la API REST y a MySQL existentes, aplicando buenas prácticas de desarrollo, seguridad, accesibilidad, diseño responsivo y control de versiones.

### 3.2 Objetivos específicos

1. Analizar los endpoints, el modelo de datos y los roles disponibles en el backend.
2. Diseñar la arquitectura del cliente, el mapa de rutas y la matriz de permisos.
3. Implementar componentes reutilizables y un sistema de diseño con la identidad visual de Hogar Style.
4. Desarrollar los módulos de login, dashboard, productos, categorías, inventario, alertas, reportes, usuarios y configuración.
5. Integrar el cliente con la API mediante Axios, variables de entorno y manejo centralizado de errores.
6. Aplicar validaciones, confirmaciones, estados de carga y notificaciones en los flujos críticos.
7. Verificar la funcionalidad contra la base de datos real y documentar los resultados.
8. Versionar el código con Git, preservando el historial y los cambios existentes.

---

## 4. Alcance y limitaciones

### 4.1 Incluido en el alcance

- Cliente web SPA en React JS dentro de `frontend/`.
- Autenticación con JWT y cierre de sesión.
- Dashboard con indicadores y visualizaciones.
- CRUD de productos con búsqueda, filtros, orden, paginación y exportación CSV.
- Categorías derivadas del campo `productos.categoria`, con renombrado y eliminación.
- Consulta de existencias e historial de movimientos.
- Registro de entradas y salidas con validación de stock y confirmación.
- Alertas de stock mínimo: listado, configuración de umbral y resolución manual.
- Reportes de inventario y de productos más vendidos, con exportación CSV e impresión.
- Administración de usuarios y roles para el perfil administrador.
- Configuración: estado de API/MySQL, sesión y preferencias visuales.
- Diseño responsivo, accesibilidad básica y estilos de impresión.
- Documentación, capturas y control de versiones.

### 4.2 Fuera del alcance

- **Proveedores:** no existe tabla, endpoint ni artefacto previo de proveedores en el proyecto. Para no inventar funcionalidad ni alterar el esquema, el módulo no se implementó. Se registra como recomendación de evolución.
- **Reemplazo del backend:** la API, sus controladores y el esquema original se conservan; solo se añadieron extensiones compatibles y necesarias para la interfaz.
- **Credenciales de MySQL en el cliente:** el navegador nunca recibe datos de conexión ni secretos del backend.
- **Pagos, facturación electrónica y ventas formales:** el sistema registra salidas de inventario, no facturación.

---

## 5. Artefactos del ciclo de vida utilizados

La evidencia se apoya en artefactos verificables del ciclo de vida del software, no solo en código:

| Fase | Artefacto | Ubicación | Uso en el proyecto |
|---|---|---|---|
| Análisis | Mapa mental / definición del proyecto | Referenciado en `README.md` | Identificación de módulos: productos, inventario, alertas, reportes y usuarios |
| Análisis | Esquema de base de datos | `database/schema.sql` | Modelo de datos, claves, relaciones, roles y datos semilla |
| Análisis | Documentación de la API | `README.md` | Contratos de endpoints, métodos, payloads y respuestas |
| Análisis | Colección de pruebas de API | `postman/Hogar_Style_API.postman_collection.json` | Verificación de endpoints antes de integrar la interfaz |
| Diseño | Arquitectura cliente-servidor | Este informe, sección 7 | Separación de responsabilidades y flujo de peticiones |
| Diseño | Matriz de roles y permisos | `frontend/src/config/permissions.js` y `middleware/roleMiddleware.js` | Control de acceso coherente entre cliente y servidor |
| Diseño | Sistema de diseño | `frontend/src/styles/tokens.css` y demás hojas CSS | Identidad visual, componentes y responsividad |
| Construcción | Componentes y páginas React | `frontend/src/components`, `frontend/src/pages` | Implementación de la interfaz |
| Construcción | Servicios de integración | `frontend/src/services` | Consumo real de la API con Axios |
| Pruebas | Matriz de pruebas | Este informe, sección 15 | Ejecución y registro de resultados |
| Pruebas | Evidencias gráficas | `docs/capturas/` | Capturas de escritorio y móvil |
| Despliegue | Guía de ejecución | `README.md` y `frontend/README.md` | Instalación, variables de entorno y arranque |
| Gestión de configuración | Repositorio Git y `.gitignore` | Raíz del proyecto | Historial, commits descriptivos y exclusión de secretos |
| Cierre | Informe técnico | Este documento | Documentación integral de la evidencia |

---

## 6. Tecnologías y herramientas

### 6.1 Front-End

| Tecnología | Versión | Función |
|---|---:|---|
| React JS | 18.3.1 | Componentes, estado y composición de la interfaz |
| React DOM | 18.3.1 | Renderizado en el navegador |
| Vite | 5.4.x | Servidor de desarrollo, proxy y empaquetado |
| React Router DOM | 7.18.7 | Rutas SPA, rutas anidadas y protección |
| Axios | 1.7.x | Cliente HTTP e interceptores |
| Lucide React | 0.468.0 | Iconografía SVG |
| CSS3 | — | Variables, Grid, Flexbox, media queries e impresión |
| JavaScript ES6+ | — | Módulos, async/await, destructuring, spread, arrow functions |

### 6.2 Backend y base de datos

| Tecnología | Versión | Función |
|---|---:|---|
| Node.js | 18+ (entorno de prueba: 24.18.1) | Ejecución del servidor |
| Express.js | 4.18.x | API REST y middlewares |
| MySQL | XAMPP / MariaDB | Persistencia de datos |
| mysql2 | 3.6.x | Pool de conexiones y consultas |
| JSON Web Token | 9.0.x | Autenticación sin estado |
| bcryptjs | 2.4.x | Hash de contraseñas |
| Joi | 17.9.x | Validación en el backend |
| CORS | 2.8.x | Comunicación entre cliente y API |

### 6.3 Herramientas

- **Git** para control de versiones.
- **Postman** para pruebas de la API.
- **phpMyAdmin / consola MySQL** para verificación de datos.
- **Chrome / Edge** para pruebas de interfaz y capturas.
- **Playwright Core** (herramienta temporal de pruebas) para capturas automatizadas y validación de descargas.
- **Visual Studio Code** como editor.

---

## 7. Arquitectura del sistema

### 7.1 Arquitectura general

```mermaid
flowchart LR
    U[Usuario<br/>Administrador / Bodeguero / Vendedor]
    R[Navegador<br/>React SPA]
    V[Vite Dev Server<br/>:5173 + proxy /api]
    A[API REST<br/>Express :3000]
    M[(MySQL<br/>db_hogar_style)]

    U --> R
    R -->|HTTP / JSON| V
    V -->|/api| A
    A -->|mysql2| M
    A -->|JWT + roles| A
```

La aplicación sigue el patrón **cliente-servidor**:

- El **cliente** renderiza la interfaz, gestiona el estado de sesión y presenta los datos.
- El **servidor** valida el token, aplica reglas de negocio y autorización, y accede a MySQL.
- La **base de datos** conserva usuarios, productos, movimientos y alertas.

### 7.2 Arquitectura interna del Front-End

```text
main.jsx
└── App.jsx
    ├── BrowserRouter
    ├── AuthProvider            → sesión, token y permisos
    ├── PreferencesProvider     → tema compacto y notificaciones
    ├── ToastProvider           → notificaciones globales
    └── Routes
        ├── /login              → LoginPage (pública)
        └── ProtectedRoute
            └── AppLayout
                ├── Sidebar / Topbar
                └── PermissionRoute
                    ├── DashboardPage
                    ├── ProductsPage
                    ├── CategoriesPage
                    ├── InventoryPage
                    ├── EntryPage / ExitPage
                    ├── AlertsPage
                    ├── ReportsPage
                    ├── UsersPage
                    ├── SettingsPage
                    ├── AccessDeniedPage (403)
                    └── NotFoundPage (404)
```

Capas del cliente:

1. **Presentación:** páginas y componentes.
2. **Estado y contexto:** `AuthContext`, `PreferencesContext`, `ToastContext`.
3. **Lógica reutilizable:** hooks `useApiData`, `useDebounce`, `useDocumentTitle`.
4. **Acceso a datos:** servicios por recurso (`productService`, `inventoryService`, etc.).
5. **Infraestructura:** `config/api.js` (Axios), `config/permissions.js`, utilidades y estilos.

### 7.3 Flujo de una petición autenticada

1. El usuario inicia sesión en `/login`.
2. `authService` envía `POST /api/auth/login`.
3. El backend valida con bcrypt y devuelve un JWT.
4. `AuthContext` guarda el token y el usuario en `localStorage`.
5. Axios agrega `Authorization: Bearer <token>` en cada petición.
6. El backend valida el token y, si la operación es sensible, el rol.
7. La respuesta se transforma en datos de UI o en un mensaje de error comprensible.
8. Ante un `401`, el interceptor limpia la sesión y redirige al login.

### 7.4 Backend y autorización

El servidor conserva la estructura original (`routes` → `controllers` → `config/db`) y añade:

- `middleware/roleMiddleware.js`: autorización por roles.
- `controllers/categoryController.js`: categorías derivadas.
- `controllers/userController.js`: administración de usuarios.
- `controllers/movementController.js`: historial de movimientos.
- `controllers/alertController.js`: resolución manual de alertas.
- Rutas `/api/categorias`, `/api/usuarios`, `/api/inventario/movimientos`, `/api/alertas/:id/resolver` y `/api/health`.

---

## 8. Modelo de datos

La base de datos `db_hogar_style` está compuesta por cuatro tablas:

| Tabla | Propósito | Campos principales |
|---|---|---|
| `usuarios` | Cuentas y roles | `id`, `nombre`, `email`, `usuario`, `password` (bcrypt), `rol`, `estado` |
| `productos` | Catálogo | `id`, `codigo`, `nombre`, `descripcion`, `categoria`, `precio_unitario`, `stock_actual`, `stock_minimo`, `estado` |
| `movimientos_inventario` | Kardex de entradas y salidas | `id`, `producto_id`, `tipo`, `cantidad`, `motivo`, `fecha`, `usuario_id` |
| `alertas_inventario` | Alertas de stock mínimo | `id`, `producto_id`, `tipo`, `mensaje`, `estado`, `fecha_creacion`, `fecha_resolucion` |

Relaciones:

- `movimientos_inventario.producto_id` → `productos.id` (`ON DELETE CASCADE`).
- `movimientos_inventario.usuario_id` → `usuarios.id` (`ON DELETE SET NULL`).
- `alertas_inventario.producto_id` → `productos.id` (`ON DELETE CASCADE`).

Decisiones relevantes:

- **Categorías:** no existe una tabla independiente; se derivan con `SELECT DISTINCT categoria` y se actualizan en lote sobre `productos`. Esto respeta el esquema original.
- **Proveedores:** no existen en el modelo ni en los artefactos; no se simulan.
- **Eliminación lógica:** los productos se marcan como `inactivo` para conservar el historial de movimientos.
- **Alertas:** se generan automáticamente al registrar una salida que deja el stock en o por debajo del mínimo y se resuelven cuando una entrada normaliza el stock.

---

## 9. Módulos y funcionalidades

| Módulo | Ruta | Funcionalidades | Roles |
|---|---|---|---|
| Login | `/login` | Credenciales, validación, JWT, accesos de demostración | Público |
| Dashboard | `/dashboard` | Indicadores, distribución por categoría, alertas, movimientos recientes, más vendidos | Todos |
| Productos | `/productos` | Listar, crear, editar, desactivar, buscar, filtrar, ordenar, paginar y exportar CSV | Admin (todo), bodeguero (crear/editar), vendedor (lectura) |
| Categorías | `/categorias` | Indicadores, búsqueda, renombrar y eliminar categorías | Admin (gestión), demás (lectura) |
| Existencias | `/inventario` | Stock actual, filtros, valorización e historial | Todos |
| Entradas | `/inventario/entradas` | Registrar entrada con confirmación y vista previa del stock | Admin y bodeguero |
| Salidas | `/inventario/salidas` | Registrar salida con validación de stock | Todos |
| Alertas | `/alertas` | Productos bajo mínimo, alertas activas, configurar umbral y resolver | Admin y bodeguero (gestión), vendedor (lectura) |
| Reportes | `/reportes` | Reporte de inventario, más vendidos por periodo, CSV e impresión | Todos |
| Usuarios | `/usuarios` | Crear, editar, activar/desactivar y filtrar cuentas | Solo administrador |
| Configuración | `/configuracion` | Estado API/MySQL, sesión, preferencias y datos de la evidencia | Todos |
| 403 / 404 | `/acceso-denegado`, `*` | Páginas de error dentro del layout | Autenticados |

### 9.1 Dashboard

Presenta cuatro indicadores (productos activos, valor del inventario, productos bajo mínimo y alertas activas), accesos rápidos, distribución del inventario por categoría con barras proporcionales, listado de productos bajo stock mínimo, movimientos recientes y ranking de productos más vendidos. Todos los valores se calculan a partir de datos reales de la API.

### 9.2 Productos

Incluye tabla responsiva, búsqueda con debounce, filtros por categoría y estado de stock, ordenamiento, paginación y exportación CSV. El formulario valida código, nombre, categoría, precio, stock y stock mínimo. La desactivación solicita confirmación y conserva el historial.

### 9.3 Categorías

Agrupa los productos activos por el campo `categoria`, muestra cantidad de productos, existencias y valor, permite filtrar y ofrece acciones de renombrado y eliminación con confirmación. Al eliminar, los productos quedan como «Sin categoría».

### 9.4 Inventario, entradas y salidas

La consulta de existencias muestra stock actual, mínimo, precio y valor, con filtros por categoría y estado. El formulario de movimientos es un componente compartido (`MovementForm`) que cambia su comportamiento según la prop `tipo`:

- Selección de producto con stock actual.
- Vista previa del producto y del nuevo stock.
- Validación de cantidad entera positiva y motivo obligatorio.
- Validación de stock insuficiente en salidas.
- Confirmación antes de registrar.
- Actualización automática del listado y notificación de éxito.

### 9.5 Alertas

Muestra los productos bajo mínimo, las alertas activas y su antigüedad. Permite configurar el stock mínimo de un producto y resolver manualmente una alerta. El sistema genera alertas al registrar salidas y las resuelve al normalizar el stock con una entrada.

### 9.6 Reportes

Dos pestañas: reporte de inventario (valorización, estado y detalle por producto) y productos más vendidos (7, 30, 90 o 365 días). Incluye filtros por categoría y estado, exportación CSV compatible con Excel en español y hoja de estilos para impresión.

### 9.7 Usuarios y configuración

La administración de usuarios permite crear cuentas con rol, editar datos y desactivar el acceso. La configuración muestra la versión, la evidencia, las tecnologías, la URL de la API, el estado de salud (`/api/health`), los datos de la sesión y preferencias como el modo compacto y las notificaciones de stock.

---

## 10. Componentes y reutilización

### 10.1 Componentes de interfaz

| Componente | Responsabilidad |
|---|---|
| `Button`, `Badge`, `Card`, `PageHeader` | Elementos base consistentes |
| `Input`, `Select`, `Textarea`, `FormField` | Campos accesibles con etiqueta, ayuda y error |
| `Modal`, `ConfirmDialog` | Diálogos con foco, teclado y bloqueo de scroll |
| `Tabs`, `Pagination`, `SearchInput` | Navegación y filtrado |
| `Skeleton`, `Spinner`, `EmptyState`, `ErrorState` | Estados de carga, vacío y error |
| `ProgressBar`, `StatCard`, `Avatar` | Visualización de indicadores |
| `Toggle` | Preferencias de configuración |

### 10.2 Componentes de dominio

- `ProductFormModal`: alta y edición de productos.
- `MovementForm` y `MovementPage`: entradas y salidas.
- `AlertConfigModal`: umbral de stock mínimo.
- `CategoryRenameModal`: renombrado de categorías.
- `UserFormModal`: creación y edición de usuarios.
- `CategoryChart`, `MovementList`, `TopSellers`: visualizaciones del dashboard.

### 10.3 Hooks, contextos y utilidades

| Recurso | Función |
|---|---|
| `useApiData` | Carga de datos, estado `loading`, error y recarga |
| `useDebounce` | Retraso de búsquedas para evitar peticiones excesivas |
| `useDocumentTitle` | Título dinámico por página |
| `AuthContext` | Sesión, login, logout y evaluación de permisos |
| `ToastContext` | Notificaciones de éxito, error e información |
| `PreferencesContext` | Modo compacto y notificaciones persistidas |
| `formatters.js` | Moneda, números, fechas y estado de stock |
| `validators.js` | Validaciones de formularios |
| `csv.js` | Exportación con BOM y delimitador `;` |
| `jwt.js` | Lectura y verificación de expiración del token |

La lógica común se concentra en estos recursos para evitar duplicación. Por ejemplo, entradas y salidas comparten el mismo formulario y la misma estructura de página; los servicios encapsulan las URLs y los payloads.

---

## 11. Integración con la API REST

### 11.1 Configuración de Axios

```js
// frontend/src/config/api.js (resumen)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

Se centralizan:

- La URL base por variable de entorno.
- La inyección del token.
- La extracción de mensajes de error del backend.
- El cierre de sesión ante `401`.

### 11.2 Proxy de desarrollo

```js
// frontend/vite.config.js
server: {
  port: 5173,
  proxy: {
    '/api': { target: 'http://localhost:3000', changeOrigin: true }
  }
}
```

Con `VITE_API_URL=/api`, el navegador solicita `/api/...` al servidor de Vite y este reenvía al backend, evitando problemas de CORS en desarrollo. En producción puede configurarse la URL absoluta de la API.

### 11.3 Endpoints consumidos

| Recurso | Método y ruta | Servicio |
|---|---|---|
| Login | `POST /api/auth/login` | `authService` |
| Productos | `GET/POST/PUT/DELETE /api/productos` | `productService` |
| Categorías | `GET /api/categorias`, `PUT/DELETE /api/categorias/:nombre` | `categoryService` |
| Inventario | `GET /api/inventario/actual` | `inventoryService` |
| Movimientos | `GET /api/inventario/movimientos` | `inventoryService` |
| Entrada | `POST /api/inventario/entrada` | `inventoryService` |
| Salida | `POST /api/inventario/salida` | `inventoryService` |
| Alertas | `GET /api/alertas/activas`, `POST /api/alertas/configurar` | `alertService` |
| Resolver alerta | `PUT /api/alertas/:id/resolver` | `alertService` |
| Reportes | `GET /api/reportes/inventario`, `GET /api/reportes/mas-vendidos?dias=30` | `reportService` |
| Usuarios | `GET/POST/PUT/DELETE /api/usuarios` | `userService` |
| Salud | `GET /api/health` | `systemService` |

No se utilizan arreglos simulados ni datos quemados: los listados, indicadores y reportes provienen de MySQL a través de la API.

---

## 12. Seguridad y control de acceso

- **Autenticación:** JWT firmado por el backend con expiración de 24 horas.
- **Contraseñas:** almacenadas con bcrypt; nunca se muestran ni se envían al cliente.
- **Token:** se conserva en `localStorage` y se adjunta como `Bearer` en cada petición. Para un entorno de mayor criticidad se recomienda migrar a cookies `HttpOnly` y añadir refresh tokens.
- **Rutas protegidas:** `ProtectedRoute` exige sesión; `PermissionRoute` valida el permiso de la ruta.
- **Autorización backend:** `autorizarRoles` protege usuarios, categorías, productos, entradas, salidas y configuración de alertas.
- **Cierre de sesión:** elimina token y usuario; ante `401` se redirige al login.
- **Secretos:** `JWT_SECRET` y credenciales de MySQL permanecen en el `.env` del backend; el Front-End solo usa variables `VITE_` no sensibles.
- **Validación doble:** el cliente valida para la experiencia de usuario y el backend valida nuevamente para proteger la integridad de los datos.

### Matriz de permisos aplicada

| Capacidad | Administrador | Bodeguero | Vendedor |
|---|:---:|:---:|:---:|
| Consultar dashboard, productos, categorías, inventario, alertas, reportes y configuración | ✅ | ✅ | ✅ |
| Crear y editar productos | ✅ | ✅ | ❌ |
| Desactivar productos | ✅ | ❌ | ❌ |
| Registrar entradas | ✅ | ✅ | ❌ |
| Registrar salidas | ✅ | ✅ | ✅ |
| Configurar y resolver alertas | ✅ | ✅ | ❌ |
| Administrar usuarios y categorías | ✅ | ❌ | ❌ |

Prueba de refuerzo del backend: con el rol vendedor, `POST /api/inventario/entrada` y `POST /api/productos` respondieron **403** con el mensaje de roles permitidos; `POST /api/inventario/salida` fue admitido y validó el stock con **409**.

---

## 13. Estándares y buenas prácticas

### 13.1 Código

- JavaScript **ES6+** con módulos, `const`/`let`, funciones flecha, `async/await`, destructuring y spread.
- **JSX** con componentes funcionales y una responsabilidad por archivo.
- **Hooks** estándar y hooks personalizados para lógica compartida.
- Nombres descriptivos en español para dominio y en inglés para infraestructura (`useApiData`, `formatCurrency`).
- **JSDoc** en servicios, hooks, utilidades y componentes reutilizables.
- Comentarios explicativos en los puntos de decisión, no en código obvio.
- Separación estricta de componentes, páginas, servicios, configuración, utilidades y estilos.
- Sin credenciales, rutas absolutas ni datos de prueba incrustados en los componentes.

### 13.2 CSS y accesibilidad

- Variables CSS para colores, tipografía, espaciado, radios y sombras.
- Metodología de clases tipo BEM (`stat-card__value`, `page-header__actions`) para evitar colisiones.
- Grid y Flexbox para layouts; media queries en 1180, 1024, 900, 860, 720 y 480 px.
- Tablas convertidas en tarjetas en pantallas pequeñas.
- Enlace «Saltar al contenido», foco visible, `aria-label`, `aria-current`, `aria-invalid` y regiones `role="status"`.
- Diálogos con `Escape`, foco inicial y restauración del scroll.
- Estilos de impresión que ocultan navegación y acciones y usan fondo blanco.

### 13.3 Gestión de configuración

- `.gitignore` excluye `node_modules/`, `frontend/dist/`, `.env`, `.env.*` y archivos de sistema, manteniendo `.env.example`.
- Commits descriptivos con prefijo `feat`, `fix`, `docs` o `chore`.
- El cambio pendiente que existía en `controllers/alertsReportsController.js` se preservó y se integró junto con la corrección del reporte.
- No se versionan capturas temporales ni artefactos de compilación.

### 13.4 Referencias de calidad

- **ISO/IEC 25010:** usabilidad, seguridad, mantenibilidad y portabilidad.
- **WCAG 2.1 (principios):** percepcional, operable, comprensible y robusto.
- **Convención de commits:** texto imperativo y alcance entre paréntesis.
- **Lineamientos SENA:** evidencias verificables, documentación y trazabilidad.

---

## 14. Control de versiones

### 14.1 Estado del repositorio

- Rama principal: `main`.
- Repositorio existente con historial preservado.
- Los cambios pendientes del usuario se conservaron.
- `.env` y `node_modules` no se versionan.
- `frontend/dist/` se agregó al `.gitignore`.

### 14.2 Commits de la evidencia

| Hash corto | Mensaje | Contenido |
|---|---|---|
| `fb30493` | `feat(api): ampliar endpoints de categorias, usuarios, movimientos y alertas` | Controladores y rutas nuevas, autorización por roles, `/api/health`, alertas automáticas, corrección del reporte y hashes de demostración |
| `b4ebe6f` | `feat(frontend): implementar aplicacion React JS del sistema de inventarios` | Cliente React completo, componentes, páginas, servicios, estilos, rutas protegidas y README del frontend |
| Commit de documentación | `docs: agregar informe tecnico y capturas de pantalla` | Este informe, capturas, README raíz y `.gitignore` actualizados |

Comandos representativos:

```bash
git status
git diff --stat
git add server.js routes controllers middleware database/schema.sql
git commit -m "feat(api): ampliar endpoints de categorias, usuarios, movimientos y alertas"
git add frontend
git commit -m "feat(frontend): implementar aplicacion React JS del sistema de inventarios"
git add docs README.md .gitignore
git commit -m "docs: agregar informe tecnico y capturas de pantalla"
```

### 14.3 Exclusiones de Git

```gitignore
node_modules/
frontend/dist/
.env
.env.*
!.env.example
```

---

## 15. Pruebas y resultados

### 15.1 Entorno de prueba

| Elemento | Valor |
|---|---|
| Sistema operativo | Windows |
| Navegador | Google Chrome (headless y ventana de revisión) |
| Resoluciones | 1440×900, 790×900 y 390×844 |
| Backend | `http://localhost:3000` |
| Frontend | `http://localhost:5173` |
| Base de datos | MySQL de XAMPP, `db_hogar_style` |
| Node.js | 24.18.1 |
| Build | Vite 7.3.8 |

### 15.2 Matriz de pruebas

| ID | Caso de prueba | Resultado esperado | Resultado | Evidencia |
|---|---|---|---|---|
| P-01 | `npm install` en `frontend/` | Dependencias instaladas sin errores | ✅ | Consola |
| P-02 | `npm run build` | Compilación exitosa | ✅ 1712 módulos; CSS 61,27 kB; JS 382,52 kB | Consola |
| P-03 | `npm run dev` | Servidor en 5173 | ✅ | Consola / navegador |
| P-04 | `GET /api/health` | API y MySQL operativos | ✅ | Configuración |
| A-01 | Login administrador | Acceso al dashboard | ✅ | `01-login.png`, `02-dashboard.png` |
| A-02 | Login vendedor | Acceso con menú restringido | ✅ | `16-acceso-denegado.png` |
| A-03 | Ruta privada sin sesión | Redirección a `/login` | ✅ | Navegador |
| A-04 | Vendedor en `/usuarios` y `/inventario/entradas` | Página 403 | ✅ | `16-acceso-denegado.png` |
| A-05 | Ruta inexistente | Página 404 | ✅ | `15-pagina-404.png` |
| PR-01 | Listar productos | 8 productos activos, 4 categorías, total $458,40 | ✅ | `03-productos.png` |
| PR-02 | Formulario vacío | Mensajes de validación | ✅ | Navegador |
| PR-03 | Crear producto | Toast y actualización del listado | ✅ | Navegador |
| PR-04 | Buscar por código | Filtrado correcto | ✅ | Navegador |
| PR-05 | Desactivar producto | Confirmación, toast y descenso a 8 productos | ✅ | Navegador |
| PR-06 | Renombrar y eliminar categoría | Actualización en productos y confirmación | ✅ | Navegador |
| IN-01 | Entrada sin datos | Validaciones de producto, cantidad y motivo | ✅ | Navegador |
| IN-02 | Entrada de 3 unidades a Shampoo | Stock 2 → 5 y toast | ✅ | `07-entrada-inventario.png` |
| IN-03 | Salida de 10 con stock 5 | Error «Stock insuficiente. Disponible: 5» | ✅ | Navegador |
| IN-04 | Salida de 3 unidades | Stock 5 → 2 y alerta automática | ✅ | `08-salida-inventario.png` |
| IN-05 | Historial de movimientos | Movimientos recientes visibles | ✅ | `06-inventario.png` |
| AL-01 | Alertas activas | Alerta de Shampoo visible | ✅ | `09-alertas.png`, `10-alertas-activas.png` |
| AL-02 | Resolver alertas | Alertas activas 2 → 0 | ✅ | Navegador |
| AL-03 | Configurar umbral | Producto y mínimo guardados; alerta generada | ✅ | Navegador |
| RE-01 | Reporte de inventario | Total $458,40 y detalle de 8 productos | ✅ | `11-reporte-inventario.png` |
| RE-02 | Más vendidos (30 días) | 18 unidades y ranking | ✅ | `12-reporte-mas-vendidos.png` |
| RE-03 | Exportar CSV | Archivo `reporte-inventario-2026-11-17.csv` con BOM y encabezados | ✅ | Descarga verificada |
| RE-04 | Estilos de impresión | Sidebar, topbar y acciones ocultos; fondo blanco | ✅ | `emulateMedia('print')` |
| US-01 | Crear usuario | Usuario «Usuario Prueba QA» con rol vendedor | ✅ | `13-usuarios.png` |
| US-02 | Desactivar usuario | Estado inactivo y toast | ✅ | `13-usuarios.png` |
| SE-01 | Probar conexión | API y MySQL operativos | ✅ | `14-configuracion.png` |
| SE-02 | Preferencias | Modo compacto y restauración | ✅ | Navegador |
| RB-01 | Menú de vendedor | Sin Usuarios ni Entradas | ✅ | Navegador |
| RB-02 | API con rol vendedor | 403 en entrada/producto; salida admitida | ✅ | Consola HTTP |
| RS-01 | Escritorio 1440 px | Sidebar, topbar y tablas completas | ✅ | `02-dashboard.png` |
| RS-02 | Tablet 790 px | Sidebar off-canvas y tarjetas de tabla | ✅ | Navegador |
| RS-03 | Móvil 390 px | Una columna y menú colapsado | ✅ | `18-dashboard-movil.png`, `19-productos-movil.png` |
| CN-01 | Consola del navegador | Sin errores | ✅ Solo avisos de futuras versiones de React Router | Navegador |

### 15.3 Hallazgos y correcciones

| Hallazgo | Causa | Corrección |
|---|---|---|
| Error de compilación por `Skeleton` | Importación nombrada de un componente con exportación por defecto | Se corrigió la importación en `DashboardPage.jsx` |
| Total del reporte como texto concatenado | Operación con cadenas de MySQL | Se aplicó `Number(...)` en `alertsReportsController.js` |
| Login fallido con credenciales demo | Hashes del esquema semilla no correspondían a las contraseñas | Se regeneraron los hashes en MySQL y se actualizó `database/schema.sql` |
| `502 Bad Gateway` durante las pruebas | El proceso de Vite se detuvo | Se reinició `npm run dev` |
| Endpoints de rol sin efecto inmediato | El backend se ejecutaba con `node server.js` y no recargó cambios | Se reinició el servidor y se repitieron las pruebas |
| Alertas obsoletas de Detergente | Datos previos de pruebas | Se resolvieron desde la interfaz y se verificó el estado |
| Tarjetas de indicadores desalineadas en tablet | `auto-fit` generaba filas huérfanas | Se añadieron breakpoints de 2 columnas a 900 px y 1 columna a 720 px |
| Datos temporales de prueba | Creación de producto, usuario y movimientos QA | Se eliminó el producto/categoría temporal del flujo de categorías; el producto QA y el usuario QA permanecen inactivos como evidencia de las pruebas de desactivación. Se resolvieron las alertas obsoletas y se conservó una alerta activa coherente con el stock de Shampoo |

### 15.4 Evidencias

![Pantalla de inicio de sesión](capturas/01-login.png)
*Figura 1. Login con identidad visual, validaciones y credenciales de demostración.*

![Dashboard](capturas/02-dashboard.png)
*Figura 2. Dashboard con indicadores reales, distribución por categoría y alertas.*

![Gestión de productos](capturas/03-productos.png)
*Figura 3. CRUD de productos con filtros, paginación y exportación.*

![Inventario](capturas/06-inventario.png)
*Figura 4. Consulta de existencias y trazabilidad de movimientos.*

![Alertas de stock](capturas/09-alertas.png)
*Figura 5. Centro de alertas de stock mínimo.*

![Reporte de inventario](capturas/11-reporte-inventario.png)
*Figura 6. Reporte de inventario con valorización.*

![Vista móvil](capturas/18-dashboard-movil.png)
*Figura 7. Diseño responsivo en un viewport de 390 px.*

> La lista completa de capturas se encuentra en el Anexo B.

---

## 16. Instrucciones de ejecución

### 16.1 Requisitos

- Node.js 18 o superior y npm.
- XAMPP con MySQL iniciado.
- Base de datos `db_hogar_style` importada desde `database/schema.sql`.
- Puertos libres: 3000 (API) y 5173 (Vite).

### 16.2 Backend

```bash
# Desde la raíz del repositorio
npm install
copy .env.example .env
npm run dev
```

Contenido esperado de `.env` (backend):

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=db_hogar_style
JWT_SECRET=<secreto-aleatorio-de-32-o-mas-caracteres>
JWT_EXPIRES_IN=24h
```

Verificación:

```bash
curl http://localhost:3000/api/health
```

### 16.3 Front-End

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Abrir **http://localhost:5173**.

### 16.4 Credenciales

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | administrador |
| `vendedor1` | `vendedor123` | vendedor |

### 16.5 Producción

```bash
cd frontend
npm run build
npm run preview
```

El paquete se genera en `frontend/dist/`. Para desplegarlo, sirva esa carpeta con un servidor estático y configure `VITE_API_URL` con la URL pública de la API, o mantenga un proxy `/api` hacia el backend.

### 16.6 Solución de problemas

| Síntoma | Solución |
|---|---|
| `502 Bad Gateway` | Verificar que Vite esté ejecutándose en 5173 |
| Error de conexión al iniciar sesión | Verificar backend en 3000 y MySQL en XAMPP |
| `401` | Token expirado; iniciar sesión nuevamente |
| `403` | El rol no tiene permiso para la operación |
| Cambios no visibles | Recargar con `Ctrl+F5`; verificar `/api/health` |
| Puerto ocupado | Liberar 3000/5173 o ajustar la configuración |

---

## 17. Conclusiones

1. Se construyó un Front-End funcional y completo en React JS que cubre todos los módulos exigidos por la evidencia, excepto proveedores, ausente en los artefactos del proyecto y debidamente justificado.
2. La integración con la API REST y MySQL es real: los indicadores, listados, reportes y movimientos reflejan los datos persistidos, sin datos simulados.
3. La aplicación aplica componentes reutilizables, hooks, enrutamiento protegido y separación de responsabilidades, lo que facilita su mantenimiento y evolución.
4. La seguridad se abordó en dos capas: autenticación JWT y autorización por roles en el cliente y en el backend.
5. Las pruebas funcionales, de integración, de roles, de responsividad y de compilación finalizaron satisfactoriamente, con evidencias gráficas y resultados verificables.
6. El uso de Git, `.gitignore`, commits descriptivos y documentación técnica permite reconstruir y auditar el trabajo.
7. La identidad visual de Hogar Style se aplicó de forma consistente, con una experiencia clara, accesible y adaptada a escritorio, tablet y móvil.

---

## 18. Recomendaciones

1. Implementar el módulo de proveedores cuando se añada la tabla y los endpoints correspondientes al modelo de datos.
2. Incorporar pruebas automatizadas (Vitest/React Testing Library para componentes y Playwright para flujos E2E) al pipeline.
3. Migrar el almacenamiento del JWT a cookies `HttpOnly` y añadir refresh tokens para reducir el riesgo de XSS.
4. Añadir paginación y filtros del lado del servidor para catálogos con alto volumen.
5. Implementar recuperación de contraseña y política de complejidad.
6. Registrar auditoría de cambios administrativos (quién renombró una categoría, desactivó un usuario, etc.).
7. Configurar un servidor web de producción (Nginx/Apache) con HTTPS y variables de entorno por ambiente.
8. Añadir internacionalización si el sistema se utiliza en otras regiones.
9. Incluir monitoreo y alertas operativas sobre `/api/health`.

---

## 19. Anexos

### Anexo A. Endpoints de la API utilizados

| Método | Ruta | Autenticación | Roles |
|---|---|---|---|
| POST | `/api/auth/login` | No | Público |
| GET | `/api/productos` | No | Público |
| POST | `/api/productos` | JWT | administrador, bodeguero |
| PUT | `/api/productos/:id` | JWT | administrador, bodeguero |
| DELETE | `/api/productos/:id` | JWT | administrador |
| GET | `/api/categorias` | JWT | Todos |
| PUT | `/api/categorias/:nombre` | JWT | administrador |
| DELETE | `/api/categorias/:nombre` | JWT | administrador |
| GET | `/api/inventario/actual` | JWT | Todos |
| GET | `/api/inventario/movimientos` | JWT | Todos |
| POST | `/api/inventario/entrada` | JWT | administrador, bodeguero |
| POST | `/api/inventario/salida` | JWT | administrador, bodeguero, vendedor |
| GET | `/api/alertas/activas` | JWT | Todos |
| POST | `/api/alertas/configurar` | JWT | administrador, bodeguero |
| PUT | `/api/alertas/:id/resolver` | JWT | administrador, bodeguero |
| GET | `/api/reportes/inventario` | JWT | Todos |
| GET | `/api/reportes/mas-vendidos` | JWT | Todos |
| GET/POST/PUT/DELETE | `/api/usuarios` | JWT | administrador |
| GET | `/api/health` | No | Público |

### Anexo B. Lista de capturas

| Archivo | Descripción |
|---|---|
| `01-login.png` | Login con panel informativo y credenciales demo |
| `02-dashboard.png` | Dashboard de escritorio con indicadores y gráficos |
| `03-productos.png` | Gestión de productos con filtros y tabla |
| `04-modal-producto.png` | Modal de creación de producto |
| `05-categorias.png` | Gestión de categorías derivadas |
| `06-inventario.png` | Existencias e historial de movimientos |
| `07-entrada-inventario.png` | Formulario de entrada y últimas entradas |
| `08-salida-inventario.png` | Formulario de salida y últimas salidas |
| `09-alertas.png` | Alertas de stock mínimo |
| `10-alertas-activas.png` | Pestaña de alertas activas |
| `11-reporte-inventario.png` | Reporte de inventario |
| `12-reporte-mas-vendidos.png` | Reporte de productos más vendidos |
| `13-usuarios.png` | Administración de usuarios y roles |
| `14-configuracion.png` | Estado del sistema, sesión y preferencias |
| `15-pagina-404.png` | Página no encontrada |
| `16-acceso-denegado.png` | Página 403 con rol vendedor |
| `17-login-movil.png` | Login en viewport móvil |
| `18-dashboard-movil.png` | Dashboard en viewport móvil |
| `19-productos-movil.png` | Tabla de productos convertida en tarjetas |

### Anexo C. Lista de verificación de la evidencia

- [x] Front-End desarrollado con React JS y JSX.
- [x] JavaScript ES6+ y hooks.
- [x] React Router con rutas protegidas.
- [x] Consumo de API con Axios y variables de entorno.
- [x] Componentes reutilizables y separación de responsabilidades.
- [x] Login, dashboard, productos, categorías, inventario, alertas, reportes y usuarios.
- [x] Entradas y salidas con validaciones y confirmaciones.
- [x] Alertas de stock mínimo y reportes.
- [x] Identidad visual `#2C3E50`, `#FFFFFF`, `#27AE60`, `#E74C3C`, `#7F8C8D`.
- [x] Diseño responsivo y accesibilidad básica.
- [x] Manejo de errores, estados de carga y notificaciones.
- [x] Código comentado y JSDoc en módulos reutilizables.
- [x] Artefactos del ciclo de vida documentados y utilizados.
- [x] Pruebas funcionales, de integración y de roles.
- [x] Compilación de producción exitosa.
- [x] Git con commits descriptivos y `.gitignore` para secretos y artefactos.
- [x] Informe técnico y capturas de pantalla.

### Anexo D. Glosario

| Término | Significado |
|---|---|
| **SPA** | Single Page Application; aplicación que navega sin recargar la página |
| **JWT** | JSON Web Token; credencial firmada para autenticación |
| **Hook** | Función de React para usar estado y ciclo de vida en componentes funcionales |
| **CRUD** | Crear, leer, actualizar y eliminar |
| **Proxy** | Reenvío de peticiones del servidor de desarrollo hacia la API |
| **Kardex** | Registro cronológico de entradas y salidas de inventario |
| **Responsive** | Diseño que se adapta a distintos tamaños de pantalla |

---

## Anexo E. Endurecimiento y preparación de despliegue (versión 1.1.0)

Después de la entrega inicial del Front-End se ejecutó una fase de revisión integral del sistema con el objetivo de dejarlo listo para operación real y despliegue en la nube, **sin reemplazar la arquitectura existente ni el motor MySQL**.

### E.1 Cambios técnicos

| Área | Mejora |
|---|---|
| Seguridad HTTP | Helmet, compresión, límite de payload y rate limiting global/autenticación |
| CORS | Lista blanca por variable de entorno y soporte para subdominios Netlify |
| Validación | Esquemas Joi para todos los endpoints de escritura con `stripUnknown` |
| Autenticación | Verificación del usuario, rol y estado **contra la base de datos** en cada petición |
| Registro público | Fuerza rol `vendedor`; la elevación de rol solo se hace desde administración |
| Inventario | Transacciones con `FOR UPDATE`, kardex y ajuste automático al editar stock |
| Alertas | Sincronización automática al crear, editar, entrar, salir y listar |
| Base de datos | `DATABASE_URL`, SSL/CA, reintentos, pool robusto y arranque degradado |
| Observabilidad | `/health` y `/api/health` con estado de BD, latencia y uptime |
| Documentación | Swagger/OpenAPI 3 y documentos de arquitectura, manuales y pruebas |
| Base de datos | Separación en `create_database.sql`, `schema.sql` y `seed_demo.sql` |
| Operación | Scripts de administrador, exportación e importación |
| Despliegue | `netlify.toml`, `render.yaml`, `Procfile`, `_redirects` y plantillas de entorno |

### E.2 Pruebas

- **32 pruebas automatizadas** aprobadas (`tests/validacion.test.js`, `tests/alertas.test.js`, `tests/api.test.js`).
- Pruebas manuales de autenticación, roles, CRUD, inventario, alertas, reportes y usuarios contra MariaDB real.
- Verificación de resiliencia: con MySQL detenido, `/health` responde `503` y la API permanece activa; al reiniciar MySQL vuelve a `200`.
- Verificación de CORS en modo producción: origen Netlify permitido (`200`) y origen ajeno bloqueado (`403`).
- Matriz completa en [`MATRIZ_PRUEBAS.md`](MATRIZ_PRUEBAS.md).

### E.3 Estado del despliegue

La configuración para **Netlify + Render + MySQL gestionado** está versionada y documentada. El despliegue público **no se ha ejecutado** porque requiere autorización, cuentas y credenciales de los proveedores. Las URLs reales se registrarán en [`../ENLACES_DESPLIEGUE.txt`](../ENLACES_DESPLIEGUE.txt).

### E.4 Documentos complementarios

- [`ARQUITECTURA.md`](ARQUITECTURA.md)
- [`MANUAL_TECNICO.md`](MANUAL_TECNICO.md)
- [`MANUAL_USUARIO.md`](MANUAL_USUARIO.md)
- [`MATRIZ_PRUEBAS.md`](MATRIZ_PRUEBAS.md)
- [`DESPLIEGUE.md`](DESPLIEGUE.md)

---

**Fin del informe técnico — GA7-220501096-AA4-EV03**
