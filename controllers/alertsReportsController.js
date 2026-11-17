/**
 * controllers/alertsReportsController.js
 * 
 * Controlador de Alertas y Reportes.
 * Implementa los servicios de la sección "Alertas y Reportes" del mapa mental:
 *   - Configurar Alerta de Inventario Mínimo
 *   - Ver Alertas Activas
 *   - Generar Reporte de Inventario
 *   - Generar Reporte de Productos Más Vendidos
 * 
 * Endpoints:
 *   POST /api/alertas/configurar      -> Configurar alerta de stock mínimo
 *   GET  /api/alertas/activas         -> Ver alertas activas
 *   GET  /api/reportes/inventario     -> Generar reporte de inventario
 *   GET  /api/reportes/mas-vendidos   -> Generar reporte de productos más vendidos
 */

const { pool } = require('../config/db');

/**
 * POST /api/alertas/configurar
 * Configura o actualiza el stock mínimo de un producto para activar alertas.
 * También puede crear una alerta activa si el producto ya está bajo su mínimo.
 */
async function configurarAlerta(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { producto_id, stock_minimo } = req.body;

    if (!producto_id || stock_minimo === undefined) {
      return res.status(400).json({
        error: true,
        mensaje: 'Faltan campos obligatorios.',
        campos_requeridos: ['producto_id', 'stock_minimo']
      });
    }

    // Verificar que el producto exista
    const [producto] = await conexion.query('SELECT id, nombre, stock_actual FROM productos WHERE id = ?', [producto_id]);
    if (producto.length === 0) {
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado.' });
    }

    // Actualizar el stock mínimo del producto
    await conexion.query('UPDATE productos SET stock_minimo = ? WHERE id = ?', [stock_minimo, producto_id]);

    // Si el producto ya está bajo su nuevo mínimo, crear una alerta activa
    let alertaCreada = false;
    if (producto[0].stock_actual <= stock_minimo) {
      const [alertaExistente] = await conexion.query(
        'SELECT id FROM alertas_inventario WHERE producto_id = ? AND estado = "activa"',
        [producto_id]
      );

      if (alertaExistente.length === 0) {
        await conexion.query(
          `INSERT INTO alertas_inventario (producto_id, tipo, mensaje, estado, fecha_creacion)
           VALUES (?, 'stock_minimo', ?, 'activa', NOW())`,
          [producto_id, `El producto "${producto[0].nombre}" tiene stock bajo (${producto[0].stock_actual} <= ${stock_minimo}).`]
        );
        alertaCreada = true;
      }
    }

    res.json({
      error: false,
      mensaje: 'Alerta de inventario mínimo configurada satisfactoriamente.',
      datos: {
        producto_id,
        nombre: producto[0].nombre,
        stock_minimo,
        alerta_creada: alertaCreada
      }
    });
  } catch (error) {
    console.error('[alertsReportsController.configurarAlerta] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al configurar la alerta.' });
  } finally {
    conexion.release();
  }
}

/**
 * GET /api/alertas/activas
 * Devuelve la lista de alertas de inventario activas (productos bajo stock mínimo).
 */
async function verAlertasActivas(req, res) {
  try {
    const [alertas] = await pool.query(
      `SELECT a.id, a.producto_id, p.nombre AS producto_nombre, p.stock_actual, p.stock_minimo,
              a.tipo, a.mensaje, a.estado, a.fecha_creacion
       FROM alertas_inventario a
       INNER JOIN productos p ON a.producto_id = p.id
       WHERE a.estado = 'activa'
       ORDER BY a.fecha_creacion DESC`
    );

    res.json({
      error: false,
      mensaje: 'Alertas activas consultadas satisfactoriamente.',
      total: alertas.length,
      datos: alertas
    });
  } catch (error) {
    console.error('[alertsReportsController.verAlertasActivas] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al consultar alertas activas.' });
  }
}

/**
 * GET /api/reportes/inventario
 * Genera un reporte de inventario con el estado de todos los productos.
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

    const resumen = {
      total_productos: productos.length,
      bajo_stock: productos.filter(p => p.estado === 'BAJO STOCK').length,
      // MySQL devuelve DECIMAL como string; se convierte a número para evitar
      // que la suma concatene valores en lugar de totalizarlos.
      valor_total_inventario: productos.reduce(
        (sum, p) => sum + Number(p.valor_total_inventario || 0),
        0
      )
    };

    res.json({
      error: false,
      mensaje: 'Reporte de inventario generado satisfactoriamente.',
      fecha_generacion: new Date().toISOString(),
      resumen,
      datos: productos
    });
  } catch (error) {
    console.error('[alertsReportsController.generarReporteInventario] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al generar el reporte de inventario.' });
  }
}

/**
 * GET /api/reportes/mas-vendidos
 * Genera un reporte de los productos más vendidos basado en las salidas de inventario.
 * Calcula la cantidad total vendida por producto en los últimos días (por defecto 30).
 */
async function generarReporteMasVendidos(req, res) {
  try {
    const { dias = 30 } = req.query;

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
      [parseInt(dias)]
    );

    res.json({
      error: false,
      mensaje: `Reporte de productos más vendidos (últimos ${dias} días) generado satisfactoriamente.`,
      periodo_dias: parseInt(dias),
      fecha_generacion: new Date().toISOString(),
      total_productos: productos.length,
      datos: productos
    });
  } catch (error) {
    console.error('[alertsReportsController.generarReporteMasVendidos] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al generar el reporte de productos más vendidos.' });
  }
}

module.exports = {
  configurarAlerta,
  verAlertasActivas,
  generarReporteInventario,
  generarReporteMasVendidos
};
