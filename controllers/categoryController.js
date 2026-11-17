/**
 * controllers/categoryController.js
 *
 * Gestión de categorías de productos.
 *
 * IMPORTANTE SOBRE EL MODELO DE DATOS:
 * El esquema original de Hogar Style almacena la categoría como un campo de
 * texto (`productos.categoria`). Para respetar la estructura y las relaciones
 * existentes NO se creó una tabla nueva: las categorías se administran a partir
 * de los valores registrados en los productos.
 *
 * Operaciones disponibles:
 *   GET    /api/categorias                    -> Lista categorías con indicadores
 *   PUT    /api/categorias/:nombre            -> Renombra una categoría
 *   DELETE /api/categorias/:nombre            -> Deja los productos sin categoría
 */

const { pool } = require('../config/db');

const CATEGORIA_SIN_ASIGNAR = 'Sin categoría';

/**
 * Convierte el nombre recibido por URL al valor almacenado en la base de datos.
 * La categoría "Sin categoría" representa los valores NULL o vacíos.
 *
 * @param {string} nombre Nombre recibido en la ruta.
 * @returns {string|null} Valor para usar en la columna `categoria`.
 */
function normalizarCategoria(nombre) {
  const valor = String(nombre || '').trim();
  if (!valor || valor === CATEGORIA_SIN_ASIGNAR) return null;
  return valor;
}

/**
 * GET /api/categorias
 * Devuelve las categorías activas con cantidad de productos, existencias y
 * valor del inventario. Se calcula en tiempo real desde la tabla productos.
 */
async function listarCategorias(req, res) {
  try {
    const [categorias] = await pool.query(
      `SELECT COALESCE(NULLIF(TRIM(categoria), ''), ?) AS nombre,
              COUNT(*) AS total_productos,
              COALESCE(SUM(stock_actual), 0) AS total_stock,
              COALESCE(SUM(stock_actual * precio_unitario), 0) AS valor_inventario,
              SUM(CASE WHEN stock_actual <= stock_minimo THEN 1 ELSE 0 END) AS productos_bajo_stock
       FROM productos
       WHERE estado = 'activo'
       GROUP BY COALESCE(NULLIF(TRIM(categoria), ''), ?)
       ORDER BY nombre ASC`,
      [CATEGORIA_SIN_ASIGNAR, CATEGORIA_SIN_ASIGNAR]
    );

    // Normaliza los valores numéricos que MySQL entrega como texto (DECIMAL/BIGINT).
    const datos = categorias.map((categoria) => ({
      ...categoria,
      total_productos: Number(categoria.total_productos),
      total_stock: Number(categoria.total_stock),
      valor_inventario: Number(categoria.valor_inventario),
      productos_bajo_stock: Number(categoria.productos_bajo_stock)
    }));

    res.json({
      error: false,
      mensaje: 'Categorías consultadas satisfactoriamente.',
      total: datos.length,
      datos
    });
  } catch (error) {
    console.error('[categoryController.listarCategorias] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al consultar las categorías.' });
  }
}

/**
 * PUT /api/categorias/:nombre
 * Renombra una categoría en todos los productos que la utilizan.
 * Si el nuevo nombre ya existe, las categorías se fusionan.
 *
 * Body: { "nuevo_nombre": "Aseo" }
 */
async function renombrarCategoria(req, res) {
  const conexion = await pool.getConnection();
  try {
    const categoriaActual = normalizarCategoria(req.params.nombre);
    const nuevoNombre = String(req.body?.nuevo_nombre || '').trim();

    if (!nuevoNombre) {
      return res.status(400).json({
        error: true,
        mensaje: 'El nuevo nombre de la categoría es obligatorio.'
      });
    }

    if (nuevoNombre.length > 100) {
      return res.status(400).json({
        error: true,
        mensaje: 'El nombre de la categoría no puede superar los 100 caracteres.'
      });
    }

    if (!categoriaActual) {
      return res.status(400).json({
        error: true,
        mensaje: 'No se puede renombrar la categoría "Sin categoría".'
      });
    }

    if (categoriaActual === nuevoNombre) {
      return res.status(400).json({
        error: true,
        mensaje: 'El nuevo nombre debe ser diferente al actual.'
      });
    }

    await conexion.beginTransaction();

    const [resultado] = await conexion.query(
      'UPDATE productos SET categoria = ? WHERE categoria = ?',
      [nuevoNombre, categoriaActual]
    );

    if (resultado.affectedRows === 0) {
      await conexion.rollback();
      return res.status(404).json({
        error: true,
        mensaje: 'La categoría indicada no existe o no tiene productos asociados.'
      });
    }

    await conexion.commit();

    res.json({
      error: false,
      mensaje: 'Categoría actualizada satisfactoriamente.',
      datos: {
        nombre_anterior: categoriaActual,
        nombre_nuevo: nuevoNombre,
        productos_actualizados: resultado.affectedRows
      }
    });
  } catch (error) {
    await conexion.rollback();
    console.error('[categoryController.renombrarCategoria] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al actualizar la categoría.' });
  } finally {
    conexion.release();
  }
}

/**
 * DELETE /api/categorias/:nombre
 * Elimina la categoría de los productos que la usan (los deja "Sin categoría").
 * No elimina productos, conservando el historial del inventario.
 */
async function eliminarCategoria(req, res) {
  const conexion = await pool.getConnection();
  try {
    const categoria = normalizarCategoria(req.params.nombre);

    if (!categoria) {
      return res.status(400).json({
        error: true,
        mensaje: 'Debes indicar una categoría válida para eliminar.'
      });
    }

    await conexion.beginTransaction();

    const [resultado] = await conexion.query(
      'UPDATE productos SET categoria = NULL WHERE categoria = ?',
      [categoria]
    );

    if (resultado.affectedRows === 0) {
      await conexion.rollback();
      return res.status(404).json({
        error: true,
        mensaje: 'La categoría indicada no existe o no tiene productos asociados.'
      });
    }

    await conexion.commit();

    res.json({
      error: false,
      mensaje: 'Categoría eliminada. Los productos quedaron sin categoría.',
      datos: {
        categoria,
        productos_actualizados: resultado.affectedRows
      }
    });
  } catch (error) {
    await conexion.rollback();
    console.error('[categoryController.eliminarCategoria] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al eliminar la categoría.' });
  } finally {
    conexion.release();
  }
}

module.exports = {
  CATEGORIA_SIN_ASIGNAR,
  listarCategorias,
  renombrarCategoria,
  eliminarCategoria
};
