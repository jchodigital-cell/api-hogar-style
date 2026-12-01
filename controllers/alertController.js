/**
 * controllers/alertController.js
 *
 * Operaciones complementarias sobre las alertas de stock mínimo.
 *
 * Endpoint:
 *   PUT /api/alertas/:id/resolver -> Marca una alerta como resuelta
 */

const { pool } = require('../config/db');

/**
 * PUT /api/alertas/:id/resolver
 * Marca manualmente una alerta como resuelta.
 */
async function resolverAlerta(req, res) {
  try {
    const { id } = req.params;

    const [alertas] = await pool.query(
      'SELECT id, estado FROM alertas_inventario WHERE id = ? LIMIT 1',
      [id]
    );

    if (alertas.length === 0) {
      return res.status(404).json({ error: true, mensaje: 'Alerta no encontrada.' });
    }

    if (alertas[0].estado === 'resuelta') {
      return res.status(409).json({ error: true, mensaje: 'La alerta ya fue resuelta.' });
    }

    await pool.query(
      `UPDATE alertas_inventario
       SET estado = 'resuelta', fecha_resolucion = NOW()
       WHERE id = ? AND estado = 'activa'`,
      [id]
    );

    return res.json({
      error: false,
      mensaje: 'Alerta resuelta satisfactoriamente.',
      datos: { id: Number(id), estado: 'resuelta' }
    });
  } catch (error) {
    console.error('[alertController.resolverAlerta] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al resolver la alerta.' });
  }
}

module.exports = { resolverAlerta };
