/**
 * server.js
 *
 * Punto de entrada principal de la API REST - Miscelánea Hogar Style.
 *
 * Arquitectura:
 *   - Node.js + Express 4
 *   - MySQL/MariaDB mediante mysql2 (pool de conexiones)
 *   - Autenticación JWT y autorización por roles
 *   - Configuración por variables de entorno (compatible con Render)
 *
 * Endpoints principales:
 *   - Auth:       POST /api/auth/register, POST /api/auth/login, GET /api/auth/me
 *   - Productos:  GET/POST /api/productos, GET/PUT/DELETE /api/productos/:id
 *   - Inventario: POST /api/inventario/entrada, POST /api/inventario/salida,
 *                 GET /api/inventario/actual, GET /api/inventario/movimientos
 *   - Alertas:    POST /api/alertas/configurar, GET /api/alertas/activas,
 *                 PUT /api/alertas/:id/resolver
 *   - Reportes:   GET /api/reportes/inventario, GET /api/reportes/mas-vendidos
 *   - Usuarios:   GET/POST /api/usuarios, PUT/DELETE /api/usuarios/:id
 *   - Categorías: GET /api/categorias, PUT/DELETE /api/categorias/:nombre
 *   - Sistema:    GET /health, GET /api/health, GET /api/docs
 */

require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');

const { pool, probarConexion, estadoBaseDatos } = require('./config/db');
const { esSecretoSeguro } = require('./config/jwt');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const alertsReportsRoutes = require('./routes/alertsReportsRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const userRoutes = require('./routes/userRoutes');
const { limitadorGlobal } = require('./middleware/rateLimit');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const esProduccion = process.env.NODE_ENV === 'production';
const VERSION = '1.1.0';

// Render (y otros PaaS) envían la IP real en X-Forwarded-For.
app.set('trust proxy', 1);
app.disable('x-powered-by');

// ============================================================================
// CORS
// ============================================================================

const origenesPermitidos = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
  .split(',')
  .map((origen) => origen.trim())
  .filter(Boolean);

const permitirNetlify = !['false', '0', 'no'].includes(
  String(process.env.CORS_ALLOW_NETLIFY ?? 'true').toLowerCase()
);

/**
 * Determina si un origen puede consumir la API.
 *
 * @param {string|undefined} origen Encabezado Origin.
 * @returns {boolean} true si está permitido.
 */
function origenPermitido(origen) {
  if (!origen) return true; // Postman, health checks y peticiones sin navegador.
  if (origenesPermitidos.includes(origen)) return true;

  // Dominios y previews de Netlify (https://*.netlify.app).
  if (permitirNetlify && /^https:\/\/([a-z0-9-]+\.)*netlify\.app$/i.test(origen)) {
    return true;
  }

  // Durante el desarrollo se permite el frontend local de Vite.
  if (!esProduccion && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origen)) {
    return true;
  }

  // Si no se configuró CORS_ORIGINS en desarrollo, se permite cualquier origen.
  if (!esProduccion && origenesPermitidos.length === 0) return true;

  return false;
}

app.use(
  cors({
    origin(origen, callback) {
      if (origenPermitido(origen)) return callback(null, true);
      return callback(new Error(`Origen no permitido por CORS: ${origen}`));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    maxAge: 86400,
    credentials: false
  })
);

// ============================================================================
// MIDDLEWARES GLOBALES
// ============================================================================

app.use(
  helmet({
    // La API es JSON; se desactiva CSP para permitir la documentación Swagger.
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);
app.use(compression());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// Logging simple de peticiones (se omite el health check para no llenar logs).
app.use((req, res, next) => {
  if (req.originalUrl === '/health' || req.originalUrl === '/api/health') return next();
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  return next();
});

// ============================================================================
// ESTADO DEL SERVICIO
// ============================================================================

/**
 * Health check usado por Render, Netlify y el módulo de Configuración.
 * Devuelve 200 si la API y la base de datos están operativas; 503 si la BD falla.
 */
async function healthCheck(req, res) {
  const baseDatos = await estadoBaseDatos();
  const ok = baseDatos.ok;

  return res.status(ok ? 200 : 503).json({
    error: !ok,
    mensaje: ok
      ? 'API y base de datos operativas.'
      : 'La API está activa, pero la base de datos no responde.',
    datos: {
      servicio: 'api-hogar-style',
      version: VERSION,
      api: 'ok',
      base_datos: ok ? 'ok' : 'error',
      latencia_ms: baseDatos.latencia_ms ?? null,
      entorno: process.env.NODE_ENV || 'development',
      uptime_segundos: Math.round(process.uptime()),
      timestamp: new Date().toISOString()
    }
  });
}

app.get('/health', healthCheck);
app.get('/api/health', healthCheck);

// ============================================================================
// DOCUMENTACIÓN DE LA API
// ============================================================================

app.get('/api/openapi.json', (req, res) => {
  res.sendFile(path.join(__dirname, 'docs', 'openapi.json'));
});

app.get('/api/docs', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>API Hogar Style - Documentación</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  <style>body{margin:0;background:#f4f6f8}.topbar{display:none}</style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({
      url: '/api/openapi.json',
      dom_id: '#swagger-ui',
      deepLinking: true,
      persistAuthorization: true,
      displayRequestDuration: true
    });
  </script>
</body>
</html>`);
});

// ============================================================================
// RUTAS DE LA API
// ============================================================================

app.get('/', (req, res) => {
  res.json({
    servicio: 'API Hogar Style',
    version: VERSION,
    descripcion: 'Sistema de Control de Inventarios - API REST Node.js + Express + MySQL',
    estado: 'operativa',
    documentacion: {
      swagger_ui: '/api/docs',
      openapi: '/api/openapi.json',
      health: '/api/health'
    },
    endpoints: {
      auth: 'POST /api/auth/register, POST /api/auth/login, GET /api/auth/me',
      productos: 'GET /api/productos, GET /api/productos/:id, POST /api/productos, PUT /api/productos/:id, DELETE /api/productos/:id',
      inventario: 'POST /api/inventario/entrada, POST /api/inventario/salida, GET /api/inventario/actual, GET /api/inventario/movimientos',
      alertas: 'POST /api/alertas/configurar, GET /api/alertas/activas, PUT /api/alertas/:id/resolver',
      reportes: 'GET /api/reportes/inventario, GET /api/reportes/mas-vendidos',
      categorias: 'GET /api/categorias, PUT /api/categorias/:nombre, DELETE /api/categorias/:nombre',
      usuarios: 'GET /api/usuarios, POST /api/usuarios, PUT /api/usuarios/:id, DELETE /api/usuarios/:id'
    }
  });
});

// El limitador global protege todos los recursos de la API.
app.use('/api', limitadorGlobal);

app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/inventario', inventoryRoutes);
app.use('/api', alertsReportsRoutes);
app.use('/api/categorias', categoryRoutes);
app.use('/api/usuarios', userRoutes);

// ============================================================================
// 404 Y MANEJO DE ERRORES
// ============================================================================

app.use((req, res) => {
  res.status(404).json({
    error: true,
    mensaje: `La ruta ${req.originalUrl} no existe en esta API.`,
    sugerencia: 'Consulta la documentación en /api/docs o revisa el README.md.'
  });
});

app.use((err, req, res, next) => {
  if (err?.message?.startsWith('Origen no permitido por CORS')) {
    return res.status(403).json({
      error: true,
      mensaje: 'El origen de la solicitud no está autorizado para consumir esta API.'
    });
  }

  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({
      error: true,
      mensaje: 'El cuerpo de la solicitud no es un JSON válido.'
    });
  }

  console.error('[ERROR] ', err?.message || err);
  return res.status(500).json({
    error: true,
    mensaje: 'Error interno del servidor.',
    detalle: esProduccion ? 'Contacta al administrador.' : err?.message
  });
});

// ============================================================================
// VALIDACIÓN DE CONFIGURACIÓN Y ARRANQUE
// ============================================================================

/**
 * Comprueba configuraciones críticas antes de aceptar tráfico.
 */
function validarConfiguracion() {
  const secret = process.env.JWT_SECRET;

  if (esProduccion) {
    if (!esSecretoSeguro(secret)) {
      console.error('[CONFIG] JWT_SECRET ausente, demasiado corto o inseguro.');
      console.error('[CONFIG] Configura un secreto aleatorio de al menos 32 caracteres en Render.');
      process.exit(1);
    }

    if (!process.env.DATABASE_URL && !process.env.DB_HOST) {
      console.warn('[CONFIG] No se configuró DATABASE_URL ni DB_HOST. Se usará localhost.');
    }
  }
}

/**
 * Inicia el servidor HTTP. La API arranca aunque la base de datos no esté
 * disponible; el health check informa el estado y los reintentos continúan.
 */
async function iniciar() {
  validarConfiguracion();

  const conectado = await probarConexion();
  if (!conectado) {
    console.warn('[API] Iniciando en modo degradado. El endpoint /health devolverá 503 hasta que la BD responda.');
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log('================================================');
    console.log('🚀 API Hogar Style en ejecución');
    console.log(`   Local:   http://localhost:${PORT}`);
    console.log(`   Docs:    http://localhost:${PORT}/api/docs`);
    console.log(`   Health:  http://localhost:${PORT}/health`);
    console.log(`   Entorno: ${process.env.NODE_ENV || 'development'}`);
    console.log('================================================');
  });

  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  /** Cierre ordenado para despliegues y reinicios de Render. */
  const cerrar = async (senal) => {
    console.log(`[API] Señal ${senal} recibida. Cerrando servidor...`);
    server.close(async () => {
      try {
        await pool.end();
      } catch (error) {
        console.error('[DB] Error al cerrar el pool:', error.message);
      }
      process.exit(0);
    });

    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => cerrar('SIGTERM'));
  process.on('SIGINT', () => cerrar('SIGINT'));
  process.on('unhandledRejection', (motivo) => {
    console.error('[API] Promesa rechazada no gestionada:', motivo);
  });

  return server;
}

if (require.main === module) {
  iniciar();
}

module.exports = app;
