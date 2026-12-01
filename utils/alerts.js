/**
 * utils/alerts.js
 *
 * Utilidades compartidas para mantener sincronizadas las alertas de stock
 * mínimo con las existencias reales de los productos.
 *
 * Reglas:
 *   - Si stock_actual <= stock_minimo y no hay alerta activa, se crea una.
 *   - Si stock_actual > stock_minimo y hay alertas activas, se resuelven.
 *
 * Todas las funciones reciben una conexión con transacción activa o el pool,
 * de modo que puedan usarse dentro de operaciones atómicas.
 */

/**
 * Crea una alerta activa para un producto si aún no existe.
 *
 * @param {object} conexion Conexión o pool de MySQL.
 * @param {{id:number, nombre:string, stock_actual:number, stock_minimo:number}} producto Producto.
 * @returns {Promise<boolean>} true si se creó una alerta nueva.
 */
async function crearAlertaSiCorresponde(conexion, producto) {
  if (Number(producto.stock_actual) > Number(producto.stock_minimo)) return false;

  const [existentes] = await conexion.query(
    "SELECT id FROM alertas_inventario WHERE producto_id = ? AND estado = 'activa' LIMIT 1",
    [producto.id]
  );

  if (existentes.length > 0) return false;

  await conexion.query(
    `INSERT INTO alertas_inventario (producto_id, tipo, mensaje, estado, fecha_creacion)
     VALUES (?, 'stock_minimo', ?, 'activa', NOW())`,
    [
      producto.id,
      `El producto "${producto.nombre}" tiene stock bajo (${producto.stock_actual} <= ${producto.stock_minimo}).`
    ]
  );

  return true;
}

/**
 * Resuelve las alertas activas de un producto cuando su stock se normaliza.
 *
 * @param {object} conexion Conexión o pool de MySQL.
 * @param {{id:number, stock_actual:number, stock_minimo:number}} producto Producto.
 * @returns {Promise<number>} Cantidad de alertas resueltas.
 */
async function resolverAlertasSiCorresponde(conexion, producto) {
  if (Number(producto.stock_actual) <= Number(producto.stock_minimo)) return 0;

  const [resultado] = await conexion.query(
    `UPDATE alertas_inventario
     SET estado = 'resuelta', fecha_resolucion = NOW()
     WHERE producto_id = ? AND estado = 'activa'`,
    [producto.id]
  );

  return resultado.affectedRows || 0;
}

/**
 * Sincroniza las alertas de un producto concreto.
 *
 * @param {object} conexion Conexión o pool de MySQL.
 * @param {number} productoId Identificador del producto.
 * @returns {Promise<{alerta_creada:boolean, alertas_resueltas:number}>}
 */
async function sincronizarAlertaProducto(conexion, productoId) {
  const [filas] = await conexion.query(
    'SELECT id, nombre, stock_actual, stock_minimo FROM productos WHERE id = ?',
    [productoId]
  );

  if (filas.length === 0) {
    return { alerta_creada: false, alertas_resueltas: 0 };
  }

  const producto = filas[0];
  const alertaCreada = await crearAlertaSiCorresponde(conexion, producto);
  const alertasResueltas = await resolverAlertasSiCorresponde(conexion, producto);

  return { alerta_creada: alertaCreada, alertas_resueltas: alertasResueltas };
}

/**
 * Sincroniza TODAS las alertas del inventario. Se usa antes de listar alertas
 * para garantizar que no existan productos bajo mínimo sin alerta (por ejemplo,
 * productos creados/editados directamente desde el módulo de productos).
 *
 * @param {object} conexion Conexión o pool de MySQL.
 * @returns {Promise<void>}
 */
async function sincronizarTodasLasAlertas(conexion) {
  await conexion.query(
    `INSERT INTO alertas_inventario (producto_id, tipo, mensaje, estado, fecha_creacion)
     SELECT p.id,
            'stock_minimo',
            CONCAT('El producto "', p.nombre, '" tiene stock bajo (',
                   p.stock_actual, ' <= ', p.stock_minimo, ').'),
            'activa',
            NOW()
     FROM productos p
     LEFT JOIN alertas_inventario a
       ON a.producto_id = p.id AND a.estado = 'activa'
     WHERE p.estado = 'activo'
       AND p.stock_actual <= p.stock_minimo
       AND a.id IS NULL`
  );

  await conexion.query(
    `UPDATE alertas_inventario a
     INNER JOIN productos p ON p.id = a.producto_id
     SET a.estado = 'resuelta', a.fecha_resolucion = NOW()
     WHERE a.estado = 'activa'
       AND p.stock_actual > p.stock_minimo`
  );
}

module.exports = {
  crearAlertaSiCorresponde,
  resolverAlertasSiCorresponde,
  sincronizarAlertaProducto,
  sincronizarTodasLasAlertas
};
