# Manual Técnico — HOGAR STYLE

**Sistema de Control de Inventarios · Miscelánea Hogar Style**  
Dirigido a desarrolladores, administradores de sistemas y personal de soporte.

---

## 1. Alcance

Este manual describe cómo instalar, configurar, operar, respaldar y mantener el sistema:

- API REST en Node.js/Express.
- Base de datos MySQL/MariaDB.
- Frontend React/Vite.
- Pruebas automatizadas.
- Preparación de despliegue en Netlify y Render.

Para la visión de diseño consulta [`ARQUITECTURA.md`](ARQUITECTURA.md). Para el uso funcional consulta [`MANUAL_USUARIO.md`](MANUAL_USUARIO.md).

---

## 2. Requisitos

| Componente | Versión mínima | Recomendada |
|---|---|---|
| Node.js | 18 | 20 o 22 LTS |
| npm | 9 | 10+ |
| MySQL | 8.0 | 8.0 |
| MariaDB | 10.4 | 10.6+ |
| Git | 2.30 | Última |
| Navegador | Chrome/Edge/Firefox actualizado | Última |

Comprueba versiones:

```bash
node --version
npm --version
mysql --version
git --version
```

---

## 3. Obtención del proyecto

```bash
git clone https://github.com/jchodigital-cell/api-hogar-style.git
cd Web_API_Hogar_Style
```

Instala dependencias del backend:

```bash
npm install
```

Instala dependencias del frontend:

```bash
cd frontend
npm install
cd ..
```

---

## 4. Configuración del backend

### 4.1 Crear `.env`

```bash
copy .env.example .env
```

### 4.2 Variables

| Variable | Obligatoria | Valor típico local | Notas |
|---|:---:|---|---|
| `PORT` | No | `3000` | Render inyecta su propio puerto |
| `NODE_ENV` | Recomendada | `development` | En producción activa validaciones estrictas |
| `DATABASE_URL` | Nube | — | Tiene prioridad sobre `DB_*` |
| `DB_HOST` | Local | `localhost` | |
| `DB_PORT` | No | `3306` | |
| `DB_USER` | Local | `root` | |
| `DB_PASSWORD` | Local | vacío en XAMPP | |
| `DB_NAME` | Local | `db_hogar_style` | |
| `DB_SSL` | Nube | `false` local / `true` nube | |
| `DB_SSL_REJECT_UNAUTHORIZED` | No | `true` | |
| `DB_SSL_CA` | No | — | Certificado del proveedor |
| `DB_CONNECTION_LIMIT` | No | `10` | |
| `DB_CONNECT_TIMEOUT` | No | `10000` | ms |
| `JWT_SECRET` | Sí en producción | cadena aleatoria | ≥32 caracteres en producción |
| `JWT_EXPIRES_IN` | No | `24h` | |
| `BCRYPT_SALT_ROUNDS` | No | `10` | |
| `CORS_ORIGINS` | Producción | — | Orígenes separados por coma |
| `CORS_ALLOW_NETLIFY` | No | `true` | |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | 15 minutos |
| `RATE_LIMIT_MAX` | No | `3000` | |
| `AUTH_RATE_LIMIT_WINDOW_MS` | No | `900000` | |
| `AUTH_RATE_LIMIT_MAX` | No | `200` | |

Generar secreto:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

> En producción, `server.js` termina el proceso si `JWT_SECRET` falta, es menor de 32 caracteres o conserva el valor de ejemplo.

### 4.3 Configuración del frontend

```bash
cd frontend
copy .env.example .env
```

| Variable | Local | Producción |
|---|---|---|
| `VITE_API_URL` | `/api` | `https://<backend>.onrender.com/api` |
| `VITE_APP_NAME` | Opcional | Opcional |
| `VITE_REPO_URL` | Opcional | Opcional |

El proxy de desarrollo está en `frontend/vite.config.js`: `/api` → `http://localhost:3000`.

---

## 5. Base de datos

### 5.1 Crear la base local

Con MySQL/MariaDB en ejecución:

```bash
mysql -u root -p < database/create_database.sql
mysql -u root -p db_hogar_style < database/schema.sql
```

`create_database.sql` es para desarrollo local. En un proveedor gestionado normalmente la base ya existe y solo se aplica `schema.sql`:

```bash
mysql -h <host> -P <puerto> -u <usuario> -p <base> < database/schema.sql
```

### 5.2 Datos demo (solo desarrollo)

```bash
mysql -u root -p db_hogar_style < database/seed_demo.sql
```

Crea usuarios `admin/admin123` y `vendedor1/vendedor123`, productos y movimientos de ejemplo.

> **Nunca** importes `seed_demo.sql` en producción.

### 5.3 Crear un administrador seguro

El script `scripts/crear-admin.js` crea o actualiza un administrador sin cargar datos demo.

Variables:

| Variable | Default |
|---|---|
| `ADMIN_USUARIO` | `admin` |
| `ADMIN_PASSWORD` | Solicita por consola si no se define |
| `ADMIN_EMAIL` | `admin@hogarstyle.local` |
| `ADMIN_NOMBRE` | `Administrador Sistema` |

Ejemplo:

```bash
ADMIN_USUARIO=admin ADMIN_PASSWORD='ClaveSegura2026!' ADMIN_EMAIL=admin@dominio.com npm run db:admin
```

En PowerShell:

```powershell
$env:ADMIN_USUARIO="admin"; $env:ADMIN_PASSWORD="ClaveSegura2026!"; $env:ADMIN_EMAIL="admin@dominio.com"; npm run db:admin
```

### 5.4 Exportar e importar datos

Respaldo lógico (genera archivo en `database/exports/`, excluido de Git):

```bash
npm run db:export
```

Restauración en otra base:

```bash
CONFIRM_IMPORT=si DATABASE_URL='mysql://usuario:clave@host:3306/base' npm run db:import -- database/exports/<archivo>.sql
```

En PowerShell:

```powershell
$env:CONFIRM_IMPORT="si"; $env:DATABASE_URL="mysql://usuario:clave@host:3306/base"; npm run db:import -- database/exports/<archivo>.sql
```

Pasos recomendados para migrar a producción:

1. Crear la base gestionada.
2. Aplicar `database/schema.sql`.
3. Crear el administrador con `npm run db:admin`.
4. Exportar datos locales con `npm run db:export` (si aplica).
5. Importar con `CONFIRM_IMPORT=si npm run db:import -- <archivo>.sql` apuntando a la base destino.
6. Verificar conteos y relaciones.
7. No migrar usuarios demo ni contraseñas débiles.

### 5.5 Verificación rápida de datos

```sql
SELECT COUNT(*) AS usuarios FROM usuarios;
SELECT COUNT(*) AS productos FROM productos;
SELECT COUNT(*) AS movimientos FROM movimientos_inventario;
SELECT COUNT(*) AS alertas_activas FROM alertas_inventario WHERE estado = 'activa';
```

---

## 6. Ejecución local

### 6.1 Backend

```bash
npm run dev    # nodemon
npm start      # node
```

Salida esperada:

```text
================================================
🚀 API Hogar Style en ejecución
   Local:   http://localhost:3000
   Docs:    http://localhost:3000/api/docs
   Health:  http://localhost:3000/health
   Entorno: development
================================================
```

### 6.2 Frontend

```bash
cd frontend
npm run dev
```

Abrir `http://localhost:5173`.

### 6.3 Verificaciones

```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/openapi.json
curl http://localhost:3000/api/productos   # debe responder 401 sin token
```

---

## 7. Pruebas

```bash
npm test
```

Cubre:

- Validación Joi.
- Reglas de alertas con conexión simulada.
- Integración real si la API está activa.

Si la API no está disponible, las pruebas de integración se omiten y las unitarias siguen ejecutándose.

Variables opcionales:

```env
API_BASE_URL=http://localhost:3000
TEST_ADMIN_USER=admin
TEST_ADMIN_PASSWORD=admin123
TEST_VENDOR_USER=vendedor1
TEST_VENDOR_PASSWORD=vendedor123
```

> Las pruebas de integración solo se ejecutan en `localhost`/`127.0.0.1`. Para un entorno remoto de pruebas usa `RUN_INTEGRATION_TESTS=true`; ten en cuenta que crean y desactivan un producto temporal.

Resultado esperado con servicios activos:

```text
tests 32
pass 32
fail 0
```

> Las pruebas de integración crean un producto temporal con SKU aleatorio y lo desactivan al finalizar. No eliminan datos existentes.

---

## 8. Compilación del frontend

```bash
cd frontend
npm run build
```

Salida en `frontend/dist/`:

- `index.html`
- `assets/*.css`
- `assets/*.js`

Vista previa local:

```bash
npm run preview
```

> `frontend/dist/` está excluido de Git; Netlify lo genera en cada despliegue.

---

## 9. Operación

### 9.1 Health check

```bash
curl -i http://localhost:3000/health
```

| Código | Significado |
|---|---|
| `200` | API y BD operativas |
| `503` | API viva, BD no responde |

Respuesta:

```json
{
  "error": false,
  "mensaje": "API y base de datos operativas.",
  "datos": {
    "servicio": "api-hogar-style",
    "version": "1.1.0",
    "api": "ok",
    "base_datos": "ok",
    "latencia_ms": 3,
    "entorno": "development",
    "uptime_segundos": 120,
    "timestamp": "2026-12-01T21:44:47.825Z"
  }
}
```

### 9.2 Logs

- La API registra método y ruta de cada petición (excepto health checks).
- Los errores internos se registran con `console.error` sin exponer secretos.
- En Render, revisa **Logs** del servicio.

### 9.3 Reinicio ordenado

La API maneja `SIGTERM` y `SIGINT`: deja de aceptar peticiones, cierra el pool y termina. Render lo usa en cada despliegue.

### 9.4 Rate limiting

Si un cliente legítimo recibe `429`, revisa:

- `RATE_LIMIT_MAX` / `AUTH_RATE_LIMIT_MAX`.
- Si hay un proxy delante, `trust proxy` ya está configurado para Render.

---

## 10. Mantenimiento

### 10.1 Respaldos

- Frecuencia sugerida: diaria en producción.
- Método: respaldo del proveedor MySQL + `npm run db:export` antes de cambios mayores.
- Conserva al menos 7–30 días según criticidad.
- Prueba periódicamente la restauración en una base de staging.

### 10.2 Actualización de dependencias

```bash
npm outdated
npm update
npm audit
npm test
```

En producción:

```bash
npm ci --omit=dev
```

> `npm audit` puede reportar vulnerabilidades en dependencias de desarrollo (`nodemon`/`minimatch`). No afectan al runtime de producción.

### 10.3 Cambios de esquema

El esquema actual es idempotente, pero no es un sistema de migraciones versionadas. Para cambios futuros:

1. Crear un archivo `database/migrations/YYYYMMDD_descripcion.sql`.
2. Probarlo en una base de staging.
3. Respaldar producción.
4. Aplicar y verificar.

### 10.4 Rotación de secretos

1. Generar un nuevo `JWT_SECRET`.
2. Actualizarlo en Render.
3. Redesplegar.
4. Todos los tokens previos quedan inválidos; los usuarios deben iniciar sesión otra vez.

### 10.5 Monitoreo recomendado

- `/health` cada 1–5 minutos.
- Espacio y conexiones de la base de datos.
- Errores `5xx` en logs.
- Latencia del health check.
- Uso de CPU/memoria del servicio.

---

## 11. Despliegue (resumen)

La guía completa está en [`DESPLIEGUE.md`](DESPLIEGUE.md).

### Backend en Render

1. Subir el repositorio a GitHub.
2. Crear un **Blueprint** con `render.yaml` o un **Web Service** manual.
3. Configurar `DATABASE_URL`, `JWT_SECRET` y `CORS_ORIGINS`.
4. Health check: `/health`.
5. Verificar `https://<backend>.onrender.com/health`.

### Frontend en Netlify

1. Conectar el repositorio.
2. Netlify detecta `netlify.toml` (`base=frontend`).
3. Configurar `VITE_API_URL=https://<backend>.onrender.com/api`.
4. Desplegar y probar login, CRUD y recarga de rutas profundas.

### Base de datos

1. Contratar/crear MySQL gestionado.
2. Permitir conexiones desde Render (IP o endpoint público con SSL).
3. Aplicar `schema.sql`.
4. Crear administrador.
5. Migrar datos si aplica.

---

## 12. Solución de problemas

| Error | Causa | Solución |
|---|---|---|
| `ECONNREFUSED` a MySQL | Servicio detenido o host/puerto incorrectos | Inicia MySQL; revisa `DB_HOST`/`DATABASE_URL` |
| `ER_ACCESS_DENIED_ERROR` | Usuario o clave incorrectos | Verifica credenciales y permisos |
| `ER_BAD_DB_ERROR` | Base inexistente | Créala o aplica `create_database.sql` |
| `SELF_SIGNED_CERT_IN_CHAIN` | SSL con CA no reconocida | Configura `DB_SSL_CA` o el CA del proveedor |
| `/health` 503 | BD caída | Revisa logs y conectividad; la API sigue viva |
| CORS bloqueado | Origen no autorizado | Agrega el dominio exacto a `CORS_ORIGINS` |
| Frontend apunta a localhost en producción | Falta `VITE_API_URL` | Configúrala en Netlify y redespliega |
| 401 constante | Token vencido o usuario inactivo | Inicia sesión; reactiva el usuario |
| 403 | Rol insuficiente | Usa una cuenta autorizada |
| 429 | Rate limit | Espera o ajusta límites |
| Netlify 404 al recargar | Falta redirección SPA | Verifica `_redirects` y `netlify.toml` |
| Render tarda en responder | Plan gratuito suspendido | Espera el arranque o usa un plan pago |

### Verificación de conectividad

```bash
# ¿Resuelve el host?
nslookup <host>

# ¿Abre el puerto?
Test-NetConnection <host> -Port 3306
```

---

## 13. Checklist de seguridad antes de producción

- [ ] `JWT_SECRET` aleatorio de ≥32 caracteres.
- [ ] Contraseñas demo eliminadas o cambiadas.
- [ ] `NODE_ENV=production`.
- [ ] `CORS_ORIGINS` con el dominio real.
- [ ] SSL de base de datos activo.
- [ ] Respaldos automáticos configurados.
- [ ] `/health` verificado desde Internet.
- [ ] Usuarios inactivos depurados.
- [ ] `.env` y exportaciones fuera de Git.
- [ ] `npm ci --omit=dev` usado en producción.
- [ ] Logs sin secretos.
- [ ] Rate limits acordes al tráfico esperado.

---

## 14. Contacto y referencias

- Repositorio: `https://github.com/jchodigital-cell/api-hogar-style.git`
- Swagger: `/api/docs`
- OpenAPI: `/api/openapi.json`
- Documentación: carpeta `docs/`
