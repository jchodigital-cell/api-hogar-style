# Arquitectura del Sistema — HOGAR STYLE

**Sistema de Control de Inventarios · Miscelánea Hogar Style**  
Versión documentada: **1.1.0** · Fecha: diciembre de 2026

---

## 1. Visión general

El sistema sigue una arquitectura **cliente-servidor de tres capas**, con una SPA React que consume una API REST stateless y una base de datos relacional MySQL/MariaDB.

```text
┌─────────────────────────────────────────────────────────────┐
│                        NAVEGADOR                            │
│  React 18 + Vite + React Router + Axios + Context API       │
│  Rutas protegidas por sesión y por rol                      │
└───────────────────────────┬─────────────────────────────────┘
                            │ HTTPS · JSON · JWT Bearer
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    API REST (Node.js)                       │
│  Express 4 · Helmet · CORS · Rate limit · Joi · JWT         │
│  Routes → Middleware → Controllers → Utils                  │
│  Swagger UI · Health checks · Manejo central de errores     │
└───────────────────────────┬─────────────────────────────────┘
                            │ TCP · mysql2 (pool)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  MySQL 8.x / MariaDB 10.4+                  │
│  usuarios · productos · movimientos_inventario · alertas    │
└─────────────────────────────────────────────────────────────┘
```

### Principios aplicados

1. **Separación de responsabilidades:** el frontend no conoce credenciales ni reglas críticas de negocio.
2. **El backend es la fuente de verdad:** roles, stock, alertas y validaciones se verifican en el servidor.
3. **Stateless:** la autenticación viaja en el JWT; no hay sesiones en memoria.
4. **Transaccionalidad:** las operaciones de inventario usan transacciones y bloqueo de fila.
5. **Configuración por entorno:** ninguna credencial se versiona; todo se inyecta con variables de entorno.
6. **Degradación controlada:** la API arranca aunque MySQL no responda y expone el estado en `/health`.

---

## 2. Componentes

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| SPA | React 18, Vite 7, React Router 7 | Interfaz, navegación, formularios y estados de UI |
| Cliente HTTP | Axios | Inyección de JWT, normalización de errores, timeouts |
| API REST | Node.js 18+, Express 4 | Endpoints, autenticación, autorización y reglas de negocio |
| Validación | Joi 17 | Esquemas de entrada, conversión y descarte de campos |
| Seguridad | Helmet, CORS, express-rate-limit, bcrypt, jsonwebtoken | Cabeceras, origen, límites, hashing y sesión |
| Persistencia | mysql2 (pool) | Consultas parametrizadas, transacciones y SSL |
| Base de datos | MySQL 8.x / MariaDB 10.4+ | Integridad relacional, índices y restricciones |
| Documentación | OpenAPI 3 + Swagger UI | Contrato y exploración interactiva de la API |
| Despliegue | Netlify + Render + MySQL gestionado | Hosting estático, backend y base de datos |

---

## 3. Backend: capas y responsabilidades

```text
server.js
  ├─ Configuración global (CORS, Helmet, compresión, JSON, logs)
  ├─ Health checks (/health, /api/health)
  ├─ Swagger (/api/docs, /api/openapi.json)
  ├─ Montaje de rutas (/api/...)
  └─ 404 y manejador central de errores

routes/*.js
  ├─ Definen método y ruta
  ├─ Aplican autenticarToken
  ├─ Aplican autorizarRoles(...)
  ├─ Aplican validar(esquema)
  └─ Delegan al controlador

middleware/
  ├─ authMiddleware.js   → verifica JWT y recarga usuario/rol/estado desde la BD
  ├─ roleMiddleware.js   → autoriza por rol
  ├─ validate.js         → esquemas Joi y respuesta 400 uniforme
  └─ rateLimit.js        → límites global y de autenticación

controllers/*.js
  ├─ Validan existencia y reglas de negocio
  ├─ Abren transacciones cuando corresponde
  ├─ Ejecutan consultas parametrizadas
  ├─ Sincronizan alertas
  └─ Responden con un contrato JSON uniforme

utils/alerts.js
  ├─ crearAlertaSiCorresponde
  ├─ resolverAlertasSiCorresponde
  ├─ sincronizarAlertaProducto
  └─ sincronizarTodasLasAlertas

config/db.js
  ├─ Pool de conexiones
  ├─ DATABASE_URL o DB_*
  ├─ SSL/CA opcional
  ├─ Reintentos y listeners del pool
  └─ estadoBaseDatos() para health checks
```

### Contrato de respuesta

Éxito:

```json
{
  "error": false,
  "mensaje": "Descripción legible.",
  "datos": {}
}
```

Error:

```json
{
  "error": true,
  "mensaje": "Descripción legible.",
  "errores": [{ "campo": "precio_unitario", "mensaje": "..." }]
}
```

Códigos usados: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `429`, `500`, `503`.

---

## 4. Frontend: organización

```text
frontend/src/
├── main.jsx                 # Punto de entrada y providers
├── App.jsx                  # Definición de rutas
├── components/
│   ├── ui/                  # Button, Card, Modal, Table, Badge, etc.
│   ├── layout/              # AppLayout, Sidebar, Topbar
│   ├── products/            # Formulario de producto
│   ├── inventory/           # Movimientos
│   ├── alerts/              # Configuración de umbral
│   ├── categories/          # Renombrado
│   └── dashboard/           # Gráficas y listas
├── pages/                   # Una página por módulo funcional
├── services/                # Llamadas HTTP por dominio
├── context/                 # Auth, preferencias y notificaciones
├── hooks/                   # useApiData, useDebounce, useDocumentTitle
├── config/                  # API, navegación, permisos, constantes
├── utils/                   # Formato, validaciones y JWT
├── routes/                  # ProtectedRoute y PermissionRoute
└── styles/                  # Tokens, base, layout, componentes y páginas
```

### Flujo de una petición autenticada

1. El usuario inicia sesión en `/login`.
2. `authService` llama a `POST /api/auth/login`.
3. El token y el usuario se guardan en `localStorage`.
4. `AuthContext` expone la sesión a toda la aplicación.
5. Axios adjunta `Authorization: Bearer <token>` en cada solicitud.
6. Si la API responde `401` (o `403` por token), el interceptor limpia la sesión y emite `hogarstyle:unauthorized`.
7. `ProtectedRoute` redirige a `/login`; `PermissionRoute` muestra `403` si el rol no alcanza.

### Matriz de rutas

| Ruta | Protección |
|---|---|
| `/login` | Pública (redirige si ya hay sesión) |
| `/dashboard` | Sesión |
| `/productos` | Sesión; escritura según rol |
| `/categorias` | Sesión; administrador para modificar |
| `/inventario`, `/alertas`, `/reportes` | Sesión |
| `/inventario/entradas` | administrador, bodeguero |
| `/inventario/salidas` | administrador, bodeguero, vendedor |
| `/usuarios` | administrador |
| `/configuracion` | Sesión |
| `*` | Página 404 |

---

## 5. Modelo de datos

```mermaid
erDiagram
    USUARIOS ||--o{ MOVIMIENTOS_INVENTARIO : registra
    PRODUCTOS ||--o{ MOVIMIENTOS_INVENTARIO : afecta
    PRODUCTOS ||--o{ ALERTAS_INVENTARIO : genera

    USUARIOS {
        int id PK
        varchar nombre
        varchar email UK
        varchar usuario UK
        varchar password
        enum rol
        enum estado
        timestamp fecha_creacion
        timestamp fecha_actualizacion
    }

    PRODUCTOS {
        int id PK
        varchar codigo UK
        varchar nombre
        text descripcion
        varchar categoria
        decimal precio_unitario
        int stock_actual
        int stock_minimo
        enum estado
        timestamp fecha_creacion
        timestamp fecha_actualizacion
    }

    MOVIMIENTOS_INVENTARIO {
        int id PK
        int producto_id FK
        enum tipo
        int cantidad
        varchar motivo
        timestamp fecha
        int usuario_id FK
    }

    ALERTAS_INVENTARIO {
        int id PK
        int producto_id FK
        varchar tipo
        varchar mensaje
        enum estado
        timestamp fecha_creacion
        timestamp fecha_resolucion
    }
```

### Decisiones del modelo

| Decisión | Justificación |
|---|---|
| Categoría como texto en `productos` | El negocio maneja pocas categorías y no requiere tabla maestra; se derivan con `SELECT DISTINCT`. |
| Eliminación lógica de productos (`estado`) | Conserva el historial de movimientos y evita romper referencias. |
| `movimientos_inventario` como kardex | Permite auditoría completa de entradas, salidas y ajustes. |
| Alerta con estado `activa/resuelta` | Mantiene historial y evita duplicados activos. |
| `ON DELETE SET NULL` en usuario del movimiento | El historial permanece aunque se desactive/elimine un usuario. |
| `ON DELETE CASCADE` en producto | Si se elimina físicamente, no quedan movimientos ni alertas huérfanas. |
| Checks e índices | Refuerzan integridad y aceleran consultas por estado, categoría, fecha y stock. |

> El esquema es **idempotente** (`CREATE TABLE IF NOT EXISTS`) y no crea ni selecciona la base de datos, lo que permite aplicarlo en XAMPP o en un proveedor gestionado.

---

## 6. Flujos críticos

### 6.1 Inicio de sesión

```text
POST /api/auth/login
  → validar('login')
  → buscar usuario por nombre
  → comparar bcrypt
  → verificar estado activo
  → firmar JWT (id, usuario, rol)
  → responder token + datos públicos
```

En cada petición protegida, `authMiddleware` no confía ciegamente en el rol del token: consulta el usuario en la BD y usa el rol y estado actuales.

### 6.2 Entrada de inventario

```text
POST /api/inventario/entrada
  → autenticar + autorizar (administrador, bodeguero)
  → validar('movimiento')
  → BEGIN TRANSACTION
  → SELECT producto FOR UPDATE
  → UPDATE stock_actual = stock_actual + cantidad
  → INSERT movimiento (tipo='entrada', usuario_id=req.user.id)
  → sincronizarAlertaProducto()
  → COMMIT
```

### 6.3 Salida de inventario

Igual que la entrada, pero:

- Verifica `stock_actual >= cantidad`; si no, responde `409`.
- Resta stock.
- Inserta movimiento `tipo='salida'`.
- Crea alerta si el nuevo stock queda en o por debajo del mínimo.

### 6.4 Sincronización de alertas

Regla única:

```text
si stock_actual <= stock_minimo → asegurar alerta activa
si stock_actual >  stock_minimo → resolver alertas activas
```

Se ejecuta en:

- Entradas y salidas.
- Creación/edición de producto con cambio de stock o umbral.
- Configuración manual de alerta.
- Listado de alertas (sincronización global defensiva).

### 6.5 Edición directa de stock

Si un administrador o bodeguero cambia `stock_actual` desde el formulario de producto, el backend calcula la diferencia y registra un movimiento de **ajuste** para mantener la trazabilidad del kardex.

---

## 7. Seguridad

| Control | Implementación |
|---|---|
| Hashing | bcrypt con coste configurable (`BCRYPT_SALT_ROUNDS`, default 10) |
| Sesión | JWT firmado HS256 con expiración (`JWT_EXPIRES_IN`) |
| Autorización | Middleware de roles + recarga de rol/estado desde BD |
| Registro público | Fuerza rol `vendedor`; ignora cualquier rol enviado |
| Validación | Joi con `stripUnknown`, límites de longitud y tipos |
| SQL injection | Consultas parametrizadas en todas las operaciones |
| CORS | Lista blanca (`CORS_ORIGINS`) + Netlify opcional + local en desarrollo |
| Cabeceras | Helmet; CSP desactivada solo para permitir Swagger |
| Fuerza bruta | Rate limit global y específico en `/api/auth` |
| Payload | Límite de 100 kB en JSON y URL encoded |
| Errores | Detalle oculto en producción |
| Secretos | `.env` fuera de Git; arranque bloqueado si el JWT es débil en producción |

### Riesgos residuales y recomendaciones

- El JWT se guarda en `localStorage`; para un entorno de mayor criticidad se recomienda migrar a cookies `HttpOnly` + CSRF.
- No hay verificación de correo ni recuperación de contraseña; se gestionan desde administración.
- El plan gratuito de Render suspende instancias inactivas; el primer acceso puede tardar.
- Se recomienda activar respaldos automáticos y alertas del proveedor MySQL.

---

## 8. Despliegue

### Topología prevista

```text
Usuario
  │ HTTPS
  ▼
Netlify (CDN) ── sirve frontend/dist
  │ VITE_API_URL
  ▼
Render (Node) ── ejecuta server.js
  │ DATABASE_URL (TLS)
  ▼
MySQL gestionado
```

### Configuración

- `netlify.toml`: build desde `frontend/`, publicación en `dist`, redirección SPA y cabeceras.
- `render.yaml`: servicio web, `npm ci --omit=dev`, `npm start`, health check `/health` y variables.
- `Procfile`: alternativa para PaaS que lo requieran.
- `_redirects`: respaldo de la redirección SPA si se publica solo el directorio `dist`.

### Estados de salud

| Estado | `/health` | Significado |
|---|---|---|
| Operativo | `200` | API y base de datos responden |
| Degradado | `503` | API viva, base de datos no responde |

Render usa este endpoint para reiniciar o marcar el servicio como no saludable.

---

## 9. Decisiones y trade-offs

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| MySQL/MariaDB | PostgreSQL | Se conserva el motor existente del proyecto; compatible con nube. |
| Categoría como texto | Tabla `categorias` normalizada | Menor complejidad; suficiente para el volumen actual. |
| SPA con Vite | Next.js/SSR | El proyecto es un panel interno; no requiere SEO ni SSR. |
| JWT stateless | Sesiones en servidor | Escala horizontalmente y simplifica Render. |
| Swagger generado a mano | Codegen | Control explícito y sin dependencias adicionales. |
| `node:test` | Jest/Vitest | Sin dependencias extra y compatible con Node 18+. |
| Alertas derivadas del stock | Alertas manuales | Evita desincronización y trabajo operativo. |

---

## 10. Limitaciones conocidas

- No incluye ventas/facturación; las salidas representan el consumo de stock.
- No hay multi-bodega ni lotes/vencimientos.
- No hay recuperación de contraseña por correo.
- Los reportes se calculan en línea; para volúmenes muy altos convendría materializarlos.
- El despliegue público está pendiente de aprovisionamiento y credenciales.
