# Guía de Despliegue — HOGAR STYLE

**API en Render · Frontend en Netlify · MySQL/MariaDB gestionado**

---

## 1. Estado actual

| Elemento | Estado |
|---|---|
| Configuración de despliegue en el repositorio | ✅ Lista (`netlify.toml`, `render.yaml`, `Procfile`, `_redirects`) |
| Backend probado en local | ✅ |
| Frontend compilado en local | ✅ |
| Base de datos MySQL gestionada | ⏳ No aprovisionada |
| Backend desplegado en Render | ⏳ Pendiente |
| Frontend desplegado en Netlify | ⏳ Pendiente |
| URLs públicas verificadas | ⏳ Pendientes |

> **Requisito previo:** este despliegue implica crear cuentas y, posiblemente, contratar servicios. No se ha ejecutado ningún gasto ni aprovisionamiento sin autorización. Las URLs reales se registrarán en [`../ENLACES_DESPLIEGUE.txt`](../ENLACES_DESPLIEGUE.txt).

---

## 2. Arquitectura objetivo

```text
https://<sitio>.netlify.app
        │  VITE_API_URL
        ▼
https://<backend>.onrender.com
        │  DATABASE_URL + TLS
        ▼
MySQL/MariaDB gestionado
```

| Servicio | Plan sugerido | Notas |
|---|---|---|
| Netlify | Free/Starter | Hosting estático y CDN |
| Render | Free/Starter | El plan free suspende por inactividad |
| MySQL | Free/Starter del proveedor | Debe permitir conexiones externas con SSL |

---

## 3. Prerrequisitos

1. Repositorio actualizado en GitHub (`main`).
2. Cuenta en Netlify.
3. Cuenta en Render.
4. Proveedor MySQL/MariaDB con conexión externa y SSL.
5. Autorización explícita para crear los recursos.
6. `JWT_SECRET` fuerte generado.
7. Acceso al panel de cada proveedor.

Generar secreto:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

---

## 4. Paso 1 — Aprovisionar MySQL/MariaDB

### 4.1 Opciones de proveedor

| Proveedor | Ventaja | Consideración |
|---|---|---|
| Railway (MySQL) | Configuración rápida | Revisar plan y costos vigentes |
| TiDB Cloud Serverless | MySQL compatible, plan gratuito ($0), SSL | Límites de 5 GiB / 50M RU; no es MySQL Oracle 100% |
| Aiven (MySQL) | SSL y respaldos | MySQL NO tiene plan gratuito (mínimo Developer $5/mes) |
| Clever Cloud | MySQL gestionado | Revisar región y límites |
| DigitalOcean Managed MySQL | Robusto | Plan de pago |
| AWS RDS / Azure | Empresarial | Mayor complejidad y costo |
| Hosting tradicional con MySQL | Bajo costo | Verificar acceso remoto y SSL |

> Los planes gratuitos cambian con frecuencia. Confirma disponibilidad, región, límites y costo antes de contratar.

### 4.2 Crear la base

1. Crea una instancia MySQL/MariaDB.
2. Anota:
   - Host.
   - Puerto.
   - Usuario.
   - Contraseña.
   - Nombre de la base.
   - Certificado CA (si aplica).
3. Permite conexiones desde Render:
   - Si el proveedor ofrece lista de IPs, consulta los rangos de salida de Render.
   - Si no, habilita acceso público con SSL y una contraseña fuerte.
4. Verifica la conexión:

```bash
mysql -h <HOST> -P <PUERTO> -u <USUARIO> -p <BASE>
```

### 4.3 Aplicar el esquema

```bash
mysql -h <HOST> -P <PUERTO> -u <USUARIO> -p <BASE> < database/schema.sql
```

> No ejecutes `database/create_database.sql` en un proveedor gestionado: normalmente la base ya existe y el usuario no tiene permisos para crearla. Tampoco importes `database/seed_demo.sql` en producción.

### 4.4 Crear el administrador

Con la configuración apuntando a la base remota:

```bash
ADMIN_USUARIO=admin ADMIN_PASSWORD='<CLAVE_SEGURA>' ADMIN_EMAIL=admin@dominio.com npm run db:admin
```

PowerShell:

```powershell
$env:DB_HOST="<HOST>"
$env:DB_PORT="<PUERTO>"
$env:DB_USER="<USUARIO>"
$env:DB_PASSWORD="<CLAVE>"
$env:DB_NAME="<BASE>"
$env:DB_SSL="true"
$env:ADMIN_USUARIO="admin"
$env:ADMIN_PASSWORD="<CLAVE_SEGURA>"
$env:ADMIN_EMAIL="admin@dominio.com"
npm run db:admin
```

### 4.5 Migrar datos existentes (opcional)

```bash
npm run db:export
CONFIRM_IMPORT=si DATABASE_URL='mysql://<USUARIO>:<CLAVE>@<HOST>:<PUERTO>/<BASE>' npm run db:import -- database/exports/<archivo>.sql
```

Después:

- Verifica conteos de usuarios, productos, movimientos y alertas.
- Elimina usuarios demo.
- Rota contraseñas débiles.

### 4.6 Cadena de conexión

Formato:

```text
mysql://<USUARIO>:<CLAVE_URL_ENCODED>@<HOST>:<PUERTO>/<BASE>
```

Si la contraseña contiene caracteres especiales (`@`, `:`, `/`, `#`), codifícalos en URL.

---

## 5. Paso 2 — Desplegar el backend en Render

### 5.1 Opción A: Blueprint (recomendado)

1. En Render: **New → Blueprint**.
2. Conecta el repositorio `api-hogar-style`.
3. Render lee `render.yaml`.
4. Completa las variables marcadas con `sync: false`:
   - `DATABASE_URL`
   - `CORS_ORIGINS`
5. `JWT_SECRET` se genera automáticamente; puedes reemplazarlo por uno propio.
6. Confirma la creación.

### 5.2 Opción B: Web Service manual

| Campo | Valor |
|---|---|
| Environment | Node |
| Build Command | `npm ci --omit=dev` |
| Start Command | `npm start` |
| Health Check Path | `/health` |
| Branch | `main` |
| Auto Deploy | Sí |

### 5.3 Variables de entorno en Render

| Variable | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Render lo inyecta; no lo fijes salvo que el proveedor lo exija |
| `DATABASE_URL` | `mysql://...` |
| `DB_SSL` | `true` |
| `DB_SSL_REJECT_UNAUTHORIZED` | `true` |
| `DB_SSL_CA` | Solo si el proveedor lo requiere |
| `JWT_SECRET` | Secreto de ≥32 caracteres |
| `JWT_EXPIRES_IN` | `24h` |
| `CORS_ORIGINS` | `https://<sitio>.netlify.app` |
| `CORS_ALLOW_NETLIFY` | `true` |
| `RATE_LIMIT_MAX` | `600` |
| `AUTH_RATE_LIMIT_MAX` | `20` |

> Si `JWT_SECRET` es débil o falta, la API termina el proceso a propósito.

### 5.4 Verificar el backend

```bash
curl -i https://<backend>.onrender.com/health
curl https://<backend>.onrender.com/
curl -i https://<backend>.onrender.com/api/productos   # 401 esperado
```

Criterios de aceptación:

- `/health` → `200` y `base_datos: "ok"`.
- `/api/docs` carga Swagger.
- `/api/productos` sin token → `401`.
- No hay errores de conexión en los logs de Render.

---

## 6. Paso 3 — Desplegar el frontend en Netlify

### 6.1 Importar el sitio

1. En Netlify: **Add new site → Import an existing project**.
2. Conecta GitHub y selecciona el repositorio.
3. Netlify detecta `netlify.toml`:
   - Base: `frontend`
   - Build: `npm ci && npm run build`
   - Publish: `dist`
4. Configura la variable:
   - `VITE_API_URL` = `https://<backend>.onrender.com/api`
5. Despliega.

### 6.2 Verificar el frontend

- Abre `https://<sitio>.netlify.app`.
- Inicia sesión con el administrador creado.
- Recarga una ruta profunda (ej. `/productos`) y confirma que no da 404.
- Revisa la consola del navegador: sin errores de CORS.
- En **Configuración**, confirma API y BD operativas.

### 6.3 Dominio personalizado (opcional)

1. Netlify: **Domain settings → Add custom domain**.
2. Configura DNS según las instrucciones.
3. Agrega el dominio a `CORS_ORIGINS` en Render.
4. Redespliega el backend.
5. Verifica HTTPS.

---

## 7. Paso 4 — Verificación integral

### 7.1 API

```bash
BASE=https://<backend>.onrender.com

curl -s $BASE/health
curl -s $BASE/api/openapi.json | head
curl -i $BASE/api/productos

TOKEN=$(curl -s -X POST $BASE/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usuario":"admin","password":"<CLAVE>"}' | jq -r '.datos.token')

curl -s $BASE/api/auth/me -H "Authorization: Bearer $TOKEN"
curl -s $BASE/api/productos -H "Authorization: Bearer $TOKEN"
```

### 7.2 Flujo funcional mínimo

1. Login administrador.
2. Crear categoría/producto de prueba.
3. Registrar entrada.
4. Registrar salida.
5. Forzar stock bajo y verificar alerta.
6. Resolver con una entrada.
7. Generar reportes.
8. Crear usuario vendedor.
9. Verificar que el vendedor no puede administrar usuarios ni crear productos.
10. Desactivar y limpiar los datos de prueba.

### 7.3 CORS

Desde el navegador, en la consola del sitio Netlify:

```js
fetch('https://<backend>.onrender.com/health')
  .then((r) => r.json())
  .then(console.log);
```

Debe responder sin error de CORS. Un origen no autorizado debe recibir `403`.

### 7.4 Lista de verificación final

- [ ] `/health` responde 200 desde Internet.
- [ ] Swagger accesible.
- [ ] Login funciona desde Netlify.
- [ ] CRUD de productos funciona.
- [ ] Entradas y salidas actualizan stock.
- [ ] Alertas se crean y resuelven.
- [ ] Reportes cargan.
- [ ] Usuarios y roles funcionan.
- [ ] 403/404 funcionan.
- [ ] Recarga de rutas profundas funciona.
- [ ] CORS permite solo el dominio correcto.
- [ ] No hay secretos en el repositorio.
- [ ] Respaldos configurados.
- [ ] URLs registradas en `ENLACES_DESPLIEGUE.txt`.

---

## 8. Paso 5 — Registrar las URLs

Edita [`../ENLACES_DESPLIEGUE.txt`](../ENLACES_DESPLIEGUE.txt) con:

- URL del frontend.
- URL de la API.
- URL de Swagger.
- URL del repositorio.
- Fecha y hora de verificación.
- Resultado de `/health`.
- Proveedor MySQL (sin credenciales).

No incluyas usuarios, contraseñas, cadenas de conexión ni secretos.

---

## 9. Costos y autorización

| Recurso | Costo posible |
|---|---|
| Netlify | $0 en plan básico |
| Render | $0 con limitaciones o plan pago |
| MySQL gestionado | $0–$15+/mes según proveedor |
| Dominio | Opcional, costo anual |

Antes de contratar:

1. Confirma el proveedor y el plan.
2. Confirma el método de pago.
3. Autoriza el gasto.
4. Documenta la decisión.

> Sin autorización explícita no se debe crear ningún recurso de pago.

---

## 10. Rollback

### Backend

- Render conserva despliegues anteriores: **Deploys → Rollback**.
- Si el fallo es de configuración, corrige la variable y redespliega.

### Frontend

- Netlify permite **Deploys → Publish deploy** de una versión anterior.

### Base de datos

- Restaura el respaldo más reciente.
- Aplica el esquema si la restauración es parcial.
- Verifica integridad antes de reabrir el servicio.

---

## 11. Solución de problemas

| Síntoma | Causa probable | Acción |
|---|---|---|
| Render no arranca | `JWT_SECRET` débil o ausente | Configura uno de ≥32 caracteres |
| `/health` 503 | BD inaccesible o SSL incorrecto | Revisa `DATABASE_URL`, `DB_SSL`, firewall |
| `ECONNREFUSED` | Host/puerto incorrectos | Corrige la cadena de conexión |
| `SELF_SIGNED_CERT_IN_CHAIN` | CA no configurada | Agrega `DB_SSL_CA` |
| CORS 403 | Origen no incluido | Actualiza `CORS_ORIGINS` y redespliega |
| Frontend llama a localhost | `VITE_API_URL` ausente | Configúrala en Netlify |
| Netlify 404 al recargar | Redirección SPA ausente | Verifica `_redirects` y `netlify.toml` |
| Primer acceso lento | Plan free suspendido | Espera el arranque o cambia de plan |
| Login 401 en producción | Usuario no creado o clave incorrecta | Ejecuta `db:admin` contra la base remota |

---

## 12. Seguridad post-despliegue

- [ ] Contraseñas demo eliminadas.
- [ ] Administrador con clave fuerte.
- [ ] `CORS_ORIGINS` restringido.
- [ ] SSL de BD activo.
- [ ] Respaldos automáticos activos.
- [ ] Monitoreo de `/health`.
- [ ] Logs revisados.
- [ ] Rate limits ajustados.
- [ ] Dominio con HTTPS.
- [ ] Sin secretos en GitHub.
- [ ] Dependencias de producción auditadas.

---

## 13. Pendientes para completar el despliegue

| # | Tarea | Responsable | Estado |
|---|---|---|---|
| 1 | Autorizar proveedor y costo | Usuario | ⏳ |
| 2 | Crear MySQL gestionado | Despliegue | ⏳ |
| 3 | Aplicar esquema y administrador | Despliegue | ⏳ |
| 4 | Crear servicio Render | Despliegue | ⏳ |
| 5 | Crear sitio Netlify | Despliegue | ⏳ |
| 6 | Verificación integral | QA | ⏳ |
| 7 | Publicar URLs reales | Despliegue | ⏳ |

Cuando estas tareas se completen, actualiza este documento, `ENLACES_DESPLIEGUE.txt` y `docs/MATRIZ_PRUEBAS.md` con la evidencia de producción.
