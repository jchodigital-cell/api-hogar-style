/**
 * controllers/alertsReportsController.js
 *
 * Controlador de Alertas y Reportes.
 *
 * Endpoints:
 *   POST /api/alertas/configurar      -> Configurar umbral de stock mínimo
 *   GET  /api/alertas/activas         -> Ver alertas activas
 *   GET  /api/reportes/inventario     -> Reporte de inventario
 *   GET  /api/reportes/mas-vendidos   -> Reporte de productos más vendidos
 */

const { pool } = require('../config/db');
const { sincronizarAlertaProducto, sincronizarTodasLasAlertas } = require('../utils/alerts');

/**
 * POST /api/alertas/configurar
 * Actualiza el stock mínimo de un producto y sincroniza su alerta.
 */
async function configurarAlerta(req, res) {
  let conexion;
  try {
    const { producto_id, stock_minimo } = req.body;

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [productos] = await conexion.query(
      'SELECT id, nombre, stock_actual FROM productos WHERE id = ? FOR UPDATE',
      [producto_id]
    );

    if (productos.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado.' });
    }

    await conexion.query('UPDATE productos SET stock_minimo = ? WHERE id = ?', [stock_minimo, producto_id]);
    const sincronizacion = await sincronizarAlertaProducto(conexion, producto_id);
    await conexion.commit();

    return res.json({
      error: false,
      mensaje: 'Alerta de inventario mínimo configurada satisfactoriamente.',
      datos: {
        producto_id: Number(producto_id),
        nombre: productos[0].nombre,
        stock_actual: Number(productos[0].stock_actual),
        stock_minimo: Number(stock_minimo),
        alerta_creada: sincronizacion.alerta_creada,
        alertas_resueltas: sincronizacion.alertas_resueltas
      }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[alertsReportsController.configurarAlerta] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al configurar la alerta.' });
  } finally {
    if (conexion) conexion.release();
  }
}

/**
 * GET /api/alertas/activas
 * Devuelve las alertas activas. Antes sincroniza el estado para que cualquier
 * producto bajo mínimo tenga su alerta, aunque se haya creado/editado desde el
 * módulo de productos.
 */
async function verAlertasActivas(req, res) {
  try {
    await sincronizarTodasLasAlertas(pool);

    const [alertas] = await pool.query(
      `SELECT a.id, a.producto_id, p.codigo AS producto_codigo, p.nombre AS producto_nombre,
              p.stock_actual, p.stock_minimo, a.tipo, a.mensaje, a.estado, a.fecha_creacion
       FROM alertas_inventario a
       INNER JOIN productos p ON a.producto_id = p.id
       WHERE a.estado = 'activa' AND p.estado = 'activo'
       ORDER BY a.fecha_creacion DESC, a.id DESC`
    );

    return res.json({
      error: false,
      mensaje: 'Alertas activas consultadas satisfactoriamente.',
      total: alertas.length,
      datos: alertas
    });
  } catch (error) {
    console.error('[alertsReportsController.verAlertasActivas] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al consultar alertas activas.' });
  }
}

/**
 * GET /api/reportes/inventario
 * Reporte con el estado y valor de todos los productos activos.
 */
async function generarReporteInventario(req, res) {
  try {
    const [productos] = await pool.query(
      `SELECT id, codigo, nombre, categoria, precio_unitario,
              stock_actual, stock_minimo,
              (stock_actual * precio_unitario) AS valor_total_inventario,
              CASE WHEN stock_actual <= stock_minimo THEN 'BAJO STOCK' ELSE 'OK' END AS estado
       FROM productos
       WHERE estado = 'activo'
       ORDER BY estado ASC, nombre ASC`
    );

    const datos = productos.map((producto) => ({
      ...producto,
      precio_unitario: Number(producto.precio_unitario),
      valor_total_inventario: Number(producto.valor_total_inventario || 0)
    }));

    const resumen = {
      total_productos: datos.length,
      bajo_stock: datos.filter((p) => p.estado === 'BAJO STOCK').length,
      valor_total_inventario: datos.reduce((sum, p) => sum + p.valor_total_inventario, 0)
    };

    return res.json({
      error: false,
      mensaje: 'Reporte de inventario generado satisfactoriamente.',
      fecha_generacion: new Date().toISOString(),
      resumen,
      datos
    });
  } catch (error) {
    console.error('[alertsReportsController.generarReporteInventario] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al generar el reporte de inventario.' });
  }
}

/**
 * GET /api/reportes/mas-vendidos?dias=30
 * Productos con más salidas en el periodo indicado (1 a 365 días).
 */
async function generarReporteMasVendidos(req, res) {
  try {
    const diasSolicitados = Number.parseInt(req.query.dias, 10);
    const dias = Number.isNaN(diasSolicitados)
      ? 30
      : Math.min(Math.max(diasSolicitados, 1), 365);

    const [productos] = await pool.query(
      `SELECT p.id, p.codigo, p.nombre, p.categoria,
              SUM(m.cantidad) AS total_vendido,
              COUNT(m.id) AS num_transacciones
       FROM movimientos_inventario m
       INNER JOIN productos p ON m.producto_id = p.id
       WHERE m.tipo = 'salida'
         AND m.fecha >= DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY p.id, p.codigo, p.nombre, p.categoria
       ORDER BY total_vendido DESC
       LIMIT 10`,
      [dias]
    );

    const datos = productos.map((producto) => ({
      ...producto,
      total_vendido: Number(producto.total_vendido || 0),
      num_transacciones: Number(producto.num_transacciones || 0)
    }));

    return res.json({
      error: false,
      mensaje: `Reporte de productos más vendidos (últimos ${dias} días) generado satisfactoriamente.`,
      periodo_dias: dias,
      fecha_generacion: new Date().toISOString(),
      total_productos: datos.length,
      datos
    });
  } catch (error) {
    console.error('[alertsReportsController.generarReporteMasVendidos] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al generar el reporte de productos más vendidos.' });
  }
}

module.exports = {
  configurarAlerta,
  verAlertasActivas,
  generarReporteInventario,
  generarReporteMasVendidos
};
