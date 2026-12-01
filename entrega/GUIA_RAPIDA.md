# Guía Rápida de Ejecución — HOGAR STYLE

Comandos mínimos para levantar el sistema en local.

---

## 1. Backend

```bash
npm install
copy .env.example .env
npm run dev
```

Verificar:

```bash
curl http://localhost:3000/health
```

Debe responder `200` con `"base_datos":"ok"`.

---

## 2. Base de datos

Si es la primera vez:

```bash
mysql -u root -p < database/create_database.sql
mysql -u root -p db_hogar_style < database/schema.sql
```

Datos demo opcionales (solo local):

```bash
mysql -u root -p db_hogar_style < database/seed_demo.sql
```

Administrador de producción/local sin datos demo:

```bash
npm run db:admin
```

---

## 3. Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Abrir `http://localhost:5173`.

---

## 4. Pruebas

```bash
npm test
```

Resultado esperado con servicios activos:

```text
tests 32
pass 32
fail 0
```

---

## 5. Compilación

```bash
cd frontend
npm run build
```

Salida en `frontend/dist/`.

---

## 6. Credenciales demo

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | administrador |
| `vendedor1` | `vendedor123` | vendedor |

Solo existen si se importó `database/seed_demo.sql`. **No usar en producción.**

---

## 7. Enlaces útiles

- Swagger: `http://localhost:3000/api/docs`
- OpenAPI: `http://localhost:3000/api/openapi.json`
- Health: `http://localhost:3000/health`
- Frontend: `http://localhost:5173`

---

## 8. Problemas comunes

| Problema | Solución |
|---|---|
| `/health` 503 | Inicia MySQL y revisa `.env` |
| CORS | Agrega el origen a `CORS_ORIGINS` |
| 401 | Inicia sesión o revisa el token |
| 403 | Usa un rol con permisos |
| Frontend sin datos | Verifica `VITE_API_URL` y que la API esté activa |
| Build falla | Ejecuta `npm install` en `frontend/` |

---

## 9. Siguiente paso

Para publicar en Internet, sigue [`../docs/DESPLIEGUE.md`](../docs/DESPLIEGUE.md) y registra las URLs en [`../ENLACES_DESPLIEGUE.txt`](../ENLACES_DESPLIEGUE.txt).
