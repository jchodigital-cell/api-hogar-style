/**
 * controllers/productController.js
 * 
 * Controlador de Gestión de Productos.
 * Implementa los servicios de la sección "Gestión de Productos" del mapa mental:
 *   - Registrar Producto
 *   - Actualizar Producto
 *   - Eliminar Producto
 *   - Listar Productos (consulta adicional útil)
 * 
 * Endpoints:
 *   GET    /api/productos           -> Listar todos los productos
 *   POST   /api/productos           -> Registrar un producto
 *   PUT    /api/productos/:id       -> Actualizar un producto existente
 *   DELETE /api/productos/:id       -> Eliminar un producto (cambia estado a inactivo)
 */

const { pool } = require('../config/db');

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

    res.json({
      error: false,
      mensaje: 'Productos consultados satisfactoriamente.',
      total: productos.length,
      datos: productos
    });
  } catch (error) {
    console.error('[productController.listarProductos] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al listar productos.' });
  }
}

/**
 * POST /api/productos
 * Registra un nuevo producto en el inventario.
 */
async function registrarProducto(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { codigo, nombre, descripcion, categoria, precio_unitario, stock_actual, stock_minimo } = req.body;

    // Validar campos obligatorios
    if (!nombre || precio_unitario === undefined) {
      return res.status(400).json({
        error: true,
        mensaje: 'Faltan campos obligatorios.',
        campos_requeridos: ['nombre', 'precio_unitario']
      });
    }

    // Validar que el código no esté duplicado si se proporcionó
    if (codigo) {
      const [existente] = await conexion.query('SELECT id FROM productos WHERE codigo = ?', [codigo]);
      if (existente.length > 0) {
        return res.status(409).json({
          error: true,
          mensaje: 'Ya existe un producto con ese código.'
        });
      }
    }

    const [resultado] = await conexion.query(
      `INSERT INTO productos (codigo, nombre, descripcion, categoria, precio_unitario, stock_actual, stock_minimo, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'activo')`,
      [codigo || null, nombre, descripcion || null, categoria || null,
       precio_unitario, stock_actual || 0, stock_minimo || 5]
    );

    res.status(201).json({
      error: false,
      mensaje: 'Producto registrado satisfactoriamente.',
      datos: {
        id: resultado.insertId,
        nombre,
        stock_actual: stock_actual || 0,
        stock_minimo: stock_minimo || 5
      }
    });
  } catch (error) {
    console.error('[productController.registrarProducto] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al registrar el producto.' });
  } finally {
    conexion.release();
  }
}

/**
 * PUT /api/productos/:id
 * Actualiza la información de un producto existente.
 */
async function actualizarProducto(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { id } = req.params;
    const { nombre, descripcion, categoria, precio_unitario, stock_actual, stock_minimo, estado } = req.body;

    // Verificar que el producto exista
    const [existente] = await conexion.query('SELECT id FROM productos WHERE id = ?', [id]);
    if (existente.length === 0) {
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado.' });
    }

    // Construir la consulta de actualización dinámicamente con solo los campos enviados
    const campos = [];
    const valores = [];

    if (nombre !== undefined) { campos.push('nombre = ?'); valores.push(nombre); }
    if (descripcion !== undefined) { campos.push('descripcion = ?'); valores.push(descripcion); }
    if (categoria !== undefined) { campos.push('categoria = ?'); valores.push(categoria); }
    if (precio_unitario !== undefined) { campos.push('precio_unitario = ?'); valores.push(precio_unitario); }
    if (stock_actual !== undefined) { campos.push('stock_actual = ?'); valores.push(stock_actual); }
    if (stock_minimo !== undefined) { campos.push('stock_minimo = ?'); valores.push(stock_minimo); }
    if (estado !== undefined) { campos.push('estado = ?'); valores.push(estado); }

    if (campos.length === 0) {
      return res.status(400).json({
        error: true,
        mensaje: 'No se proporcionaron campos para actualizar.'
      });
    }

    valores.push(id);
    await conexion.query(`UPDATE productos SET ${campos.join(', ')} WHERE id = ?`, valores);

    res.json({
      error: false,
      mensaje: 'Producto actualizado satisfactoriamente.',
      datos: { id: parseInt(id) }
    });
  } catch (error) {
    console.error('[productController.actualizarProducto] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al actualizar el producto.' });
  } finally {
    conexion.release();
  }
}

/**
 * DELETE /api/productos/:id
 * Elimina un producto (cambia su estado a 'inactivo' en lugar de borrar físicamente).
 */
async function eliminarProducto(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { id } = req.params;

    const [existente] = await conexion.query('SELECT id, estado FROM productos WHERE id = ?', [id]);
    if (existente.length === 0) {
      return res.status(404).json({ error: true, mensaje: 'Producto no encontrado.' });
    }

    // Eliminación lógica: marcar como inactivo para conservar el historial de movimientos
    await conexion.query('UPDATE productos SET estado = ? WHERE id = ?', ['inactivo', id]);

    res.json({
      error: false,
      mensaje: 'Producto eliminado (desactivado) satisfactoriamente.',
      datos: { id: parseInt(id), estado: 'inactivo' }
    });
  } catch (error) {
    console.error('[productController.eliminarProducto] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al eliminar el producto.' });
  } finally {
    conexion.release();
  }
}

module.exports = {
  listarProductos,
  registrarProducto,
  actualizarProducto,
  eliminarProducto
};
