/**
 * scripts/export-db.js
 *
 * Exporta los datos de la base de datos configurada a un archivo SQL local.
 * Se usa para migrar la información desde XAMPP/MariaDB local hacia el
 * proveedor MySQL en la nube sin pérdida de datos.
 *
 * Uso:
 *   npm run db:export
 *
 * Salida:
 *   database/exports/backup_hogar_style_YYYYMMDD_HHmmss.sql
 *
 * El archivo contiene hashes de contraseñas y datos reales. La carpeta
 * database/exports/ está excluida por .gitignore: NO la subas al repositorio.
 */

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

const TABLAS = ['usuarios', 'productos', 'movimientos_inventario', 'alertas_inventario'];

/**
 * Escapa un valor para SQL usando la conexión de mysql2.
 *
 * @param {object} conexion Conexión MySQL.
 * @param {unknown} valor Valor.
 * @returns {string} Valor escapado.
 */
function escapar(conexion, valor) {
  if (valor === null || valor === undefined) return 'NULL';
  return conexion.escape(valor);
}

async function main() {
  const conexion = await pool.getConnection();

  try {
    const ahora = new Date();
    const marca = [
      ahora.getFullYear(),
      String(ahora.getMonth() + 1).padStart(2, '0'),
      String(ahora.getDate()).padStart(2, '0')
    ].join('') + '_' + [
      String(ahora.getHours()).padStart(2, '0'),
      String(ahora.getMinutes()).padStart(2, '0'),
      String(ahora.getSeconds()).padStart(2, '0')
    ].join('');

    const carpeta = path.join(__dirname, '..', 'database', 'exports');
    fs.mkdirSync(carpeta, { recursive: true });

    const archivo = path.join(carpeta, `backup_hogar_style_${marca}.sql`);
    const lineas = [
      '-- ============================================================================',
      '-- RESPALDO DE DATOS - SISTEMA DE CONTROL DE INVENTARIOS HOGAR STYLE',
      `-- Generado: ${ahora.toISOString()}`,
      '-- Importar sobre una base de datos vacía con database/schema.sql aplicado.',
      '-- Contiene datos personales y hashes de contraseñas: NO versionar.',
      '-- ============================================================================',
      '',
      'SET NAMES utf8mb4;',
      'SET FOREIGN_KEY_CHECKS = 0;',
      ''
    ];

    for (const tabla of TABLAS) {
      const [filas] = await conexion.query(`SELECT * FROM \`${tabla}\``);
      if (filas.length === 0) {
        lineas.push(`-- ${tabla}: sin registros`, '');
        continue;
      }

      const columnas = Object.keys(filas[0]);
      lineas.push(`-- ${tabla}: ${filas.length} registros`);

      for (const fila of filas) {
        const valores = columnas.map((columna) => escapar(conexion, fila[columna]));
        lineas.push(
          `INSERT INTO \`${tabla}\` (${columnas.map((c) => `\`${c}\``).join(', ')}) VALUES (${valores.join(', ')});`
        );
      }

      lineas.push('');
    }

    lineas.push('SET FOREIGN_KEY_CHECKS = 1;', '');

    fs.writeFileSync(archivo, lineas.join('\n'), 'utf8');
    console.log(`[db:export] Respaldo generado: ${archivo}`);
  } finally {
    conexion.release();
    await pool.end();
  }
}

main().catch(async (error) => {
  console.error('[db:export] Error:', error.message);
  try {
    await pool.end();
  } catch {
    // Ignorar.
  }
  process.exit(1);
});
