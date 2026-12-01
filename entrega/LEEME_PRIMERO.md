# LEEME PRIMERO — Paquete de Entrega

**HOGAR STYLE · Sistema de Control de Inventarios**  
**Miscelánea Hogar Style · SENA ADSO**  
Versión **1.1.0** · Diciembre de 2026

---

## 1. Qué contiene esta entrega

Este paquete reúne el sistema completo y su documentación:

| Elemento | Ubicación |
|---|---|
| API REST (Node.js + Express + MySQL/MariaDB) | Raíz del repositorio |
| Frontend SPA (React + Vite) | `frontend/` |
| Base de datos y scripts | `database/` |
| Pruebas automatizadas | `tests/` |
| Documentación técnica y manuales | `docs/` |
| Capturas de pantalla | `docs/capturas/` |
| Configuración de despliegue | `netlify.toml`, `render.yaml`, `Procfile` |
| Estado y URLs de despliegue | `ENLACES_DESPLIEGUE.txt` |
| Checklist de aceptación | `entrega/CHECKLIST_ENTREGA.md` |
| Inventario de entregables | `entrega/INVENTARIO_ENTREGABLES.md` |
| Guía rápida de ejecución | `entrega/GUIA_RAPIDA.md` |

---

## 2. Estado de la entrega

| Componente | Estado |
|---|---|
| Código fuente completo | ✅ |
| Base de datos (esquema portable) | ✅ |
| Pruebas automatizadas (32) | ✅ |
| Documentación | ✅ |
| Compilación de producción del frontend | ✅ |
| Configuración de despliegue | ✅ |
| Despliegue público (Netlify + Render + MySQL) | ⏳ Pendiente de autorización y credenciales |
| URLs públicas | ⏳ No disponibles aún |

> **Importante:** el sistema está verificado en local, pero **no se declara en producción**. Cualquier afirmación de "sitio en vivo" debe hacerse solo después de completar `docs/DESPLIEGUE.md` y actualizar `ENLACES_DESPLIEGUE.txt` con URLs reales comprobadas.

---

## 3. Cómo revisar la entrega

### 3.1 Si eres evaluador o docente

1. Lee este archivo.
2. Abre [`CHECKLIST_ENTREGA.md`](CHECKLIST_ENTREGA.md).
3. Revisa [`../docs/MATRIZ_PRUEBAS.md`](../docs/MATRIZ_PRUEBAS.md).
4. Consulta las capturas en [`../docs/capturas/`](../docs/capturas/).
5. Lee el informe técnico: [`../docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md`](../docs/INFORME_TECNICO_GA7-220501096-AA4-EV03.md).
6. Verifica el repositorio y los commits.

### 3.2 Si eres desarrollador

1. Sigue [`GUIA_RAPIDA.md`](GUIA_RAPIDA.md).
2. Configura `.env` y la base de datos.
3. Ejecuta `npm test`.
4. Revisa [`../docs/ARQUITECTURA.md`](../docs/ARQUITECTURA.md) y [`../docs/MANUAL_TECNICO.md`](../docs/MANUAL_TECNICO.md).
5. Para publicar, sigue [`../docs/DESPLIEGUE.md`](../docs/DESPLIEGUE.md).

### 3.3 Si eres usuario final

1. Abre [`../docs/MANUAL_USUARIO.md`](../docs/MANUAL_USUARIO.md).
2. Solicita al administrador tu usuario y la URL de acceso.
3. Revisa la sección de roles y la de preguntas frecuentes.

---

## 4. Requisitos mínimos para ejecutar en local

- Node.js 18+ (recomendado 20/22).
- MySQL 8.x o MariaDB 10.4+.
- npm 9+.
- Navegador actualizado.

Comandos básicos:

```bash
npm install
npm test
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Detalle completo en [`GUIA_RAPIDA.md`](GUIA_RAPIDA.md).

---

## 5. Credenciales de demostración

Solo existen si se importó `database/seed_demo.sql` en un entorno local:

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | administrador |
| `vendedor1` | `vendedor123` | vendedor |

> **No usar en producción.** Crea el administrador real con `npm run db:admin` y elimina las cuentas demo.

---

## 6. Advertencias

- No incluyas archivos `.env` reales en la entrega.
- No incluyas exportaciones SQL con datos reales.
- No publiques `JWT_SECRET`, contraseñas ni cadenas de conexión.
- No afirmes que el sistema está desplegado hasta verificar las URLs.
- Los planes gratuitos de Render pueden suspender el servicio por inactividad.
- Revisa los costos antes de contratar cualquier proveedor.

---

## 7. Contacto

**Proyecto:** Sistema de Control de Inventarios — Miscelánea Hogar Style  
**Aprendiz:** Juan Carlos Hernández Olivar  
**Programa:** Análisis y Desarrollo de Software (ADSO) — SENA  
**Repositorio:** https://github.com/jchodigital-cell/api-hogar-style.git  
**Licencia:** MIT
