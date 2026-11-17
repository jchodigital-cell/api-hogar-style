/**
 * controllers/userController.js
 *
 * Gestión de usuarios del sistema (módulo administrativo).
 * El backend original solo exponía el registro público; estas operaciones
 * permiten al administrador listar, crear, editar y desactivar usuarios
 * reutilizando la tabla `usuarios` existente, sin cambiar el esquema.
 *
 * Endpoints (todos requieren rol administrador):
 *   GET    /api/usuarios       -> Lista usuarios
 *   POST   /api/usuarios       -> Crea un usuario
 *   PUT    /api/usuarios/:id   -> Actualiza un usuario
 *   DELETE /api/usuarios/:id   -> Desactiva un usuario (eliminación lógica)
 */

const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const ROLES_VALIDOS = ['administrador', 'vendedor', 'bodeguero'];
const ESTADOS_VALIDOS = ['activo', 'inactivo'];
const LONGITUD_MINIMA_PASSWORD = 6;

/**
 * Valida el formato básico de un correo electrónico.
 *
 * @param {string} email Correo a validar.
 * @returns {boolean} true si el formato es válido.
 */
function esEmailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

/**
 * Cuenta los administradores activos para evitar dejar el sistema sin acceso.
 *
 * @param {object} conexion Conexión de MySQL.
 * @param {number} [excluirId] Usuario que se excluye del conteo.
 * @returns {Promise<number>} Cantidad de administradores activos.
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
 * Lista los usuarios sin exponer el hash de la contraseña.
 */
async function listarUsuarios(req, res) {
  try {
    const [usuarios] = await pool.query(
      `SELECT id, nombre, email, usuario, rol, estado, fecha_creacion, fecha_actualizacion
       FROM usuarios
       ORDER BY estado ASC, nombre ASC`
    );

    res.json({
      error: false,
      mensaje: 'Usuarios consultados satisfactoriamente.',
      total: usuarios.length,
      datos: usuarios
    });
  } catch (error) {
    console.error('[userController.listarUsuarios] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al consultar los usuarios.' });
  }
}

/**
 * POST /api/usuarios
 * Crea un usuario desde el módulo administrativo.
 *
 * Body: { nombre, email, usuario, password, rol }
 */
async function crearUsuario(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { nombre, email, usuario, password, rol } = req.body;

    if (!nombre || !email || !usuario || !password) {
      return res.status(400).json({
        error: true,
        mensaje: 'Faltan campos obligatorios.',
        campos_requeridos: ['nombre', 'email', 'usuario', 'password']
      });
    }

    if (!esEmailValido(email)) {
      return res.status(400).json({ error: true, mensaje: 'El correo electrónico no es válido.' });
    }

    if (String(password).length < LONGITUD_MINIMA_PASSWORD) {
      return res.status(400).json({
        error: true,
        mensaje: `La contraseña debe tener al menos ${LONGITUD_MINIMA_PASSWORD} caracteres.`
      });
    }

    const rolFinal = rol || 'vendedor';
    if (!ROLES_VALIDOS.includes(rolFinal)) {
      return res.status(400).json({ error: true, mensaje: 'El rol indicado no es válido.' });
    }

    const [existentes] = await conexion.query(
      'SELECT id FROM usuarios WHERE email = ? OR usuario = ?',
      [String(email).trim(), String(usuario).trim()]
    );

    if (existentes.length > 0) {
      return res.status(409).json({
        error: true,
        mensaje: 'El correo electrónico o el nombre de usuario ya están registrados.'
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const [resultado] = await conexion.query(
      `INSERT INTO usuarios (nombre, email, usuario, password, rol, estado)
       VALUES (?, ?, ?, ?, ?, 'activo')`,
      [String(nombre).trim(), String(email).trim(), String(usuario).trim(), passwordHash, rolFinal]
    );

    res.status(201).json({
      error: false,
      mensaje: 'Usuario creado satisfactoriamente.',
      datos: {
        id: resultado.insertId,
        nombre: String(nombre).trim(),
        email: String(email).trim(),
        usuario: String(usuario).trim(),
        rol: rolFinal,
        estado: 'activo'
      }
    });
  } catch (error) {
    console.error('[userController.crearUsuario] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al crear el usuario.' });
  } finally {
    conexion.release();
  }
}

/**
 * PUT /api/usuarios/:id
 * Actualiza datos del usuario. La contraseña solo se cambia si se envía.
 *
 * Body: { nombre, email, rol, estado, password? }
 */
async function actualizarUsuario(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { id } = req.params;
    const { nombre, email, rol, estado, password } = req.body;

    const [usuarios] = await conexion.query(
      'SELECT id, nombre, email, usuario, rol, estado FROM usuarios WHERE id = ?',
      [id]
    );

    if (usuarios.length === 0) {
      return res.status(404).json({ error: true, mensaje: 'Usuario no encontrado.' });
    }

    const usuarioActual = usuarios[0];

    if (email !== undefined && !esEmailValido(email)) {
      return res.status(400).json({ error: true, mensaje: 'El correo electrónico no es válido.' });
    }

    if (rol !== undefined && !ROLES_VALIDOS.includes(rol)) {
      return res.status(400).json({ error: true, mensaje: 'El rol indicado no es válido.' });
    }

    if (estado !== undefined && !ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({ error: true, mensaje: 'El estado indicado no es válido.' });
    }

    if (password !== undefined && password !== '' && String(password).length < LONGITUD_MINIMA_PASSWORD) {
      return res.status(400).json({
        error: true,
        mensaje: `La contraseña debe tener al menos ${LONGITUD_MINIMA_PASSWORD} caracteres.`
      });
    }

    // Un administrador no puede desactivarse ni cambiarse el rol a sí mismo.
    if (Number(id) === Number(req.user.id)) {
      if (estado === 'inactivo') {
        return res.status(400).json({
          error: true,
          mensaje: 'No puedes desactivar tu propia cuenta.'
        });
      }
      if (rol !== undefined && rol !== usuarioActual.rol) {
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
      ((estado === 'inactivo') || (rol !== undefined && rol !== 'administrador'))
    ) {
      const administradores = await contarAdministradoresActivos(conexion, id);
      if (administradores === 0) {
        return res.status(409).json({
          error: true,
          mensaje: 'Debe existir al menos un administrador activo en el sistema.'
        });
      }
    }

    if (email !== undefined) {
      const [duplicados] = await conexion.query(
        'SELECT id FROM usuarios WHERE email = ? AND id <> ?',
        [String(email).trim(), id]
      );
      if (duplicados.length > 0) {
        return res.status(409).json({
          error: true,
          mensaje: 'El correo electrónico ya está registrado por otro usuario.'
        });
      }
    }

    const campos = [];
    const valores = [];

    if (nombre !== undefined) { campos.push('nombre = ?'); valores.push(String(nombre).trim()); }
    if (email !== undefined) { campos.push('email = ?'); valores.push(String(email).trim()); }
    if (rol !== undefined) { campos.push('rol = ?'); valores.push(rol); }
    if (estado !== undefined) { campos.push('estado = ?'); valores.push(estado); }
    if (password !== undefined && password !== '') {
      campos.push('password = ?');
      valores.push(await bcrypt.hash(String(password), 10));
    }

    if (campos.length === 0) {
      return res.status(400).json({
        error: true,
        mensaje: 'No se proporcionaron campos para actualizar.'
      });
    }

    valores.push(id);
    await conexion.query(`UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`, valores);

    res.json({
      error: false,
      mensaje: 'Usuario actualizado satisfactoriamente.',
      datos: { id: Number(id) }
    });
  } catch (error) {
    console.error('[userController.actualizarUsuario] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al actualizar el usuario.' });
  } finally {
    conexion.release();
  }
}

/**
 * DELETE /api/usuarios/:id
 * Desactiva el usuario (eliminación lógica) para conservar el historial
 * de movimientos asociados. No permite desactivar la propia cuenta.
 */
async function eliminarUsuario(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { id } = req.params;

    if (Number(id) === Number(req.user.id)) {
      return res.status(400).json({
        error: true,
        mensaje: 'No puedes desactivar tu propia cuenta.'
      });
    }

    const [usuarios] = await conexion.query(
      'SELECT id, rol, estado FROM usuarios WHERE id = ?',
      [id]
    );

    if (usuarios.length === 0) {
      return res.status(404).json({ error: true, mensaje: 'Usuario no encontrado.' });
    }

    const usuario = usuarios[0];

    if (usuario.estado === 'inactivo') {
      return res.status(409).json({
        error: true,
        mensaje: 'El usuario ya se encuentra inactivo.'
      });
    }

    if (usuario.rol === 'administrador') {
      const administradores = await contarAdministradoresActivos(conexion, id);
      if (administradores === 0) {
        return res.status(409).json({
          error: true,
          mensaje: 'Debe existir al menos un administrador activo en el sistema.'
        });
      }
    }

    await conexion.query("UPDATE usuarios SET estado = 'inactivo' WHERE id = ?", [id]);

    res.json({
      error: false,
      mensaje: 'Usuario desactivado satisfactoriamente.',
      datos: { id: Number(id), estado: 'inactivo' }
    });
  } catch (error) {
    console.error('[userController.eliminarUsuario] Error:', error.message);
    res.status(500).json({ error: true, mensaje: 'Error al desactivar el usuario.' });
  } finally {
    conexion.release();
  }
}

module.exports = {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
};
