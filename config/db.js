/**
 * config/db.js
 * 
 * Configuración de la conexión a la base de datos MySQL (XAMPP).
 * Utiliza mysql2 con promesas para facilitar el uso de async/await.
 * 
 * Requisitos previos en XAMPP:
 *   1. Iniciar Apache y MySQL desde el panel de control de XAMPP.
 *   2. Crear la base de datos ejecutando database/schema.sql en phpMyAdmin.
 *   3. Crear un archivo .env en la raíz con las credenciales (ver .env.example).
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

// Pool de conexiones a MySQL.
// Un pool permite reutilizar conexiones y mejorar el rendimiento de la API.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_hogar_style',
  connectionLimit: 10,          // Máximo de conexiones simultáneas
  waitForConnections: true,     // Esperar si se alcanza el límite
  queueLimit: 0,                // Sin límite de cola de espera
  multipleStatements: false     // Por seguridad, se desactivan sentencias múltiples
});

/**
 * Prueba la conexión a la base de datos al iniciar el servidor.
 * Si falla, muestra un mensaje claro para revisar XAMPP y el archivo .env.
 */
async function probarConexion() {
  let conexion;
  try {
    conexion = await pool.getConnection();
    console.log('[DB] ✅ Conexión exitosa a MySQL (XAMPP) - Base de datos:', process.env.DB_NAME);
  } catch (error) {
    console.error('[DB] ❌ Error al conectar con MySQL:');
    console.error('[DB]   Asegúrate de que MySQL esté iniciado en XAMPP.');
    console.error('[DB]   Revisa que exista el archivo .env con DB_USER, DB_PASSWORD y DB_NAME.');
    console.error('[DB]   Detalle:', error.message);
    process.exit(1); // Detener el servidor si no hay base de datos
  } finally {
    if (conexion) conexion.release();
  }
}

module.exports = { pool, probarConexion };
