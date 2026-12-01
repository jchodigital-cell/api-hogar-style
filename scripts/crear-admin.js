/**
 * scripts/crear-admin.js
 *
 * Crea o actualiza el usuario administrador inicial en la base de datos
 * configurada por las variables de entorno. Útil para aprovisionar producción
 * sin importar datos de demostración.
 *
 * Uso:
 *   ADMIN_USUARIO=admin ADMIN_EMAIL=admin@hogarstyle.com \
 *   ADMIN_PASSWORD='ClaveSegura123' npm run db:admin
 *
 * Si no se define ADMIN_PASSWORD, el script genera una contraseña aleatoria y
 * la muestra una sola vez en la consola.
 */

require('dotenv').config();

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function main() {
  const nombre = process.env.ADMIN_NOMBRE || 'Administrador Sistema';
  const email = (process.env.ADMIN_EMAIL || 'admin@hogarstyle.com').trim();
  const usuario = (process.env.ADMIN_USUARIO || 'admin').trim();
  const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url');
  const passwordGenerada = !process.env.ADMIN_PASSWORD;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_EMAIL no es un correo válido.');
  }
  if (usuario.length < 3) {
    throw new Error('ADMIN_USUARIO debe tener al menos 3 caracteres.');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD debe tener al menos 8 caracteres.');
  }

  const hash = await bcrypt.hash(password, Number(process.env.BCRYPT_SALT_ROUNDS || 10));

  const [existentes] = await pool.query(
    'SELECT id FROM usuarios WHERE usuario = ? OR email = ? LIMIT 1',
    [usuario, email]
  );

  if (existentes.length > 0) {
    await pool.query(
      `UPDATE usuarios
       SET nombre = ?, email = ?, usuario = ?, password = ?, rol = 'administrador', estado = 'activo'
       WHERE id = ?`,
      [nombre, email, usuario, hash, existentes[0].id]
    );
    console.log(`[db:admin] Administrador actualizado (id ${existentes[0].id}, usuario "${usuario}").`);
  } else {
    const [resultado] = await pool.query(
      `INSERT INTO usuarios (nombre, email, usuario, password, rol, estado)
       VALUES (?, ?, ?, ?, 'administrador', 'activo')`,
      [nombre, email, usuario, hash]
    );
    console.log(`[db:admin] Administrador creado (id ${resultado.insertId}, usuario "${usuario}").`);
  }

  if (passwordGenerada) {
    console.log('[db:admin] Contraseña temporal generada (guárdala y cámbiala al iniciar sesión):');
    console.log(`           ${password}`);
  }

  await pool.end();
}

main().catch(async (error) => {
  console.error('[db:admin] Error:', error.message);
  try {
    await pool.end();
  } catch {
    // Ignorar.
  }
  process.exit(1);
});
