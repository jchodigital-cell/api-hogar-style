/**
 * controllers/productController.js
 *
 * Controlador de Gestión de Productos.
 *
 * Endpoints:
 *   GET    /api/productos           -> Listar productos activos
 *   GET    /api/productos/:id       -> Consultar un producto
 *   POST   /api/productos           -> Registrar un producto
 *   PUT    /api/productos/:id       -> Actualizar un producto
 *   DELETE /api/productos/:id       -> Desactivar un producto (eliminación lógica)
 *
 * Las operaciones de escritura se ejecutan en transacción y sincronizan las
 * alertas de stock mínimo. Si se modifica manualmente el stock desde la
 * edición del producto, se registra un movimiento de ajuste en el kardex.
 */

const { pool } = require('../config/db');
const { sincronizarAlertaProducto } = require('../utils/alerts');

/**
 * Normaliza un valor numérico.
 *
 * @param {unknown} valor Valor de entrada.
 * @returns {number|null} Número o null si no es válido.
 */
function numero(valor) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

/**
 * GET /api/productos
 * Lista todos los productos activos del catálogo.
 */
async function listarProductos(req, res) {
  try {
    const [productos] = await pool.query(
      `SELECT id, codigo, nombre, descripcion, categoria, precio_unitario,
              stock_actual, stock_minimo, estado, fecha_creacion, fecha_actualizacion
       FROM productos
       WHERE estado = 'activo'
       ORDER BY nombre ASC`
    );

    return res.json({
      error: false,
      mensaje: 'Productos consultados satisfactoriamente.',
      total: productos.length,
      datos: productos
    });
  } catch (error) {
    console.error('[productController.listarProductos] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al listar productos.' });
  }
}

/**
 * GET /api/productos/:id
 * Consulta un producto concreto (incluye inactivos para administración).
 */
async function obtenerProducto(req, res) {
  try {
    const [productos] = await pool.query(
      `SELECT id, codigo, nombre, descripcion, categoria, precio_unitario,
              stock_actual, stock_minimo, estado, fecha_creacion, fecha_actualizacion
       FROM productos WHERE id = ? LIMIT 1`,
      [req.params.id]
    );

    if (productos.length === 0) {
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado.' });
    }

    return res.json({
      error: false,
      mensaje: 'Producto consultado satisfactoriamente.',
      datos: productos[0]
    });
  } catch (error) {
    console.error('[productController.obtenerProducto] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al consultar el producto.' });
  }
}

/**
 * POST /api/productos
 * Registra un nuevo producto en el inventario.
 */
async function registrarProducto(req, res) {
  let conexion;
  try {
    const { codigo, nombre, descripcion, categoria, precio_unitario, stock_actual, stock_minimo } = req.body;

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    if (codigo) {
      const [existente] = await conexion.query('SELECT id FROM productos WHERE codigo = ? LIMIT 1', [codigo]);
      if (existente.length > 0) {
        await conexion.rollback();
        return res.status(409).json({ error: true, mensaje: 'Ya existe un producto con ese código.' });
      }
    }

    const [resultado] = await conexion.query(
      `INSERT INTO productos (codigo, nombre, descripcion, categoria, precio_unitario, stock_actual, stock_minimo, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'activo')`,
      [
        codigo || null,
        nombre,
        descripcion || null,
        categoria || null,
        precio_unitario,
        stock_actual ?? 0,
        stock_minimo ?? 5
      ]
    );

    await sincronizarAlertaProducto(conexion, resultado.insertId);
    await conexion.commit();

    return res.status(201).json({
      error: false,
      mensaje: 'Producto registrado satisfactoriamente.',
      datos: {
        id: resultado.insertId,
        codigo: codigo || null,
        nombre,
        precio_unitario,
        stock_actual: stock_actual ?? 0,
        stock_minimo: stock_minimo ?? 5
      }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[productController.registrarProducto] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al registrar el producto.' });
  } finally {
    if (conexion) conexion.release();
  }
}

/**
 * PUT /api/productos/:id
 * Actualiza la información de un producto existente.
 */
async function actualizarProducto(req, res) {
  let conexion;
  try {
    const { id } = req.params;
    const {
      codigo,
      nombre,
      descripcion,
      categoria,
      precio_unitario,
      stock_actual,
      stock_minimo,
      estado
    } = req.body;

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [filas] = await conexion.query(
      'SELECT id, codigo, nombre, stock_actual, stock_minimo FROM productos WHERE id = ? FOR UPDATE',
      [id]
    );

    if (filas.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado.' });
    }

    const actual = filas[0];

    if (codigo !== undefined && codigo && codigo !== actual.codigo) {
      const [duplicado] = await conexion.query(
        'SELECT id FROM productos WHERE codigo = ? AND id <> ? LIMIT 1',
        [codigo, id]
      );
      if (duplicado.length > 0) {
        await conexion.rollback();
        return res.status(409).json({ error: true, mensaje: 'Ya existe otro producto con ese código.' });
      }
    }

    const campos = [];
    const valores = [];

    if (codigo !== undefined) { campos.push('codigo = ?'); valores.push(codigo || null); }
    if (nombre !== undefined) { campos.push('nombre = ?'); valores.push(nombre); }
    if (descripcion !== undefined) { campos.push('descripcion = ?'); valores.push(descripcion || null); }
    if (categoria !== undefined) { campos.push('categoria = ?'); valores.push(categoria || null); }
    if (precio_unitario !== undefined) { campos.push('precio_unitario = ?'); valores.push(precio_unitario); }
    if (stock_actual !== undefined) { campos.push('stock_actual = ?'); valores.push(stock_actual); }
    if (stock_minimo !== undefined) { campos.push('stock_minimo = ?'); valores.push(stock_minimo); }
    if (estado !== undefined) { campos.push('estado = ?'); valores.push(estado); }

    if (campos.length === 0) {
      await conexion.rollback();
      return res.status(400).json({
        error: true,
        mensaje: 'No se proporcionaron campos para actualizar.'
      });
    }

    valores.push(id);
    await conexion.query(`UPDATE productos SET ${campos.join(', ')} WHERE id = ?`, valores);

    // Trazabilidad: si el stock cambió desde la edición del producto, se
    // registra un movimiento de ajuste para conservar el kardex.
    const stockNuevo = numero(stock_actual);
    const stockAnterior = numero(actual.stock_actual);
    let movimientoAjuste = null;

    if (stockNuevo !== null && stockAnterior !== null && stockNuevo !== stockAnterior) {
      const diferencia = stockNuevo - stockAnterior;
      const tipo = diferencia > 0 ? 'entrada' : 'salida';
      const cantidad = Math.abs(diferencia);

      await conexion.query(
        `INSERT INTO movimientos_inventario (producto_id, tipo, cantidad, motivo, usuario_id, fecha)
         VALUES (?, ?, ?, 'Ajuste de inventario desde edición de producto', ?, NOW())`,
        [id, tipo, cantidad, req.user?.id || null]
      );

      movimientoAjuste = { tipo, cantidad };
    }

    await sincronizarAlertaProducto(conexion, id);
    await conexion.commit();

    return res.json({
      error: false,
      mensaje: 'Producto actualizado satisfactoriamente.',
      datos: { id: Number(id), movimiento_ajuste: movimientoAjuste }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[productController.actualizarProducto] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al actualizar el producto.' });
  } finally {
    if (conexion) conexion.release();
  }
}

/**
 * DELETE /api/productos/:id
 * Elimina lógicamente un producto (estado = inactivo) para conservar el kardex.
 */
async function eliminarProducto(req, res) {
  let conexion;
  try {
    const { id } = req.params;

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [existente] = await conexion.query(
      'SELECT id, estado FROM productos WHERE id = ? FOR UPDATE',
      [id]
    );

    if (existente.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado.' });
    }

    if (existente[0].estado === 'inactivo') {
      await conexion.rollback();
      return res.status(409).json({ error: true, mensaje: 'El producto ya está inactivo.' });
    }

    await conexion.query("UPDATE productos SET estado = 'inactivo' WHERE id = ?", [id]);
    await conexion.query(
      `UPDATE alertas_inventario
       SET estado = 'resuelta', fecha_resolucion = NOW()
       WHERE producto_id = ? AND estado = 'activa'`,
      [id]
    );

    await conexion.commit();

    return res.json({
      error: false,
      mensaje: 'Producto eliminado (desactivado) satisfactoriamente.',
      datos: { id: Number(id), estado: 'inactivo' }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[productController.eliminarProducto] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al eliminar el producto.' });
  } finally {
    if (conexion) conexion.release();
  }
}

module.exports = {
  listarProductos,
  obtenerProducto,
  registrarProducto,
  actualizarProducto,
  eliminarProducto
};
