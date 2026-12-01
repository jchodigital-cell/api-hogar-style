/**
 * controllers/authController.js
 *
 * Controlador de autenticación: registro de usuarios e inicio de sesión.
 *
 * Endpoints:
 *   POST /api/auth/register  -> Registro público (siempre crea rol vendedor)
 *   POST /api/auth/login     -> Autentica y devuelve un token JWT
 *   GET  /api/auth/me        -> Devuelve la sesión actual (requiere token)
 *
 * Nota de seguridad: el registro público NO permite elegir el rol. Los roles
 * administrativos solo se asignan desde POST/PUT /api/usuarios por un
 * administrador autenticado.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/jwt');

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

/**
 * POST /api/auth/register
 * Registra un usuario con rol vendedor.
 */
async function register(req, res) {
  try {
    const { nombre, email, usuario, password } = req.body;

    const [existentes] = await pool.query(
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

    const [resultado] = await pool.query(
      `INSERT INTO usuarios (nombre, email, usuario, password, rol, estado)
       VALUES (?, ?, ?, ?, 'vendedor', 'activo')`,
      [nombre, email, usuario, passwordHash]
    );

    return res.status(201).json({
      error: false,
      mensaje: 'Usuario registrado satisfactoriamente.',
      datos: {
        id: resultado.insertId,
        nombre,
        email,
        usuario,
        rol: 'vendedor'
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: true,
        mensaje: 'El correo electrónico o el nombre de usuario ya están registrados.'
      });
    }

    console.error('[authController.register] Error:', error.message);
    return res.status(500).json({
      error: true,
      mensaje: 'Error al registrar el usuario.'
    });
  }
}

/**
 * POST /api/auth/login
 * Autentica al usuario y devuelve un token JWT.
 */
async function login(req, res) {
  try {
    const { usuario, password } = req.body;

    const [usuarios] = await pool.query(
      'SELECT id, nombre, email, usuario, password, rol, estado FROM usuarios WHERE usuario = ? LIMIT 1',
      [usuario]
    );

    if (usuarios.length === 0) {
      return res.status(401).json({
        error: true,
        mensaje: 'Error en la autenticación: usuario o contraseña incorrectos.'
      });
    }

    const user = usuarios[0];

    if (user.estado !== 'activo') {
      return res.status(403).json({
        error: true,
        mensaje: 'La cuenta está inactiva. Contacta al administrador.'
      });
    }

    const coincide = await bcrypt.compare(password, user.password);

    if (!coincide) {
      return res.status(401).json({
        error: true,
        mensaje: 'Error en la autenticación: usuario o contraseña incorrectos.'
      });
    }

    const payload = {
      id: user.id,
      usuario: user.usuario,
      email: user.email,
      rol: user.rol
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.json({
      error: false,
      mensaje: 'Autenticación satisfactoria.',
      datos: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        usuario: user.usuario,
        rol: user.rol,
        token,
        expira_en: JWT_EXPIRES_IN
      }
    });
  } catch (error) {
    console.error('[authController.login] Error:', error.message);
    return res.status(500).json({
      error: true,
      mensaje: 'Error al iniciar sesión.'
    });
  }
}

/**
 * GET /api/auth/me
 * Devuelve los datos de la sesión actual a partir del token.
 */
async function perfil(req, res) {
  return res.json({
    error: false,
    mensaje: 'Sesión consultada satisfactoriamente.',
    datos: req.user
  });
}

module.exports = { register, login, perfil };
