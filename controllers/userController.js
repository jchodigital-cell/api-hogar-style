/**
 * controllers/userController.js
 *
 * Gestión de usuarios del sistema (solo administrador).
 *
 * Endpoints:
 *   GET    /api/usuarios       -> Lista usuarios
 *   POST   /api/usuarios       -> Crea un usuario
 *   PUT    /api/usuarios/:id   -> Actualiza un usuario
 *   DELETE /api/usuarios/:id   -> Desactiva un usuario (eliminación lógica)
 */

const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

/**
 * Cuenta los administradores activos para evitar dejar el sistema sin acceso.
 *
 * @param {object} conexion Conexión de MySQL.
 * @param {number} [excluirId] Usuario excluido del conteo.
 * @returns {Promise<number>} Administradores activos.
 */
async function contarAdministradoresActivos(conexion, excluirId = null) {
  const sql = excluirId
    ? "SELECT COUNT(*) AS total FROM usuarios WHERE rol = 'administrador' AND estado = 'activo' AND id <> ?"
    : "SELECT COUNT(*) AS total FROM usuarios WHERE rol = 'administrador' AND estado = 'activo'";

  const [filas] = await conexion.query(sql, excluirId ? [excluirId] : []);
  return Number(filas[0].total);
}

/**
 * GET /api/usuarios
 * Lista usuarios sin exponer el hash de la contraseña.
 */
async function listarUsuarios(req, res) {
  try {
    const [usuarios] = await pool.query(
      `SELECT id, nombre, email, usuario, rol, estado, fecha_creacion, fecha_actualizacion
       FROM usuarios
       ORDER BY estado ASC, nombre ASC`
    );

    return res.json({
      error: false,
      mensaje: 'Usuarios consultados satisfactoriamente.',
      total: usuarios.length,
      datos: usuarios
    });
  } catch (error) {
    console.error('[userController.listarUsuarios] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al consultar los usuarios.' });
  }
}

/**
 * POST /api/usuarios
 * Crea un usuario desde el módulo administrativo.
 */
async function crearUsuario(req, res) {
  let conexion;
  try {
    const { nombre, email, usuario, password, rol } = req.body;

    conexion = await pool.getConnection();

    const [existentes] = await conexion.query(
      'SELECT id FROM usuarios WHERE email = ? OR usuario = ? LIMIT 1',
      [email, usuario]
    );

    if (existentes.length > 0) {
      return res.status(409).json({
        error: true,
        mensaje: 'El correo electrónico o el nombre de usuario ya están registrados.'
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const [resultado] = await conexion.query(
      `INSERT INTO usuarios (nombre, email, usuario, password, rol, estado)
       VALUES (?, ?, ?, ?, ?, 'activo')`,
      [nombre, email, usuario, passwordHash, rol || 'vendedor']
    );

    return res.status(201).json({
      error: false,
      mensaje: 'Usuario creado satisfactoriamente.',
      datos: {
        id: resultado.insertId,
        nombre,
        email,
        usuario,
        rol: rol || 'vendedor',
        estado: 'activo'
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: true,
        mensaje: 'El correo electrónico o el nombre de usuario ya están registrados.'
      });
    }
    console.error('[userController.crearUsuario] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al crear el usuario.' });
  } finally {
    if (conexion) conexion.release();
  }
}

/**
 * PUT /api/usuarios/:id
 * Actualiza datos del usuario. La contraseña solo cambia si se envía.
 */
async function actualizarUsuario(req, res) {
  let conexion;
  try {
    const { id } = req.params;
    const { nombre, email, rol, estado, password } = req.body;

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [usuarios] = await conexion.query(
      'SELECT id, nombre, email, usuario, rol, estado FROM usuarios WHERE id = ? FOR UPDATE',
      [id]
    );

    if (usuarios.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: true, mensaje: 'Usuario no encontrado.' });
    }

    const usuarioActual = usuarios[0];

    if (Number(id) === Number(req.user.id)) {
      if (estado === 'inactivo') {
        await conexion.rollback();
        return res.status(400).json({
          error: true,
          mensaje: 'No puedes desactivar tu propia cuenta.'
        });
      }
      if (rol !== undefined && rol !== usuarioActual.rol) {
        await conexion.rollback();
        return res.status(400).json({
          error: true,
          mensaje: 'No puedes cambiar tu propio rol.'
        });
      }
    }

    // Evita que el sistema quede sin administradores activos.
    if (
      usuarioActual.rol === 'administrador' &&
      usuarioActual.estado === 'activo' &&
      (estado === 'inactivo' || (rol !== undefined && rol !== 'administrador'))
    ) {
      const administradores = await contarAdministradoresActivos(conexion, id);
      if (administradores === 0) {
        await conexion.rollback();
        return res.status(409).json({
          error: true,
          mensaje: 'Debe existir al menos un administrador activo en el sistema.'
        });
      }
    }

    if (email !== undefined) {
      const [duplicados] = await conexion.query(
        'SELECT id FROM usuarios WHERE email = ? AND id <> ? LIMIT 1',
        [email, id]
      );
      if (duplicados.length > 0) {
        await conexion.rollback();
        return res.status(409).json({
          error: true,
          mensaje: 'El correo electrónico ya está registrado por otro usuario.'
        });
      }
    }

    const campos = [];
    const valores = [];

    if (nombre !== undefined) { campos.push('nombre = ?'); valores.push(nombre); }
    if (email !== undefined) { campos.push('email = ?'); valores.push(email); }
    if (rol !== undefined) { campos.push('rol = ?'); valores.push(rol); }
    if (estado !== undefined) { campos.push('estado = ?'); valores.push(estado); }
    if (password !== undefined && password !== '') {
      campos.push('password = ?');
      valores.push(await bcrypt.hash(password, SALT_ROUNDS));
    }

    if (campos.length === 0) {
      await conexion.rollback();
      return res.status(400).json({
        error: true,
        mensaje: 'No se proporcionaron campos para actualizar.'
      });
    }

    valores.push(id);
    await conexion.query(`UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`, valores);
    await conexion.commit();

    return res.json({
      error: false,
      mensaje: 'Usuario actualizado satisfactoriamente.',
      datos: { id: Number(id) }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[userController.actualizarUsuario] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al actualizar el usuario.' });
  } finally {
    if (conexion) conexion.release();
  }
}

/**
 * DELETE /api/usuarios/:id
 * Desactiva el usuario (eliminación lógica). No permite la propia cuenta.
 */
async function eliminarUsuario(req, res) {
  let conexion;
  try {
    const { id } = req.params;

    if (Number(id) === Number(req.user.id)) {
      return res.status(400).json({
        error: true,
        mensaje: 'No puedes desactivar tu propia cuenta.'
      });
    }

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [usuarios] = await conexion.query(
      'SELECT id, rol, estado FROM usuarios WHERE id = ? FOR UPDATE',
      [id]
    );

    if (usuarios.length === 0) {
      await conexion.rollback();
      return res.status(404).json({ error: true, mensaje: 'Usuario no encontrado.' });
    }

    const usuario = usuarios[0];

    if (usuario.estado === 'inactivo') {
      await conexion.rollback();
      return res.status(409).json({
        error: true,
        mensaje: 'El usuario ya se encuentra inactivo.'
      });
    }

    if (usuario.rol === 'administrador') {
      const administradores = await contarAdministradoresActivos(conexion, id);
      if (administradores === 0) {
        await conexion.rollback();
        return res.status(409).json({
          error: true,
          mensaje: 'Debe existir al menos un administrador activo en el sistema.'
        });
      }
    }

    await conexion.query("UPDATE usuarios SET estado = 'inactivo' WHERE id = ?", [id]);
    await conexion.commit();

    return res.json({
      error: false,
      mensaje: 'Usuario desactivado satisfactoriamente.',
      datos: { id: Number(id), estado: 'inactivo' }
    });
  } catch (error) {
    if (conexion) await conexion.rollback().catch(() => {});
    console.error('[userController.eliminarUsuario] Error:', error.message);
    return res.status(500).json({ error: true, mensaje: 'Error al desactivar el usuario.' });
  } finally {
    if (conexion) conexion.release();
  }
}

module.exports = {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
};
