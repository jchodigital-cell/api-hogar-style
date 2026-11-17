/**
 * controllers/movementController.js
 *
 * Consulta del historial (kardex) de movimientos de inventario.
 * Se agregó como complemento de solo lectura para que el Front-End en React
 * pueda mostrar el historial de entradas y salidas sin alterar la lógica
 * transaccional ya existente en inventoryController.js.
 *
 * Endpoint:
 *   GET /api/inventario/movimientos
 */

const { pool } = require('../config/db');

/**
 * GET /api/inventario/movimientos
 *
 * Lista los movimientos de inventario más recientes junto con el producto
 * y el usuario que los registró.
 *
 * Parámetros opcionales de consulta:
 *   - tipo: "entrada" | "salida"
 *   - producto_id: identificador del producto
 *   - limite: cantidad máxima de registros (por defecto 100, máximo 500)
 */
async function listarMovimientos(req, res) {
  try {
    const { tipo, producto_id } = req.query;

    // Se limita el tamaño de la respuesta para proteger el rendimiento.
    const limiteSolicitado = Number.parseInt(req.query.limite, 10);
    const limite = Number.isNaN(limiteSolicitado)
      ? 100
      : Math.min(Math.max(limiteSolicitado, 1), 500);

    // Construcción segura de filtros con parámetros preparados.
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
      condiciones.push('m.producto_id = ?');
      valores.push(producto_id);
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

    const resumen = movimientos.reduce(
      (acumulado, movimiento) => {
        if (movimiento.tipo === 'entrada') {
          acumulado.total_entradas += Number(movimiento.cantidad);
        } else {
          acumulado.total_salidas += Number(movimiento.cantidad);
        }
        return acumulado;
      },
      { total_entradas: 0, total_salidas: 0 }
    );

    res.json({
      error: false,
      mensaje: 'Movimientos de inventario consultados satisfactoriamente.',
      total: movimientos.length,
      resumen,
      datos: movimientos
    });
  } catch (error) {
    console.error('[movementController.listarMovimientos] Error:', error.message);
    res.status(500).json({
      error: true,
      mensaje: 'Error al consultar los movimientos de inventario.'
    });
  }
}

module.exports = { listarMovimientos };
