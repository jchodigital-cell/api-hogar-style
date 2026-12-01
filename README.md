# 🏪 HOGAR STYLE — Sistema de Control de Inventarios

**API REST (Node.js + Express + MySQL/MariaDB) + Front-End SPA (React + Vite) + preparación de despliegue en Netlify/Render.**

Proyecto formativo SENA **ADSO** · Evidencias **GA7-220501096-AA4-EV03** (Front-End React JS) y construcción de API/endpoints.

---

## 📌 Estado del proyecto

| Componente | Estado |
|---|---|
| API REST | ✅ Implementada, endurecida y probada en local contra MariaDB 10.4 |
| Base de datos | ✅ Esquema portable (`database/schema.sql`), datos demo opcionales y scripts de exportación/importación |
| Front-End React | ✅ Implementado, compilación de producción verificada |
| Pruebas automatizadas | ✅ `npm test` — 32 pruebas unitarias y de integración |
| Documentación | ✅ README, arquitectura, manuales, matriz de pruebas y guía de despliegue |
| Despliegue público | ⏳ **Pendiente**: requiere autorización, cuentas y credenciales de los proveedores |
| URL de producción | ⏳ Ver [`ENLACES_DESPLIEGUE.txt`](ENLACES_DESPLIEGUE.txt) |

> ⚠️ Este repositorio **no declara servicios públicos activos**. Hasta completar el aprovisionamiento, todas las verificaciones documentadas corresponden al entorno local (`http://localhost:3000` y `http://localhost:5173`).

---

## 📖 Descripción

Sistema para administrar el inventario de **Miscelánea Hogar Style**: productos, categorías, existencias, entradas, salidas, alertas de stock mínimo, reportes, usuarios y configuración.

- Backend: **Node.js 18+**, **Express 4**, **MySQL/MariaDB**, **JWT**, **bcrypt**, **Joi**, **Helmet**, **express-rate-limit**, **compression**.
- Frontend: **React 18**, **Vite 7**, **React Router 7**, **Axios**, **Lucide**.
- Base de datos: **MySQL 8.x / MariaDB 10.4+**, compatible con proveedores gestionados.
- Documentación interactiva: **Swagger UI** en `/api/docs` y OpenAPI 3 en `/api/openapi.json`.

---

## ✨ Módulos funcionales

| Módulo | Rutas del frontend | Capacidades |
|---|---|---|
| Autenticación | `/login` | Login con JWT, sesión persistente, cierre por token inválido |
| Dashboard | `/dashboard` | Indicadores, distribución por categoría, alertas, movimientos y más vendidos |
| Productos | `/productos` | CRUD, búsqueda, filtros, orden, paginación y exportación CSV |
| Categorías | `/categorias` | Categorías derivadas de productos: renombrar y eliminar |
| Existencias | `/inventario` | Stock actual e historial (kardex) |
| Entradas | `/inventario/entradas` | Registro transaccional de entradas con motivo |
| Salidas | `/inventario/salidas` | Registro transaccional de salidas con validación de stock |
| Alertas | `/alertas` | Alertas automáticas, umbral mínimo y resolución |
| Reportes | `/reportes` | Inventario y productos más vendidos, CSV e impresión |
| Usuarios | `/usuarios` | Administración de cuentas y roles (solo administrador) |
| Configuración | `/configuracion` | Estado real de API/MySQL, sesión y preferencias |

### Roles y permisos

| Acción | administrador | bodeguero | vendedor |
|---|:---:|:---:|:---:|
| Ver productos, inventario, alertas y reportes | ✅ | ✅ | ✅ |
| Crear/editar productos | ✅ | ✅ | ❌ |
| Desactivar productos | ✅ | ❌ | ❌ |
| Registrar entradas | ✅ | ✅ | ❌ |
| Registrar salidas | ✅ | ✅ | ✅ |
| Administrar usuarios | ✅ | ❌ | ❌ |
| Renombrar/eliminar categorías | ✅ | ❌ | ❌ |

El backend vuelve a validar el rol contra la base de datos en cada petición: un token con rol manipulado o un usuario desactivado no obtiene acceso.

---

## 🧱 Arquitectura

```text
Navegador (React SPA)
   │  HTTPS + JWT (Authorization: Bearer)
   ▼
Netlify — frontend estático (Vite build)
   │  VITE_API_URL
   ▼
Render — API REST Node.js/Express
   │  DATABASE_URL + SSL
   ▼
MySQL/MariaDB gestionado (o XAMPP en local)
```

Capas del backend:

```text
routes/        → definición de endpoints, autenticación, roles y validación
middleware/    → JWT, roles, esquemas Joi, rate limiting
controllers/   → reglas de negocio y transacciones
utils/         → sincronización de alertas y utilidades compartidas
config/db.js   → pool MySQL, SSL, reintentos y estado de salud
server.js      → CORS, Helmet, compresión, health checks, Swagger, arranque/cierre
```

El frontend consume exclusivamente la API; **nunca** contiene credenciales de MySQL. La URL se configura con `VITE_API_URL`.

Documentación ampliada: [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

---

## 📁 Estructura del repositorio

```text
Web_API_Hogar_Style/
├── server.js                     # Entrada de la API
├── config/db.js                  # Pool MySQL, SSL y estado de conexión
├── controllers/                  # Lógica de negocio
├── middleware/                   # auth, roles, validación Joi, rate limit
├── routes/                       # Endpoints
├── utils/alerts.js               # Sincronización de alertas de stock
├── database/
│   ├── create_database.sql       # Crea la base de datos (local)
│   ├── schema.sql                # Tablas, índices, FKs y checks (idempotente)
│   └── seed_demo.sql             # Datos de demostración (solo local)
├── scripts/
│   ├── crear-admin.js            # Provisión segura de administrador
│   ├── export-db.js              # Respaldo lógico de datos
│   └── import-db.js              # Restauración de datos
├── tests/                        # Pruebas unitarias y de integración
├── docs/
│   ├── openapi.json              # Especificación OpenAPI 3
│   ├── ARQUITECTURA.md
│   ├── MANUAL_TECNICO.md
│   ├── MANUAL_USUARIO.md
│   ├── MATRIZ_PRUEBAS.md
│   ├── DESPLIEGUE.md
│   ├── INFORME_TECNICO_GA7-220501096-AA4-EV03.md
│   └── capturas/                 # Evidencias gráficas
├── frontend/                     # SPA React + Vite
├── entrega/                      # Paquete de entrega y checklist
├── netlify.toml                  # Configuración del frontend en Netlify
├── render.yaml                   # Blueprint del backend en Render
├── Procfile                      # Compatibilidad con PaaS tipo Heroku
├── .env.example                  # Variables locales del backend
├── .env.production.example       # Variables de producción del backend
├── ENLACES_DESPLIEGUE.txt        # URLs y estado del despliegue
└── README.md
```

---

## ⚙️ Requisitos

- Node.js **18 o superior** (recomendado 20/22).
- npm 9+.
- MySQL 8.x o MariaDB 10.4+ (XAMPP, Laragon, Docker o proveedor en la nube).
- Git.
- Opcional: Postman para probar la API.

---

## 🚀 Inicio rápido en local

### 1. Clonar e instalar

```bash
git clone https://github.com/jchodigital-cell/api-hogar-style.git
cd Web_API_Hogar_Style
npm install
```

### 2. Configurar variables de entorno

```bash
copy .env.example .env
```

Edita `.env` con tus datos locales. Ejemplo mínimo para XAMPP:

```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=db_hogar_style
JWT_SECRET=cambia-este-secreto-por-uno-aleatorio-de-32-o-mas-caracteres
JWT_EXPIRES_IN=24h
```

Genera un secreto seguro con:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### 3. Crear la base de datos

**Opción A — scripts SQL (recomendado):**

```bash
mysql -u root -p < database/create_database.sql
mysql -u root -p db_hogar_style < database/schema.sql
```

**Opción B — phpMyAdmin:** crea la base `db_hogar_style` e importa `database/schema.sql`.

Datos demo **solo para desarrollo** (opcional):

```bash
mysql -u root -p db_hogar_style < database/seed_demo.sql
```

> Los datos demo crean `admin/admin123` y `vendedor1/vendedor123`. **No los uses en producción.** Para producción crea el administrador con `npm run db:admin`.

### 4. Ejecutar el backend

```bash
npm run dev     # desarrollo con recarga automática
# o
npm start       # modo normal
```

Comprueba:

```bash
curl http://localhost:3000/health
```

Respuesta esperada (resumen):

```json
{
  "error": false,
  "mensaje": "API y base de datos operativas.",
  "datos": { "api": "ok", "base_datos": "ok", "version": "1.1.0" }
}
```

### 5. Ejecutar el frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Abre **http://localhost:5173**. En desarrollo, `VITE_API_URL=/api` usa el proxy de Vite hacia `http://localhost:3000`.

Compilación de producción:

```bash
npm run build
npm run preview
```

---

## 🔐 Variables de entorno

### Backend

| Variable | Obligatoria | Descripción |
|---|:---:|---|
| `PORT` | No | Puerto HTTP (Render lo inyecta; default 3000) |
| `NODE_ENV` | Recomendada | `development` o `production` |
| `DATABASE_URL` | Producción* | Cadena `mysql://usuario:clave@host:puerto/base` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Local* | Conexión por variables separadas |
| `DB_SSL` | Nube | `true` en la mayoría de proveedores gestionados |
| `DB_SSL_REJECT_UNAUTHORIZED` | No | `true` por defecto; permite usar el CA del proveedor |
| `DB_SSL_CA` | No | Certificado CA (admite `\n`) |
| `JWT_SECRET` | Sí en producción | Secreto aleatorio de ≥32 caracteres |
| `JWT_EXPIRES_IN` | No | Vigencia del token (default `24h`) |
| `BCRYPT_SALT_ROUNDS` | No | Coste de bcrypt (default 10) |
| `CORS_ORIGINS` | Producción | Orígenes exactos separados por coma |
| `CORS_ALLOW_NETLIFY` | No | Permite `https://*.netlify.app` (default `true`) |
| `RATE_LIMIT_MAX`, `AUTH_RATE_LIMIT_MAX` | No | Límites de peticiones |

\* Debe existir `DATABASE_URL` **o** las variables `DB_*`. Si `DATABASE_URL` está definida, tiene prioridad.

Plantillas: [`.env.example`](.env.example) y [`.env.production.example`](.env.production.example).

### Frontend

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API. Local: `/api`. Producción: `https://<backend>.onrender.com/api` |
| `VITE_APP_NAME` | Nombre visible de la aplicación |
| `VITE_REPO_URL` | Enlace al repositorio (opcional) |

Plantilla: [`frontend/.env.example`](frontend/.env.example).

> **Nunca** subas `.env` reales al repositorio. `.gitignore` excluye `.env`, `.env.*` (salvo los ejemplos), exportaciones SQL y `node_modules`.

---

## 🗄️ Base de datos y migración

| Archivo | Uso |
|---|---|
| `database/create_database.sql` | Crea la base de datos local (solo desarrollo) |
| `database/schema.sql` | Tablas, índices, claves foráneas y restricciones; idempotente |
| `database/seed_demo.sql` | Datos de ejemplo; **no usar en producción** |
| `scripts/export-db.js` | Exporta datos a `database/exports/` (excluido de Git) |
| `scripts/import-db.js` | Importa un respaldo en la base configurada |
| `scripts/crear-admin.js` | Crea o actualiza un administrador sin datos demo |

Flujo recomendado para producción:

```bash
# 1. Crear el esquema en la base gestionada
mysql -h <host> -u <usuario> -p <base> < database/schema.sql

# 2. Crear el administrador con variables de entorno
ADMIN_USUARIO=admin ADMIN_PASSWORD='<clave-segura>' ADMIN_EMAIL=admin@dominio.com npm run db:admin

# 3. (Opcional) Migrar datos existentes
npm run db:export
CONFIRM_IMPORT=si DATABASE_URL='mysql://...' npm run db:import -- database/exports/<archivo>.sql
```

Detalle completo en [`docs/MANUAL_TECNICO.md`](docs/MANUAL_TECNICO.md).

---

## 🔌 API REST

- URL local: `http://localhost:3000`
- Swagger UI: `http://localhost:3000/api/docs`
- OpenAPI JSON: `http://localhost:3000/api/openapi.json`
- Health check: `GET /health` o `GET /api/health`

### Resumen de endpoints

| Recurso | Endpoints |
|---|---|
| Autenticación | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Productos | `GET /api/productos`, `GET /api/productos/:id`, `POST /api/productos`, `PUT /api/productos/:id`, `DELETE /api/productos/:id` |
| Inventario | `POST /api/inventario/entrada`, `POST /api/inventario/salida`, `GET /api/inventario/actual`, `GET /api/inventario/movimientos` |
| Alertas | `GET /api/alertas/activas`, `POST /api/alertas/configurar`, `PUT /api/alertas/:id/resolver` |
| Reportes | `GET /api/reportes/inventario`, `GET /api/reportes/mas-vendidos?dias=30` |
| Categorías | `GET /api/categorias`, `PUT /api/categorias/:nombre`, `DELETE /api/categorias/:nombre` |
| Usuarios | `GET/POST /api/usuarios`, `PUT/DELETE /api/usuarios/:id` |

### Ejemplo de login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"usuario\":\"admin\",\"password\":\"admin123\"}"
```

Usa el token en las rutas protegidas:

```bash
curl http://localhost:3000/api/productos \
  -H "Authorization: Bearer <TOKEN>"
```

Reglas destacadas:

- El registro público **siempre** crea rol `vendedor`; los roles privilegiados se asignan desde `/api/usuarios` o con `scripts/crear-admin.js`.
- Las entradas/salidas se ejecutan en transacción con bloqueo de fila y crean movimientos de kardex.
- Los cambios directos de stock desde productos generan un movimiento de ajuste.
- Las alertas se crean/resuelven automáticamente según `stock_actual <= stock_minimo`.
- Los errores de validación responden `400`; falta de token `401`; rol insuficiente `403`; conflictos de SKU `409`.

---

## 🧪 Pruebas

```bash
npm test                # 32 pruebas (unitarias + integración si la API está activa)
```

- **Unitarias:** esquemas Joi (`tests/validacion.test.js`) y reglas de alertas con conexión simulada (`tests/alertas.test.js`).
- **Integración:** health, Swagger, autenticación, roles, CRUD de producto, duplicados, validaciones y reportes (`tests/api.test.js`). Se **omiten automáticamente** si la API no está disponible.

Variables opcionales para integración:

```env
API_BASE_URL=http://localhost:3000
TEST_ADMIN_USER=admin
TEST_ADMIN_PASSWORD=admin123
TEST_VENDOR_USER=vendedor1
TEST_VENDOR_PASSWORD=vendedor123
```

> Por seguridad, las pruebas de integración solo se ejecutan contra `localhost`/`127.0.0.1`. Para apuntar a un entorno remoto de pruebas, define además `RUN_INTEGRATION_TESTS=true` (crean y desactivan un producto temporal).

La matriz completa de pruebas ejecutadas está en [`docs/MATRIZ_PRUEBAS.md`](docs/MATRIZ_PRUEBAS.md).

---

## 🛡️ Seguridad implementada

- Contraseñas con **bcrypt**; nunca se almacenan en texto plano.
- **JWT** firmado y validación del usuario/rol/estado **contra la base de datos** en cada petición.
- **Helmet**, CORS por lista blanca, compresión y límite de tamaño de payload.
- **Rate limiting** global y específico para autenticación.
- **Validación Joi** con `stripUnknown` en todos los endpoints de escritura.
- **Transacciones** y bloqueo de filas para evitar condiciones de carrera en inventario.
- Registro público limitado a `vendedor`; provisión de administradores controlada.
- Errores internos ocultos en producción; logs sin secretos.
- `.gitignore` excluye secretos, respaldos y artefactos.
- En producción, la API **no arranca** con un `JWT_SECRET` débil o ausente.

---

## ☁️ Despliegue

La configuración está preparada, pero **el despliegue público aún no se ha ejecutado** porque requiere autorización y credenciales de los proveedores.

| Servicio | Archivo | Configuración |
|---|---|---|
| Netlify (frontend) | `netlify.toml` | `base=frontend`, build `npm ci && npm run build`, SPA redirect, cabeceras de seguridad |
| Render (backend) | `render.yaml` | Web service Node, health check `/health`, variables de entorno |
| MySQL gestionado | — | Compatible con `DATABASE_URL` + SSL |

Variables mínimas en Render:

```env
NODE_ENV=production
DATABASE_URL=mysql://usuario:clave@host:puerto/base
DB_SSL=true
JWT_SECRET=<secreto-aleatorio-de-32+-caracteres>
CORS_ORIGINS=https://<sitio>.netlify.app
```

Variable mínima en Netlify:

```env
VITE_API_URL=https://<backend>.onrender.com/api
```

Guía paso a paso: [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md). Estado y URLs: [`ENLACES_DESPLIEGUE.txt`](ENLACES_DESPLIEGUE.txt).

---

## 📚 Documentación

| Documento | Contenido |
|---|---|
| [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md) | Componentes, capas, modelo de datos, flujos y decisiones |
| [`docs/MANUAL_TECNICO.md`](docs/MANUAL_TECNICO.md) | Instalación, configuración, operación y mantenimiento |
| [`docs/MANUAL_USUARIO.md`](docs/MANUAL_USUARIO.md) | Guía funcional por rol y módulo |
| [`docs/MATRIZ_PRUEBAS.md`](docs/MATRIZ_PRUEBAS.md) | Casos, resultados y evidencias |
| [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md) | Netlify, Render, MySQL, CORS y verificación |
| [`docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md`](docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md) | Informe técnico de la evidencia SENA |
| [`frontend/README.md`](frontend/README.md) | Documentación específica del cliente React |
| [`entrega/LEEME_PRIMERO.md`](entrega/LEEME_PRIMERO.md) | Índice del paquete de entrega |

### Capturas

Las evidencias gráficas están en [`docs/capturas/`](docs/capturas/): login, dashboard, productos, categorías, inventario, entradas, salidas, alertas, reportes, usuarios, configuración, 404, 403 y vistas móviles.

---

## 🔄 Control de versiones

```bash
git status
git add .
git commit -m "feat: endurecimiento, documentación y preparación de despliegue"
git push origin main
```

Repositorio: `https://github.com/jchodigital-cell/api-hogar-style.git`

Convenciones sugeridas: `feat:`, `fix:`, `docs:`, `test:`, `chore:`. No se versionan `.env`, respaldos SQL ni `node_modules`.

---

## ✅ Checklist del proyecto

- [x] API REST con autenticación JWT y roles.
- [x] CRUD de productos y categorías.
- [x] Entradas, salidas, kardex e inventario actual.
- [x] Alertas automáticas de stock mínimo.
- [x] Reportes de inventario y más vendidos.
- [x] Administración de usuarios.
- [x] Front-End React con rutas protegidas, 403/404 y diseño responsivo.
- [x] Validaciones, transacciones y manejo de errores.
- [x] Swagger/OpenAPI.
- [x] Pruebas automatizadas.
- [x] Documentación técnica y manuales.
- [x] Configuración de Netlify, Render y MySQL en la nube.
- [ ] Aprovisionar MySQL gestionado.
- [ ] Desplegar backend en Render.
- [ ] Desplegar frontend en Netlify.
- [ ] Publicar URLs reales en `ENLACES_DESPLIEGUE.txt`.

---

## 🧰 Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| `/health` devuelve 503 | MySQL detenido o credenciales incorrectas | Inicia MySQL y revisa `.env` / `DATABASE_URL` |
| Error CORS en el navegador | Origen no incluido en `CORS_ORIGINS` | Agrega el dominio exacto en Render y reinicia |
| El frontend llama a `localhost` en producción | `VITE_API_URL` no configurada | Configúrala en Netlify y vuelve a desplegar |
| 401 al usar la API | Token ausente, vencido o usuario inactivo | Inicia sesión de nuevo |
| 403 en operaciones | Rol insuficiente | Usa una cuenta con permisos |
| `ER_ACCESS_DENIED_ERROR` | Usuario/clave de BD incorrectos | Verifica variables de conexión |
| El build de Netlify falla | Variables o `base` incorrectos | Revisa `netlify.toml` y logs del build |

---

## 👨‍💻 Autor y licencia

**Proyecto formativo:** Sistema de Control de Inventarios — Miscelánea Hogar Style

**Aprendiz:** Juan Carlos Hernández Olivar

**Programa:** Análisis y Desarrollo de Software (ADSO) — SENA

**Licencia:** MIT

> Las credenciales de demostración (`admin/admin123`, `vendedor1/vendedor123`) existen únicamente en `database/seed_demo.sql` para entornos locales. Cámbialas antes de cualquier uso real.
