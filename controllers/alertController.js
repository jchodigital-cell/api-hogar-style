/**
 * controllers/alertController.js
 *
 * Operaciones complementarias sobre las alertas de stock mínimo.
 * Se separaron de alertsReportsController.js para conservar intacta la lógica
 * de consulta y configuración ya existente.
 *
 * Endpoint:
 *   PUT /api/alertas/:id/resolver -> Marca una alerta como resuelta
 */

const { pool } = require('../config/db');

/**
 * PUT /api/alertas/:id/resolver
 * Marca manualmente una alerta como resuelta. Las entradas de inventario que
 * superan el stock mínimo también resuelven las alertas automáticamente.
 */
async function resolverAlerta(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { id } = req.params;

    const [alertas] = await conexion.query(
      'SELECT id, estado FROM alertas_inventario WHERE id = ?',
      [id]
    );

    if (alertas.length === 0) {
      return res.status(404).json({ error: true, mensaje: 'Alerta no encontrada.' });
    }

    if (alertas[0].estado === 'resuelta') {
      return res.status(409).json({ error: true, mensaje: 'La alerta ya fue resuelta.' });
    }

    await conexion.query(
      `UPDATE alertas_inventario
       SET estado = 'resuelta', fecha_resolucion = NOW()
       WHERE id = ? AND estado = 'activa'`,
      [id]
    );

    res.json({
      error: false,
      mensaje: 'Alerta resuelta satisfactoriamente.',
      datos: { id: Number(id), estado: 'resuelta' }
    });
  } catch (error) {
    console.error('[alertController.resolverAlerta] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al resolver la alerta.' });
  } finally {
    conexion.release();
  }
}

module.exports = { resolverAlerta };
