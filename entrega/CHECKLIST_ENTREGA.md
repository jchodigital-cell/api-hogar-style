# Checklist de Entrega — HOGAR STYLE

**Versión:** 1.1.0  
**Fecha de revisión:** 2026-12-01

---

## 1. Entregables

| # | Entregable | Ubicación | Estado |
|---|---|---|---|
| 1 | API REST funcional | Raíz (`server.js`, `controllers/`, `routes/`) | ✅ |
| 2 | Frontend React | `frontend/` | ✅ |
| 3 | Esquema de base de datos | `database/schema.sql` | ✅ |
| 4 | Creación de base local | `database/create_database.sql` | ✅ |
| 5 | Datos demo (solo local) | `database/seed_demo.sql` | ✅ |
| 6 | Script de administrador | `scripts/crear-admin.js` | ✅ |
| 7 | Exportación/importación de datos | `scripts/export-db.js`, `scripts/import-db.js` | ✅ |
| 8 | Pruebas automatizadas | `tests/` | ✅ |
| 9 | Documentación de API | `docs/openapi.json`, Swagger | ✅ |
| 10 | README general | `README.md` | ✅ |
| 11 | README del frontend | `frontend/README.md` | ✅ |
| 12 | Arquitectura | `docs/ARQUITECTURA.md` | ✅ |
| 13 | Manual técnico | `docs/MANUAL_TECNICO.md` | ✅ |
| 14 | Manual de usuario | `docs/MANUAL_USUARIO.md` | ✅ |
| 15 | Matriz de pruebas | `docs/MATRIZ_PRUEBAS.md` | ✅ |
| 16 | Guía de despliegue | `docs/DESPLIEGUE.md` | ✅ |
| 17 | Informe técnico SENA | `docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md` | ✅ |
| 18 | Capturas de pantalla | `docs/capturas/` (19 imágenes) | ✅ |
| 19 | Configuración Netlify | `netlify.toml`, `frontend/public/_redirects` | ✅ |
| 20 | Configuración Render | `render.yaml`, `Procfile` | ✅ |
| 21 | Plantillas de entorno | `.env.example`, `.env.production.example`, `frontend/.env.example` | ✅ |
| 22 | Enlaces de despliegue | `ENLACES_DESPLIEGUE.txt` | ⏳ Pendiente de URLs |

---

## 2. Checklist funcional

- [x] Login con JWT.
- [x] Cierre de sesión y manejo de token vencido.
- [x] Dashboard con indicadores.
- [x] CRUD de productos.
- [x] Búsqueda, filtros, orden, paginación y CSV.
- [x] Categorías derivadas: renombrar y eliminar.
- [x] Inventario actual.
- [x] Entradas de inventario.
- [x] Salidas con validación de stock.
- [x] Kardex de movimientos.
- [x] Alertas automáticas de stock mínimo.
- [x] Configuración de umbral.
- [x] Resolución de alertas.
- [x] Reporte de inventario.
- [x] Reporte de más vendidos.
- [x] Administración de usuarios y roles.
- [x] Rutas protegidas por sesión y por rol.
- [x] Páginas 403 y 404.
- [x] Diseño responsivo.
- [x] Exportación e impresión de reportes.

---

## 3. Checklist técnico

- [x] Variables de entorno documentadas.
- [x] Sin credenciales en el código ni en Git.
- [x] Validación Joi en escrituras.
- [x] Consultas parametrizadas.
- [x] Transacciones en inventario.
- [x] Bloqueo de fila (`FOR UPDATE`).
- [x] Alertas sincronizadas.
- [x] Manejo central de errores.
- [x] Health checks.
- [x] Swagger/OpenAPI.
- [x] CORS por lista blanca.
- [x] Helmet y rate limiting.
- [x] Arranque degradado si la BD falla.
- [x] Cierre ordenado.
- [x] Scripts de respaldo/restauración.
- [x] Compilación de producción del frontend.
- [x] `.gitignore` correcto.
- [x] Repositorio GitHub configurado.

---

## 4. Checklist de pruebas

- [x] 32 pruebas automatizadas aprobadas.
- [x] Pruebas manuales de API.
- [x] Pruebas de interfaz.
- [x] Pruebas de roles y permisos.
- [x] Pruebas de validación.
- [x] Pruebas de resiliencia (BD caída/restaurada).
- [x] Pruebas de CORS.
- [x] Evidencias gráficas.
- [ ] Pruebas en producción (pendientes de despliegue).

---

## 5. Checklist de despliegue

- [x] `netlify.toml` preparado.
- [x] `render.yaml` preparado.
- [x] `Procfile` preparado.
- [x] `_redirects` preparado.
- [x] Plantillas de variables de producción.
- [x] Guía de despliegue.
- [ ] Autorización de proveedor y costo.
- [ ] MySQL gestionado aprovisionado.
- [ ] Esquema aplicado en producción.
- [ ] Administrador de producción creado.
- [ ] Backend desplegado en Render.
- [ ] Frontend desplegado en Netlify.
- [ ] Verificación integral en producción.
- [ ] URLs reales publicadas.

---

## 6. Criterios de aceptación

La entrega se considera completa cuando:

1. `npm test` finaliza con 0 fallos.
2. `npm run build` en `frontend/` finaliza correctamente.
3. `/health` responde `200` con base de datos operativa.
4. Los módulos funcionales operan contra MySQL real.
5. No hay secretos versionados.
6. La documentación permite reproducir el entorno.
7. (Fase de despliegue) Las URLs públicas están verificadas y registradas.

---

## 7. Observaciones

- El despliegue público está **pendiente** y no debe declararse como completado.
- Las capturas corresponden al entorno local.
- Los datos demo no forman parte de la entrega de producción.
- La matriz de pruebas se actualizará tras validar los servicios en la nube.

---

**Firma de conformidad local:** ✅ Verificado en entorno local el 2026-12-01  
**Firma de conformidad de producción:** ⏳ Pendiente
