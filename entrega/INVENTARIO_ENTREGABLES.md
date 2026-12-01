# Inventario de Entregables — HOGAR STYLE

**Versión:** 1.1.0  
**Fecha:** 2026-12-01

---

## 1. Resumen

| Métrica | Valor |
|---|---:|
| Archivos fuente y documentación (sin imágenes) | ~140 |
| Líneas de código y documentación | ~21.900 |
| Capturas de pantalla | 19 |
| Pruebas automatizadas | 32 |
| Endpoints documentados | 20 rutas OpenAPI |
| Tablas de base de datos | 4 |

---

## 2. Raíz del repositorio

| Archivo | Propósito |
|---|---|
| `server.js` | Punto de entrada de la API, CORS, health checks, Swagger y cierre ordenado |
| `package.json` | Dependencias y scripts del backend |
| `package-lock.json` | Resolución reproducible de dependencias |
| `README.md` | Documentación general y guía de inicio |
| `netlify.toml` | Build, SPA y cabeceras del frontend |
| `render.yaml` | Blueprint del backend en Render |
| `Procfile` | Start command para PaaS |
| `.env.example` | Variables locales del backend |
| `.env.production.example` | Variables de producción del backend |
| `.gitignore` | Exclusión de secretos, dependencias y artefactos |
| `ENLACES_DESPLIEGUE.txt` | Estado y URLs de despliegue |

---

## 3. Backend

| Carpeta/archivo | Contenido |
|---|---|
| `config/db.js` | Pool MySQL, `DATABASE_URL`, SSL, reintentos y health |
| `controllers/authController.js` | Registro, login y sesión actual |
| `controllers/productController.js` | CRUD y ajuste de stock |
| `controllers/inventoryController.js` | Entradas, salidas e inventario actual |
| `controllers/movementController.js` | Kardex |
| `controllers/alertController.js` | Resolución manual de alertas |
| `controllers/alertsReportsController.js` | Alertas y reportes |
| `controllers/categoryController.js` | Categorías derivadas |
| `controllers/userController.js` | Administración de usuarios |
| `middleware/authMiddleware.js` | Validación JWT + usuario en BD |
| `middleware/roleMiddleware.js` | Autorización por rol |
| `middleware/validate.js` | Esquemas Joi |
| `middleware/rateLimit.js` | Límites global y de autenticación |
| `routes/*.js` | Definición de endpoints |
| `utils/alerts.js` | Sincronización de alertas |

---

## 4. Base de datos

| Archivo | Propósito |
|---|---|
| `database/create_database.sql` | Crea la base de datos local |
| `database/schema.sql` | Tablas, índices, FKs y checks |
| `database/seed_demo.sql` | Datos demo (solo local) |

---

## 5. Scripts

| Archivo | Propósito |
|---|---|
| `scripts/crear-admin.js` | Crea/actualiza administrador |
| `scripts/export-db.js` | Respaldo lógico |
| `scripts/import-db.js` | Restauración lógica |

---

## 6. Pruebas

| Archivo | Propósito |
|---|---|
| `tests/validacion.test.js` | 14 pruebas de esquemas Joi |
| `tests/alertas.test.js` | 8 pruebas de alertas con conexión simulada |
| `tests/api.test.js` | 10 pruebas de integración HTTP |

---

## 7. Frontend

| Carpeta | Contenido |
|---|---|
| `frontend/src/pages/` | 12 páginas funcionales |
| `frontend/src/components/ui/` | Componentes reutilizables |
| `frontend/src/components/layout/` | Layout, sidebar y topbar |
| `frontend/src/components/products/` | Formulario de producto |
| `frontend/src/components/inventory/` | Movimientos |
| `frontend/src/components/alerts/` | Configuración de umbral |
| `frontend/src/components/categories/` | Renombrado |
| `frontend/src/components/dashboard/` | Gráficas y listas |
| `frontend/src/services/` | Servicios Axios |
| `frontend/src/context/` | Auth, preferencias y toasts |
| `frontend/src/hooks/` | Hooks reutilizables |
| `frontend/src/config/` | API, navegación, permisos y constantes |
| `frontend/src/routes/` | Rutas protegidas y por rol |
| `frontend/src/styles/` | Tokens, base, layout, componentes y páginas |
| `frontend/src/utils/` | Formato, validación, JWT y CSV |
| `frontend/README.md` | Documentación del cliente |
| `frontend/.env.example` | Variables de Vite |

---

## 8. Documentación

| Archivo | Contenido |
|---|---|
| `docs/ARQUITECTURA.md` | Componentes, capas, modelo, flujos, seguridad y decisiones |
| `docs/MANUAL_TECNICO.md` | Instalación, configuración, operación y mantenimiento |
| `docs/MANUAL_USUARIO.md` | Guía funcional por rol y módulo |
| `docs/MATRIZ_PRUEBAS.md` | Casos, resultados y evidencias |
| `docs/DESPLIEGUE.md` | Guía Netlify + Render + MySQL |
| `docs/openapi.json` | Especificación OpenAPI 3 |
| `docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md` | Informe técnico SENA |
| `docs/capturas/*.png` | 19 evidencias gráficas |

---

## 9. Paquete de entrega

| Archivo | Contenido |
|---|---|
| `entrega/LEEME_PRIMERO.md` | Índice y estado de la entrega |
| `entrega/CHECKLIST_ENTREGA.md` | Checklist de aceptación |
| `entrega/INVENTARIO_ENTREGABLES.md` | Este documento |
| `entrega/GUIA_RAPIDA.md` | Comandos esenciales |
| `entrega/ENLACES_DESPLIEGUE.txt` | Copia del estado de despliegue |

---

## 10. Excluido de la entrega

| Elemento | Motivo |
|---|---|
| `.env` | Contiene secretos |
| `node_modules/` | Dependencias instalables |
| `frontend/dist/` | Se genera con `npm run build` |
| `database/exports/` | Puede contener datos reales |
| Archivos `.log` | Artefactos de ejecución |
| Credenciales de proveedores | Seguridad |

---

## 11. Verificación de integridad

Antes de entregar:

```bash
npm test
cd frontend && npm run build
```

Comprobaciones:

- [x] 32 pruebas aprobadas.
- [x] Build del frontend exitoso.
- [x] Sin `.env` ni respaldos versionados.
- [x] Documentación enlazada.
- [x] Capturas disponibles.
- [ ] URLs de producción (pendiente de despliegue).
