/**
 * controllers/movementController.js
 *
 * Consulta del historial (kardex) de movimientos de inventario.
 *
 * Endpoint:
 *   GET /api/inventario/movimientos
 */

const { pool } = require('../config/db');

/**
 * GET /api/inventario/movimientos
 *
 * Parámetros opcionales:
 *   - tipo: "entrada" | "salida"
 *   - producto_id: identificador del producto
 *   - limite: cantidad máxima de registros (1 a 500, por defecto 100)
 */
async function listarMovimientos(req, res) {
  try {
    const { tipo, producto_id } = req.query;

    const limiteSolicitado = Number.parseInt(req.query.limite, 10);
    const limite = Number.isNaN(limiteSolicitado)
      ? 100
      : Math.min(Math.max(limiteSolicitado, 1), 500);

    const condiciones = [];
    const valores = [];

    if (tipo) {
      if (!['entrada', 'salida'].includes(tipo)) {
        return res.status(400).json({
          error: true,
          mensaje: 'El tipo de movimiento debe ser "entrada" o "salida".'
        });
      }
      condiciones.push('m.tipo = ?');
      valores.push(tipo);
    }

    if (producto_id) {
      const productoId = Number.parseInt(producto_id, 10);
      if (Number.isNaN(productoId) || productoId <= 0) {
        return res.status(400).json({
          error: true,
          mensaje: 'El producto_id debe ser un número entero positivo.'
        });
      }
      condiciones.push('m.producto_id = ?');
      valores.push(productoId);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    const [movimientos] = await pool.query(
      `SELECT m.id,
              m.producto_id,
              p.codigo AS producto_codigo,
              p.nombre AS producto_nombre,
              p.categoria AS producto_categoria,
              m.tipo,
              m.cantidad,
              m.motivo,
              m.fecha,
              m.usuario_id,
              u.nombre AS usuario_nombre
       FROM movimientos_inventario m
       INNER JOIN productos p ON p.id = m.producto_id
       LEFT JOIN usuarios u ON u.id = m.usuario_id
       ${where}
       ORDER BY m.fecha DESC, m.id DESC
       LIMIT ?`,
      [...valores, limite]
    );

    const datos = movimientos.map((movimiento) => ({
      ...movimiento,
      cantidad: Number(movimiento.cantidad)
    }));

    const resumen = datos.reduce(
      (acumulado, movimiento) => {
        if (movimiento.tipo === 'entrada') {
          acumulado.total_entradas += movimiento.cantidad;
        } else {
          acumulado.total_salidas += movimiento.cantidad;
        }
        return acumulado;
      },
      { total_entradas: 0, total_salidas: 0 }
    );

    return res.json({
      error: false,
      mensaje: 'Movimientos de inventario consultados satisfactoriamente.',
      total: datos.length,
      resumen,
      datos
    });
  } catch (error) {
    console.error('[movementController.listarMovimientos] Error:', error.message);
    return res.status(500).json({
      error: true,
      mensaje: 'Error al consultar los movimientos de inventario.'
    });
  }
}

module.exports = { listarMovimientos };
