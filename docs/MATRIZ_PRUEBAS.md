# Matriz de Pruebas — HOGAR STYLE

**Sistema de Control de Inventarios · Miscelánea Hogar Style**  
Versión evaluada: **1.1.0**  
Entorno de ejecución: Windows 11 · Node.js 24 · MariaDB 10.4.32 (XAMPP) · API `http://localhost:3000` · Frontend `http://localhost:5173`

> Todas las pruebas registradas aquí se ejecutaron en el entorno local descrito. El despliegue público aún está pendiente, por lo que no se incluyen resultados de producción.

---

## 1. Resumen

| Tipo | Cantidad | Resultado |
|---|---:|---|
| Pruebas automatizadas (`npm test`) | 32 | ✅ 32 aprobadas |
| Pruebas manuales de API | 38 | ✅ 38 aprobadas |
| Pruebas de interfaz y compilación | 12 | ✅ 12 aprobadas |
| Pruebas de resiliencia y CORS | 4 | ✅ 4 aprobadas |
| **Total registrado** | **86** | **✅ Sin fallos abiertos** |

---

## 2. Pruebas automatizadas

Comando:

```bash
npm test
```

Resultado:

```text
tests 32
pass 32
fail 0
```

| ID | Archivo | Caso | Resultado |
|---|---|---|---|
| AUTO-01 | `tests/validacion.test.js` | Conversión de cadenas numéricas en producto | ✅ |
| AUTO-02 | `tests/validacion.test.js` | Valores por defecto de stock | ✅ |
| AUTO-03 | `tests/validacion.test.js` | Rechazo de precio negativo y nombre corto | ✅ |
| AUTO-04 | `tests/validacion.test.js` | Actualización de producto exige al menos un campo | ✅ |
| AUTO-05 | `tests/validacion.test.js` | Actualización con un campo válido | ✅ |
| AUTO-06 | `tests/validacion.test.js` | Movimiento rechaza cantidad cero, negativa o decimal | ✅ |
| AUTO-07 | `tests/validacion.test.js` | Movimiento descarta campos desconocidos | ✅ |
| AUTO-08 | `tests/validacion.test.js` | Registro rechaza correo inválido y clave corta | ✅ |
| AUTO-09 | `tests/validacion.test.js` | Registro acepta rol válido (el controlador lo fuerza) | ✅ |
| AUTO-10 | `tests/validacion.test.js` | Creación de usuario asigna vendedor por defecto | ✅ |
| AUTO-11 | `tests/validacion.test.js` | Actualización de usuario permite clave vacía | ✅ |
| AUTO-12 | `tests/validacion.test.js` | Alerta exige umbral entero no negativo | ✅ |
| AUTO-13 | `tests/validacion.test.js` | Categoría recorta espacios y rechaza vacío | ✅ |
| AUTO-14 | `tests/validacion.test.js` | Login exige usuario y contraseña | ✅ |
| AUTO-15 | `tests/alertas.test.js` | No crea alerta si el stock supera el mínimo | ✅ |
| AUTO-16 | `tests/alertas.test.js` | Crea alerta si el stock iguala el mínimo | ✅ |
| AUTO-17 | `tests/alertas.test.js` | No duplica alertas activas | ✅ |
| AUTO-18 | `tests/alertas.test.js` | Resuelve alertas al normalizarse el stock | ✅ |
| AUTO-19 | `tests/alertas.test.js` | No resuelve alertas si el stock sigue bajo | ✅ |
| AUTO-20 | `tests/alertas.test.js` | Sincronización con producto inexistente | ✅ |
| AUTO-21 | `tests/alertas.test.js` | Sincronización crea alerta de producto bajo | ✅ |
| AUTO-22 | `tests/alertas.test.js` | Sincronización resuelve producto normalizado | ✅ |
| AUTO-23 | `tests/api.test.js` | `/health` responde 200 con BD operativa | ✅ |
| AUTO-24 | `tests/api.test.js` | `/` publica documentación | ✅ |
| AUTO-25 | `tests/api.test.js` | `/api/openapi.json` es OpenAPI 3 | ✅ |
| AUTO-26 | `tests/api.test.js` | Ruta protegida sin token responde 401 | ✅ |
| AUTO-27 | `tests/api.test.js` | Login con clave incorrecta responde 401 | ✅ |
| AUTO-28 | `tests/api.test.js` | Login y `/auth/me` validan el token | ✅ |
| AUTO-29 | `tests/api.test.js` | Vendedor recibe 403 en usuarios | ✅ |
| AUTO-30 | `tests/api.test.js` | CRUD de producto con SKU único | ✅ |
| AUTO-31 | `tests/api.test.js` | Validaciones rechazan umbral y cantidad inválidos | ✅ |
| AUTO-32 | `tests/api.test.js` | Reporte tolera `dias=abc` | ✅ |

---

## 3. Pruebas manuales de API

Herramienta: `curl` / PowerShell `Invoke-WebRequest` / navegador.

| ID | Módulo | Caso | Resultado esperado | Resultado |
|---|---|---|---|---|
| API-01 | Sistema | `GET /` | JSON con servicio y documentación | ✅ |
| API-02 | Sistema | `GET /health` con BD activa | `200`, `base_datos: ok` | ✅ |
| API-03 | Sistema | `GET /api/health` | Igual que `/health` | ✅ |
| API-04 | Sistema | `GET /api/openapi.json` | Especificación OpenAPI 3 | ✅ |
| API-05 | Sistema | `GET /api/docs` | Swagger UI | ✅ |
| API-06 | Sistema | `GET /ruta-inexistente` | `404` con sugerencia | ✅ |
| API-07 | Auth | Login administrador | `200` + token + rol | ✅ |
| API-08 | Auth | Login vendedor | `200` + token + rol | ✅ |
| API-09 | Auth | Login con clave errónea | `401` | ✅ |
| API-10 | Auth | `GET /api/auth/me` con token | Datos del usuario | ✅ |
| API-11 | Auth | Ruta protegida sin token | `401` | ✅ |
| API-12 | Auth | Token de usuario inactivo | `403` | ✅ |
| API-13 | Auth | Registro público con `rol=administrador` | Se crea como `vendedor` | ✅ |
| API-14 | Auth | Registro con clave corta | `400` | ✅ |
| API-15 | Roles | Vendedor crea producto | `403` | ✅ |
| API-16 | Roles | Vendedor lista usuarios | `403` | ✅ |
| API-17 | Productos | Listar productos | `200` + arreglo | ✅ |
| API-18 | Productos | Crear producto | `201` + id | ✅ |
| API-19 | Productos | Consultar producto por id | `200` | ✅ |
| API-20 | Productos | Actualizar producto | `200` | ✅ |
| API-21 | Productos | SKU duplicado | `409` | ✅ |
| API-22 | Productos | Desactivar producto | `200` + estado inactivo | ✅ |
| API-23 | Productos | Precio negativo | `400` | ✅ |
| API-24 | Categorías | Listar categorías | `200` | ✅ |
| API-25 | Categorías | Renombrar categoría | `200` y actualiza productos | ✅ |
| API-26 | Categorías | Eliminar categoría | `200` y desasocia | ✅ |
| API-27 | Inventario | Consultar inventario actual | `200` con stock | ✅ |
| API-28 | Inventario | Registrar entrada | Stock aumenta + kardex | ✅ |
| API-29 | Inventario | Registrar salida | Stock disminuye + kardex | ✅ |
| API-30 | Inventario | Salida mayor al stock | `409` | ✅ |
| API-31 | Inventario | Cantidad cero | `400` | ✅ |
| API-32 | Inventario | Cantidad enviada como texto (`"5"`) | Se convierte a número | ✅ |
| API-33 | Inventario | Editar stock desde producto | Crea movimiento de ajuste | ✅ |
| API-34 | Alertas | Salida deja stock bajo mínimo | Crea alerta activa | ✅ |
| API-35 | Alertas | Entrada supera el mínimo | Resuelve alerta | ✅ |
| API-36 | Alertas | Configurar umbral negativo | `400` | ✅ |
| API-37 | Reportes | Reporte de inventario | `200` con datos | ✅ |
| API-38 | Reportes | Más vendidos con `dias=abc` | `200` (default 30) | ✅ |
| API-39 | Usuarios | Crear usuario | `201` | ✅ |
| API-40 | Usuarios | Login del usuario creado | `200` | ✅ |
| API-41 | Usuarios | Actualizar usuario | `200` | ✅ |
| API-42 | Usuarios | Desactivar usuario | `200` y bloqueo posterior | ✅ |
| API-43 | Usuarios | Listar usuarios como admin | `200` | ✅ |

> Nota: la numeración API incluye casos que también cubre la suite automatizada.

---

## 4. Pruebas de interfaz

| ID | Módulo | Caso | Resultado |
|---|---|---|---|
| UI-01 | Login | Inicio de sesión con credenciales válidas | ✅ |
| UI-02 | Login | Mensaje ante credenciales inválidas | ✅ |
| UI-03 | Dashboard | Indicadores, gráficas y listas cargan | ✅ |
| UI-04 | Productos | Crear, editar, buscar, filtrar y paginar | ✅ |
| UI-05 | Categorías | Renombrar y eliminar | ✅ |
| UI-06 | Inventario | Entrada y salida con confirmación | ✅ |
| UI-07 | Alertas | Listado, configuración y resolución | ✅ |
| UI-08 | Reportes | Inventario, más vendidos, CSV e impresión | ✅ |
| UI-09 | Usuarios | CRUD y asignación de roles | ✅ |
| UI-10 | Configuración | Estado de API/BD, sesión y preferencias | ✅ |
| UI-11 | Rutas | 403 y 404 renderizan correctamente | ✅ |
| UI-12 | Responsive | Vistas móviles de login, dashboard y productos | ✅ |

Evidencias: [`docs/capturas/`](capturas/).

Compilación de producción:

```bash
cd frontend
npm run build
```

Resultado:

```text
✓ 1712 modules transformed
dist/index.html                 0.74 kB
dist/assets/index-*.css        60.80 kB
dist/assets/index-*.js        386.66 kB
✓ built in ~3 s
```

---

## 5. Resiliencia y CORS

| ID | Caso | Acción | Resultado esperado | Resultado |
|---|---|---|---|---|
| RES-01 | BD detenida | Detener MySQL y consultar `/health` | `503`, API sigue viva | ✅ |
| RES-02 | BD restaurada | Reiniciar MySQL y consultar `/health` | `200` | ✅ |
| RES-03 | CORS permitido | Origen Netlify configurado | `200` | ✅ |
| RES-04 | CORS bloqueado | Origen `evil.example.com` | `403` | ✅ |

Prueba de CORS en modo producción (puerto temporal 3001):

```text
Origin: https://hogar-style.netlify.app  → 200
Origin: https://evil.example.com         → 403
```

---

## 6. Pruebas de seguridad

| ID | Caso | Resultado |
|---|---|---|
| SEC-01 | Contraseñas almacenadas con bcrypt (verificado en BD) | ✅ |
| SEC-02 | JWT requerido en rutas protegidas | ✅ |
| SEC-03 | Rol del token recargado desde la BD | ✅ |
| SEC-04 | Usuario inactivo no puede operar | ✅ |
| SEC-05 | Registro público no puede elevar rol | ✅ |
| SEC-06 | Consultas parametrizadas (sin concatenación de entrada) | ✅ |
| SEC-07 | Validación Joi rechaza tipos y longitudes inválidas | ✅ |
| SEC-08 | Cabeceras Helmet presentes | ✅ |
| SEC-09 | Rate limit activo en `/api` y `/api/auth` | ✅ |
| SEC-10 | `.env`, respaldos y `node_modules` fuera de Git | ✅ |
| SEC-11 | Producción exige `JWT_SECRET` fuerte | ✅ |
| SEC-12 | Errores internos no exponen detalle en producción | ✅ |

---

## 7. Cómo reproducir

### 7.1 Preparación

```bash
npm install
npm test
```

### 7.2 Con servicios activos

```bash
# Terminal 1: base de datos
# (XAMPP o servicio local de MySQL/MariaDB)

# Terminal 2: API
npm run dev

# Terminal 3: frontend
cd frontend
npm run dev
```

### 7.3 Suite de integración

```bash
API_BASE_URL=http://localhost:3000 npm test
```

### 7.4 Verificación de salud

```bash
curl -i http://localhost:3000/health
```

---

## 8. Datos de prueba

- Se creó un producto temporal con SKU aleatorio y se desactivó al finalizar.
- Se crearon usuarios temporales y se desactivaron.
- Los datos de demostración se limpiaron de la base local tras las pruebas.
- No se ejecutaron operaciones destructivas sobre datos reales.

---

## 9. Conclusión

La versión **1.1.0** supera las pruebas unitarias, de integración, de interfaz, de seguridad y de resiliencia ejecutadas en el entorno local. No quedan defectos conocidos abiertos.

## 10. Verificación en producción (2026-12-01)

Despliegue real verificado en **https://hogar-style.netlify.app** (Netlify) +
**https://api-hogar-style.onrender.com** (Render) + **TiDB Cloud Serverless**
(MySQL compatible, SSL). Evidencia tomada el 2026-12-01:

| Prueba | Resultado | Notas |
|---|---|---|
| GET /health | 200 `api=ok`, `base_datos=ok`, `entorno=production` | base de datos TiDB Serverless |
| POST /api/auth/login (admin) | 200 `rol=administrador`, JWT emitido | contraseña no almacenada en repo |
| GET /api/openapi.json | 200 | OpenAPI 3 |
| Swagger /api/docs | disponible | |
| CORS preflight desde Netlify | 204 + Access-Control-Allow-Origin correcto | CORS_ORIGINS + CORS_ALLOW_NETLIFY |
| Login desde origen Netlify | 200 + token | fetch real con CORS |
| SPA deep-link (/productos) | 200 rewrite a /index.html | Netlify |
| Base de datos | esquema aplicado; sin seed demo; 0 datos inventados | admin provisionado con scripts/crear-admin.js |
| CRUD productos/inventario/alertas/reportes/usuarios | verificado local (32 pruebas) + auth producción | login producción verificado |

URLs reales y detalle en `ENLACES_DESPLIEGUE.txt`.
