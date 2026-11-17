/**
 * controllers/inventoryController.js
 * 
 * Controlador de Gestión de Inventario.
 * Implementa los servicios de la sección "Gestión de Inventario" del mapa mental:
 *   - Registrar Entrada de Producto
 *   - Registrar Salida de Producto
 *   - Consultar Inventario Actual
 * 
 * Endpoints:
 *   POST /api/inventario/entrada   -> Registrar entrada de producto (compra)
 *   POST /api/inventario/salida    -> Registrar salida de producto (venta)
 *   GET  /api/inventario/actual    -> Consultar inventario actual
 */

const { pool } = require('../config/db');

/**
 * POST /api/inventario/entrada
 * Registra una entrada de producto (aumenta el stock).
 * Registra el movimiento en la tabla movimientos_inventario.
 */
async function registrarEntrada(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { producto_id, cantidad, motivo, usuario_id } = req.body;

    // Validar campos obligatorios
    if (!producto_id || !cantidad) {
      return res.status(400).json({
        error: true,
        mensaje: 'Faltan campos obligatorios.',
        campos_requeridos: ['producto_id', 'cantidad']
      });
    }

    if (cantidad <= 0) {
      return res.status(400).json({
        error: true,
        mensaje: 'La cantidad debe ser mayor a cero.'
      });
    }

    // Iniciar transacción para asegurar consistencia (actualizar stock + registrar movimiento)
    await conexion.beginTransaction();

    // Verificar que el producto exista y esté activo
    const [producto] = await conexion.query(
      'SELECT id, nombre, stock_actual FROM productos WHERE id = ? AND estado = "activo"',
      [producto_id]
    );

    if (producto.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado o inactivo.' });
    }

    // Actualizar el stock actual (sumar la cantidad de entrada)
    await conexion.query(
      'UPDATE productos SET stock_actual = stock_actual + ? WHERE id = ?',
      [cantidad, producto_id]
    );

    // Sincronización de alertas: si con la entrada el producto supera su
    // stock mínimo, las alertas activas se marcan como resueltas.
    const [stockActualizado] = await conexion.query(
      'SELECT stock_actual, stock_minimo FROM productos WHERE id = ?',
      [producto_id]
    );

    if (stockActualizado[0].stock_actual > stockActualizado[0].stock_minimo) {
      await conexion.query(
        `UPDATE alertas_inventario
         SET estado = 'resuelta', fecha_resolucion = NOW()
         WHERE producto_id = ? AND estado = 'activa'`,
        [producto_id]
      );
    }

    // Registrar el movimiento de inventario
    await conexion.query(
      `INSERT INTO movimientos_inventario (producto_id, tipo, cantidad, motivo, usuario_id, fecha)
       VALUES (?, 'entrada', ?, ?, ?, NOW())`,
      [producto_id, cantidad, motivo || 'Entrada de inventario', usuario_id || null]
    );

    await conexion.commit();

    res.status(201).json({
      error: false,
      mensaje: 'Entrada de producto registrada satisfactoriamente.',
      datos: {
        producto_id,
        nombre: producto[0].nombre,
        tipo: 'entrada',
        cantidad,
        nuevo_stock: producto[0].stock_actual + cantidad
      }
    });
  } catch (error) {
    await conexion.rollback();
    console.error('[inventoryController.registrarEntrada] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al registrar la entrada de producto.' });
  } finally {
    conexion.release();
  }
}

/**
 * POST /api/inventario/salida
 * Registra una salida de producto (disminuye el stock, ej: venta).
 * No permite salidas mayores al stock disponible.
 */
async function registrarSalida(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { producto_id, cantidad, motivo, usuario_id } = req.body;

    // Validar campos obligatorios
    if (!producto_id || !cantidad) {
      return res.status(400).json({
        error: true,
        mensaje: 'Faltan campos obligatorios.',
        campos_requeridos: ['producto_id', 'cantidad']
      });
    }

    if (cantidad <= 0) {
      return res.status(400).json({
        error: true,
        mensaje: 'La cantidad debe ser mayor a cero.'
      });
    }

    await conexion.beginTransaction();

    // Verificar que el producto exista y obtener su stock actual
    const [producto] = await conexion.query(
      'SELECT id, nombre, stock_actual FROM productos WHERE id = ? AND estado = "activo"',
      [producto_id]
    );

    if (producto.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado o inactivo.' });
    }

    // Validar que haya suficiente stock
    if (producto[0].stock_actual < cantidad) {
      await conexion.rollback();
      return res.status(409).json({
        error: true,
        mensaje: 'Stock insuficiente para registrar la salida.',
        datos: {
          producto_id,
          nombre: producto[0].nombre,
          stock_disponible: producto[0].stock_actual,
          cantidad_solicitada: cantidad
        }
      });
    }

    // Actualizar el stock actual (restar la cantidad de salida)
    await conexion.query(
      'UPDATE productos SET stock_actual = stock_actual - ? WHERE id = ?',
      [cantidad, producto_id]
    );

    // Alertas automáticas de stock mínimo: si la salida deja el producto en o
    // por debajo de su mínimo, se crea una alerta activa (si no existía ya).
    const [stockActualizado] = await conexion.query(
      'SELECT stock_actual, stock_minimo FROM productos WHERE id = ?',
      [producto_id]
    );

    if (stockActualizado[0].stock_actual <= stockActualizado[0].stock_minimo) {
      const [alertaExistente] = await conexion.query(
        `SELECT id FROM alertas_inventario
         WHERE producto_id = ? AND estado = 'activa'`,
        [producto_id]
      );

      if (alertaExistente.length === 0) {
        await conexion.query(
          `INSERT INTO alertas_inventario (producto_id, tipo, mensaje, estado, fecha_creacion)
           VALUES (?, 'stock_minimo', ?, 'activa', NOW())`,
          [
            producto_id,
            `El producto "${producto[0].nombre}" tiene stock bajo (${stockActualizado[0].stock_actual} <= ${stockActualizado[0].stock_minimo}).`
          ]
        );
      }
    }

    // Registrar el movimiento de inventario
    await conexion.query(
      `INSERT INTO movimientos_inventario (producto_id, tipo, cantidad, motivo, usuario_id, fecha)
       VALUES (?, 'salida', ?, ?, ?, NOW())`,
      [producto_id, cantidad, motivo || 'Salida de inventario', usuario_id || null]
    );

    await conexion.commit();

    res.json({
      error: false,
      mensaje: 'Salida de producto registrada satisfactoriamente.',
      datos: {
        producto_id,
        nombre: producto[0].nombre,
        tipo: 'salida',
        cantidad,
        nuevo_stock: producto[0].stock_actual - cantidad
      }
    });
  } catch (error) {
    await conexion.rollback();
    console.error('[inventoryController.registrarSalida] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al registrar la salida de producto.' });
  } finally {
    conexion.release();
  }
}

/**
 * GET /api/inventario/actual
 * Consulta el inventario actual: lista productos con su stock disponible,
 * indicando cuáles están por debajo del stock mínimo.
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

    const totalBajoStock = inventario.filter(p => p.estado_stock === 'bajo').length;

    res.json({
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
    res.status(500).json({ error: true, mensaje: 'Error al consultar el inventario actual.' });
  }
}

module.exports = {
  registrarEntrada,
  registrarSalida,
  consultarInventarioActual
};
