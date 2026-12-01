/**
 * scripts/import-db.js
 *
 * Importa un respaldo SQL en la base de datos configurada por variables de
 * entorno (útil para cargar la información local en el MySQL de la nube).
 *
 * Uso seguro:
 *   CONFIRM_IMPORT=si node scripts/import-db.js database/exports/backup.sql
 *
 * Requisitos:
 *   - La base de datos destino debe existir y tener el esquema aplicado.
 *   - El archivo debe haberse generado con scripts/export-db.js.
 *
 * ADVERTENCIA: ejecutar sobre una base con datos puede provocar conflictos de
 * claves primarias. Úsalo sobre una base vacía o haz un respaldo antes.
 */

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const archivo = process.argv[2];

if (!archivo) {
  console.error('Uso: CONFIRM_IMPORT=si node scripts/import-db.js <archivo.sql>');
  process.exit(1);
}

if (!['si', 'sí', 'yes', 'true', '1'].includes(String(process.env.CONFIRM_IMPORT || '').toLowerCase())) {
  console.error('Operación no confirmada. Define CONFIRM_IMPORT=si para continuar.');
  process.exit(1);
}

const ruta = path.resolve(process.cwd(), archivo);
if (!fs.existsSync(ruta)) {
  console.error(`No existe el archivo: ${ruta}`);
  process.exit(1);
}

async function main() {
  let host;
  let port;
  let user;
  let password;
  let database;

  if (process.env.DATABASE_URL) {
    const url = new URL(process.env.DATABASE_URL);
    host = url.hostname;
    port = Number(url.port || 3306);
    user = decodeURIComponent(url.username);
    password = decodeURIComponent(url.password);
    database = decodeURIComponent(url.pathname.replace(/^\//, ''));
  } else {
    host = process.env.DB_HOST || 'localhost';
    port = Number(process.env.DB_PORT || 3306);
    user = process.env.DB_USER || 'root';
    password = process.env.DB_PASSWORD || '';
    database = process.env.DB_NAME || 'db_hogar_style';
  }

  const sslActivo = ['1', 'true', 'yes', 'si', 'sí'].includes(
    String(process.env.DB_SSL || '').toLowerCase()
  );

  const conexion = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database,
    multipleStatements: true,
    connectTimeout: 15000,
    ...(sslActivo
      ? {
          ssl: {
            rejectUnauthorized: !['false', '0', 'no'].includes(
              String(process.env.DB_SSL_REJECT_UNAUTHORIZED || 'true').toLowerCase()
            ),
            ...(process.env.DB_SSL_CA ? { ca: process.env.DB_SSL_CA.replace(/\\n/g, '\n') } : {})
          }
        }
      : {})
  });

  try {
    const sql = fs.readFileSync(ruta, 'utf8');
    console.log(`[db:import] Importando ${ruta} en ${host}:${port}/${database}...`);
    await conexion.query(sql);
    console.log('[db:import] Importación finalizada correctamente.');
  } finally {
    await conexion.end();
  }
}

main().catch((error) => {
  console.error('[db:import] Error:', error.message);
  process.exit(1);
});
