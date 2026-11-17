/**
 * server.js
 * 
 * Punto de entrada principal de la API REST - Miscelánea Hogar Style.
 * Configura Express, middlewares globales y registra todas las rutas de la API.
 * 
 * Endpoints disponibles (ver README.md para documentación completa):
 *   - Auth:       POST /api/auth/register, POST /api/auth/login
 *   - Productos:  POST /api/productos, PUT /api/productos/:id, DELETE /api/productos/:id, GET /api/productos
 *   - Inventario: POST /api/inventario/entrada, POST /api/inventario/salida, GET /api/inventario/actual
 *   - Alertas:    POST /api/alertas/configurar, GET /api/alertas/activas
 *   - Reportes:   GET /api/reportes/inventario, GET /api/reportes/mas-vendidos
 */

const express = require('express');
const cors = require('cors');
const { pool, probarConexion } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const alertsReportsRoutes = require('./routes/alertsReportsRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const userRoutes = require('./routes/userRoutes');

// Crear la aplicación Express
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================================
// MIDDLEWARES GLOBALES
// ============================================================================

// Habilita CORS para permitir peticiones desde Postman, navegadores u otros clientes
app.use(cors());

// Permite a Express interpretar cuerpos de solicitud en formato JSON
app.use(express.json());

// Middleware de logging simple: registra cada petición que llega al servidor
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

// ============================================================================
// RUTAS DE LA API
// ============================================================================

// Ruta raíz de bienvenida
app.get('/', (req, res) => {
  res.json({
    mensaje: 'Bienvenido a la API de Miscelánea Hogar Style',
    version: '1.0.0',
    descripcion: 'Sistema de Control de Inventarios - API REST con Node.js, Express y MySQL',
    documentacion: 'Consulta el archivo README.md para ver todos los endpoints disponibles',
    endpoints: {
      auth: 'POST /api/auth/register, POST /api/auth/login',
      productos: 'GET /api/productos, POST /api/productos, PUT /api/productos/:id, DELETE /api/productos/:id',
      inventario: 'POST /api/inventario/entrada, POST /api/inventario/salida, GET /api/inventario/actual',
      alertas: 'POST /api/alertas/configurar, GET /api/alertas/activas',
      reportes: 'GET /api/reportes/inventario, GET /api/reportes/mas-vendidos'
    }
  });
});

// Rutas de autenticación (registro e inicio de sesión)
app.use('/api/auth', authRoutes);

// Rutas de gestión de productos
app.use('/api/productos', productRoutes);

// Rutas de gestión de inventario (entradas, salidas, consulta actual)
app.use('/api/inventario', inventoryRoutes);

// Rutas de alertas y reportes
app.use('/api', alertsReportsRoutes);

// Rutas de categorías (catálogo derivado de los productos)
app.use('/api/categorias', categoryRoutes);

// Rutas administrativas de usuarios
app.use('/api/usuarios', userRoutes);

// Ruta de verificación de estado usada por el Front-End (Settings)
app.get('/api/health', async (req, res) => {
  try {
    const [filas] = await pool.query('SELECT 1 AS ok');
    res.json({
      error: false,
      mensaje: 'API y base de datos operativas.',
      datos: {
        api: 'ok',
        base_datos: filas[0].ok === 1 ? 'ok' : 'desconocido',
        entorno: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('[health] Error:', error.message);
    res.status(500).json({
      error: true,
      mensaje: 'La API está activa, pero no fue posible consultar MySQL.',
      datos: { api: 'ok', base_datos: 'error' }
    });
  }
});

// ============================================================================
// MIDDLEWARE DE MANEJO DE ERRORES (404 y 500)
// ============================================================================

// Ruta no encontrada (404)
app.use((req, res) => {
  res.status(404).json({
    error: true,
    mensaje: `La ruta ${req.originalUrl} no existe en esta API.`,
    sugerencia: 'Revisa la documentación en README.md o usa la colección de Postman incluida.'
  });
});

// Error interno del servidor (500)
app.use((err, req, res, next) => {
  console.error('[ERROR] ', err.message);
  res.status(500).json({
    error: true,
    mensaje: 'Error interno del servidor.',
    detalle: process.env.NODE_ENV === 'development' ? err.message : 'Contacta al administrador.'
  });
});

// ============================================================================
// INICIO DEL SERVIDOR
// ============================================================================

// Primero probamos la conexión a la base de datos y, si es exitosa, levantamos el servidor
probarConexion()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`================================================`);
      console.log(`🚀 Servidor API Hogar Style en ejecución`);
      console.log(`   Local:   http://localhost:${PORT}`);
      console.log(`   Entorno: ${process.env.NODE_ENV || 'development'}`);
      console.log(`   Base de datos: ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME}`);
      console.log(`================================================`);
    });
  });

// Exportar app para pruebas (opcional)
module.exports = app;
