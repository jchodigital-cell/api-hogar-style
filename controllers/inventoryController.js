/**
 * controllers/inventoryController.js
 *
 * Controlador de Gestión de Inventario.
 *
 * Endpoints:
 *   POST /api/inventario/entrada   -> Registrar entrada (aumenta stock)
 *   POST /api/inventario/salida    -> Registrar salida (disminuye stock)
 *   GET  /api/inventario/actual    -> Consultar inventario actual
 *
 * Todas las operaciones que modifican stock usan transacciones y bloqueo de
 * fila (SELECT ... FOR UPDATE) para evitar condiciones de carrera cuando dos
 * usuarios registran movimientos al mismo tiempo.
 */

const { pool } = require('../config/db');
const { sincronizarAlertaProducto } = require('../utils/alerts');

/**
 * POST /api/inventario/entrada
 * Registra una entrada de producto y aumenta el stock.
 */
async function registrarEntrada(req, res) {
  let conexion;
  try {
    const { producto_id, cantidad, motivo } = req.body;
    const usuarioId = req.user?.id || null;

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [productos] = await conexion.query(
      "SELECT id, nombre, stock_actual, stock_minimo FROM productos WHERE id = ? AND estado = 'activo' FOR UPDATE",
      [producto_id]
    );

    if (productos.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado o inactivo.' });
    }

    const producto = productos[0];
    const nuevoStock = Number(producto.stock_actual) + Number(cantidad);

    await conexion.query('UPDATE productos SET stock_actual = ? WHERE id = ?', [nuevoStock, producto_id]);

    await conexion.query(
      `INSERT INTO movimientos_inventario (producto_id, tipo, cantidad, motivo, usuario_id, fecha)
       VALUES (?, 'entrada', ?, ?, ?, NOW())`,
      [producto_id, cantidad, motivo || 'Entrada de inventario', usuarioId]
    );

    await sincronizarAlertaProducto(conexion, producto_id);
    await conexion.commit();

    return res.status(201).json({
      error: false,
      mensaje: 'Entrada de producto registrada satisfactoriamente.',
      datos: {
        producto_id: Number(producto_id),
        nombre: producto.nombre,
        tipo: 'entrada',
        cantidad: Number(cantidad),
        nuevo_stock: nuevoStock
      }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[inventoryController.registrarEntrada] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al registrar la entrada de producto.' });
  } finally {
    if (conexion) conexion.release();
  }
}

/**
 * POST /api/inventario/salida
 * Registra una salida de producto y descuenta el stock.
 */
async function registrarSalida(req, res) {
  let conexion;
  try {
    const { producto_id, cantidad, motivo } = req.body;
    const usuarioId = req.user?.id || null;

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [productos] = await conexion.query(
      "SELECT id, nombre, stock_actual, stock_minimo FROM productos WHERE id = ? AND estado = 'activo' FOR UPDATE",
      [producto_id]
    );

    if (productos.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado o inactivo.' });
    }

    const producto = productos[0];
    const stockActual = Number(producto.stock_actual);
    const cantidadSolicitada = Number(cantidad);

    if (stockActual < cantidadSolicitada) {
      await conexion.rollback();
      return res.status(409).json({
        error: true,
        mensaje: 'Stock insuficiente para registrar la salida.',
        datos: {
          producto_id: Number(producto_id),
          nombre: producto.nombre,
          stock_disponible: stockActual,
          cantidad_solicitada: cantidadSolicitada
        }
      });
    }

    const nuevoStock = stockActual - cantidadSolicitada;

    await conexion.query('UPDATE productos SET stock_actual = ? WHERE id = ?', [nuevoStock, producto_id]);

    await conexion.query(
      `INSERT INTO movimientos_inventario (producto_id, tipo, cantidad, motivo, usuario_id, fecha)
       VALUES (?, 'salida', ?, ?, ?, NOW())`,
      [producto_id, cantidadSolicitada, motivo || 'Salida de inventario', usuarioId]
    );

    // Crea la alerta si el nuevo stock quedó en o por debajo del mínimo.
    await sincronizarAlertaProducto(conexion, producto_id);
    await conexion.commit();

    return res.json({
      error: false,
      mensaje: 'Salida de producto registrada satisfactoriamente.',
      datos: {
        producto_id: Number(producto_id),
        nombre: producto.nombre,
        tipo: 'salida',
        cantidad: cantidadSolicitada,
        nuevo_stock: nuevoStock
      }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[inventoryController.registrarSalida] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al registrar la salida de producto.' });
  } finally {
    if (conexion) conexion.release();
  }
}

/**
 * GET /api/inventario/actual
 * Consulta el inventario actual e indica los productos bajo stock mínimo.
 */
async function consultarInventarioActual(req, res) {
  try {
    const [inventario] = await pool.query(
      `SELECT id, codigo, nombre, categoria, precio_unitario,
              stock_actual, stock_minimo,
              CASE WHEN stock_actual <= stock_minimo THEN 'bajo' ELSE 'ok' END AS estado_stock
       FROM productos
       WHERE estado = 'activo'
       ORDER BY estado_stock ASC, nombre ASC`
    );

    const totalBajoStock = inventario.filter((p) => p.estado_stock === 'bajo').length;

    return res.json({
      error: false,
      mensaje: 'Inventario actual consultado satisfactoriamente.',
      resumen: {
        total_productos: inventario.length,
        productos_bajo_stock_minimo: totalBajoStock
      },
      datos: inventario
    });
  } catch (error) {
    console.error('[inventoryController.consultarInventarioActual] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al consultar el inventario actual.' });
  }
}

module.exports = {
  registrarEntrada,
  registrarSalida,
  consultarInventarioActual
};
