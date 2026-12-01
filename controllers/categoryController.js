/**
 * controllers/categoryController.js
 *
 * Gestión de categorías de productos.
 *
 * El esquema original almacena la categoría como texto (`productos.categoria`),
 * por lo que las categorías se administran a partir de los valores registrados
 * en los productos, sin crear tablas nuevas.
 *
 * Endpoints:
 *   GET    /api/categorias           -> Lista categorías con indicadores
 *   PUT    /api/categorias/:nombre   -> Renombra una categoría
 *   DELETE /api/categorias/:nombre   -> Deja los productos sin categoría
 */

const { pool } = require('../config/db');

const CATEGORIA_SIN_ASIGNAR = 'Sin categoría';

/**
 * Convierte el nombre recibido por URL al valor almacenado en la base de datos.
 *
 * @param {string} nombre Nombre recibido en la ruta.
 * @returns {string|null} Valor para la columna `categoria`.
 */
function normalizarCategoria(nombre) {
  const valor = String(nombre || '').trim();
  if (!valor || valor === CATEGORIA_SIN_ASIGNAR) return null;
  return valor;
}

/**
 * GET /api/categorias
 * Categorías activas con cantidad de productos, existencias y valor.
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

    const datos = categorias.map((categoria) => ({
      ...categoria,
      total_productos: Number(categoria.total_productos),
      total_stock: Number(categoria.total_stock),
      valor_inventario: Number(categoria.valor_inventario),
      productos_bajo_stock: Number(categoria.productos_bajo_stock)
    }));

    return res.json({
      error: false,
      mensaje: 'Categorías consultadas satisfactoriamente.',
      total: datos.length,
      datos
    });
  } catch (error) {
    console.error('[categoryController.listarCategorias] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al consultar las categorías.' });
  }
}

/**
 * PUT /api/categorias/:nombre
 * Renombra una categoría en todos los productos que la usan.
 */
async function renombrarCategoria(req, res) {
  let conexion;
  try {
    const categoriaActual = normalizarCategoria(req.params.nombre);
    const nuevoNombre = String(req.body?.nuevo_nombre || '').trim();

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

    conexion = await pool.getConnection();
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

    return res.json({
      error: false,
      mensaje: 'Categoría actualizada satisfactoriamente.',
      datos: {
        nombre_anterior: categoriaActual,
        nombre_nuevo: nuevoNombre,
        productos_actualizados: resultado.affectedRows
      }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[categoryController.renombrarCategoria] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al actualizar la categoría.' });
  } finally {
    if (conexion) conexion.release();
  }
}

/**
 * DELETE /api/categorias/:nombre
 * Deja sin categoría a los productos que usan la categoría indicada.
 */
async function eliminarCategoria(req, res) {
  let conexion;
  try {
    const categoria = normalizarCategoria(req.params.nombre);

    if (!categoria) {
      return res.status(400).json({
        error: true,
        mensaje: 'Debes indicar una categoría válida para eliminar.'
      });
    }

    conexion = await pool.getConnection();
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

    return res.json({
      error: false,
      mensaje: 'Categoría eliminada. Los productos quedaron sin categoría.',
      datos: {
        categoria,
        productos_actualizados: resultado.affectedRows
      }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[categoryController.eliminarCategoria] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al eliminar la categoría.' });
  } finally {
    if (conexion) conexion.release();
  }
}

module.exports = {
  CATEGORIA_SIN_ASIGNAR,
  listarCategorias,
  renombrarCategoria,
  eliminarCategoria
};
