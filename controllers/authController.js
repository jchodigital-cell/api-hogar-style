/**
 * controllers/authController.js
 * 
 * Controlador de autenticación: registro de usuarios e inicio de sesión.
 * 
 * Endpoints:
 *   POST /api/auth/register  -> Registra un nuevo usuario
 *   POST /api/auth/login     -> Autentica usuario y devuelve un token JWT
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

/**
 * POST /api/auth/register
 * Registra un nuevo usuario en el sistema.
 * La contraseña se hashea con bcrypt antes de guardarse.
 */
async function register(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { nombre, email, usuario, password, rol } = req.body;

    // Validar campos obligatorios
    if (!nombre || !email || !usuario || !password) {
      return res.status(400).json({
        error: true,
        mensaje: 'Faltan campos obligatorios.',
        campos_requeridos: ['nombre', 'email', 'usuario', 'password']
      });
    }

    // Validar que el correo y el nombre de usuario no existan ya
    const [existentes] = await conexion.query(
      'SELECT id FROM usuarios WHERE email = ? OR usuario = ?',
      [email, usuario]
    );

    if (existentes.length > 0) {
      return res.status(409).json({
        error: true,
        mensaje: 'El correo electrónico o el nombre de usuario ya están registrados.'
      });
    }

    // Hashear la contraseña (costo 10 rondas)
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Insertar el nuevo usuario
    const [resultado] = await conexion.query(
      `INSERT INTO usuarios (nombre, email, usuario, password, rol, estado)
       VALUES (?, ?, ?, ?, ?, 'activo')`,
      [nombre, email, usuario, passwordHash, rol || 'vendedor']
    );

    res.status(201).json({
      error: false,
      mensaje: 'Usuario registrado satisfactoriamente.',
      datos: {
        id: resultado.insertId,
        nombre,
        email,
        usuario,
        rol: rol || 'vendedor'
      }
    });
  } catch (error) {
    console.error('[authController.register] Error:', error.message);
    res.status(500).json({
      error: true,
      mensaje: 'Error al registrar el usuario.'
    });
  } finally {
    conexion.release();
  }
}

/**
 * POST /api/auth/login
 * Autentica al usuario con usuario y contraseña.
 * Si es correcto, devuelve un mensaje de autenticación satisfactoria y un token JWT.
 * Si falla, devuelve error de autenticación.
 */
async function login(req, res) {
  const conexion = await pool.getConnection();
  try {
    const { usuario, password } = req.body;

    // Validar campos obligatorios
    if (!usuario || !password) {
      return res.status(400).json({
        error: true,
        mensaje: 'Faltan credenciales. Proporciona usuario y contraseña.'
      });
    }

    // Buscar el usuario por nombre de usuario
    const [usuarios] = await conexion.query(
      'SELECT id, nombre, email, usuario, password, rol, estado FROM usuarios WHERE usuario = ?',
      [usuario]
    );

    if (usuarios.length === 0) {
      // Usuario no encontrado -> error de autenticación
      return res.status(401).json({
        error: true,
        mensaje: 'Error en la autenticación: usuario o contraseña incorrectos.'
      });
    }

    const user = usuarios[0];

    // Verificar que la cuenta esté activa
    if (user.estado !== 'activo') {
      return res.status(403).json({
        error: true,
        mensaje: 'La cuenta está inactiva. Contacta al administrador.'
      });
    }

    // Comparar la contraseña ingresada con la hasheada almacenada
    const coincide = await bcrypt.compare(password, user.password);

    if (!coincide) {
      // Contraseña incorrecta -> error de autenticación
      return res.status(401).json({
        error: true,
        mensaje: 'Error en la autenticación: usuario o contraseña incorrectos.'
      });
    }

    // Autenticación correcta: generar token JWT
    const payload = {
      id: user.id,
      usuario: user.usuario,
      email: user.email,
      rol: user.rol
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'hogar_style_secreto_2024', {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });

    // Responder con mensaje de autenticación satisfactoria
    res.json({
      error: false,
      mensaje: 'Autenticación satisfactoria.',
      datos: {
        id: user.id,
        nombre: user.nombre,
        usuario: user.usuario,
        rol: user.rol,
        token,
        expira_en: process.env.JWT_EXPIRES_IN || '24h'
      }
    });
  } catch (error) {
    console.error('[authController.login] Error:', error.message);
    res.status(500).json({
      error: true,
      mensaje: 'Error al iniciar sesión.'
    });
  } finally {
    conexion.release();
  }
}

module.exports = { register, login };
