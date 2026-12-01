/**
 * config/db.js
 *
 * Configuración de la conexión a MySQL/MariaDB.
 *
 * Soporta dos formas de configuración:
 *   1. Variables separadas: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME.
 *   2. Cadena de conexión: DATABASE_URL (formato mysql://usuario:clave@host:puerto/base).
 *
 * En producción (Render + MySQL en la nube) normalmente se usa DATABASE_URL o
 * variables separadas con DB_SSL=true. En desarrollo local con XAMPP basta con
 * DB_HOST=localhost, DB_USER=root y DB_PASSWORD vacío.
 *
 * La API NO se detiene si la base de datos no responde al arrancar: queda en
 * modo degradado y el endpoint /health informa el estado real. Esto evita que
 * un reinicio de la base de datos tumbe el proceso de Node.js.
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

const esProduccion = process.env.NODE_ENV === 'production';

/**
 * Interpreta un valor booleano de variable de entorno.
 *
 * @param {string|undefined} valor Valor a interpretar.
 * @param {boolean} porDefecto Valor por defecto.
 * @returns {boolean} Resultado booleano.
 */
function booleano(valor, porDefecto = false) {
  if (valor === undefined || valor === null || valor === '') return porDefecto;
  return ['1', 'true', 'yes', 'si', 'sí'].includes(String(valor).toLowerCase());
}

/**
 * Extrae la configuración desde DATABASE_URL, si está definida.
 *
 * @returns {object|null} Opciones de conexión o null.
 */
function configuracionDesdeUrl() {
  if (!process.env.DATABASE_URL) return null;

  try {
    const url = new URL(process.env.DATABASE_URL);

    if (!['mysql:', 'mysql2:', 'mariadb:'].includes(url.protocol)) {
      throw new Error(`Protocolo no soportado: ${url.protocol}`);
    }

    return {
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.replace(/^\//, ''))
    };
  } catch (error) {
    console.error('[DB] DATABASE_URL inválida:', error.message);
    return null;
  }
}

/**
 * Construye la configuración SSL según las variables de entorno.
 *
 * @returns {object|undefined} Configuración SSL para mysql2.
 */
function configuracionSsl() {
  if (!booleano(process.env.DB_SSL, false)) return undefined;

  const ssl = {
    rejectUnauthorized: booleano(process.env.DB_SSL_REJECT_UNAUTHORIZED, true)
  };

  // Algunos proveedores entregan el certificado como texto con \n escapados.
  if (process.env.DB_SSL_CA) {
    ssl.ca = process.env.DB_SSL_CA.replace(/\\n/g, '\n');
  }

  return ssl;
}

const desdeUrl = configuracionDesdeUrl();
const ssl = configuracionSsl();

/** Datos de conexión efectivos (sin credenciales) para logs y diagnóstico. */
const datosConexion = {
  host: desdeUrl?.host || process.env.DB_HOST || 'localhost',
  port: Number(desdeUrl?.port || process.env.DB_PORT || 3306),
  database: desdeUrl?.database || process.env.DB_NAME || 'db_hogar_style'
};

/**
 * Pool de conexiones reutilizable. Un pool mejora el rendimiento y permite
 * recuperarse automáticamente de caídas temporales de la base de datos.
 */
const pool = mysql.createPool({
  ...datosConexion,
  user: desdeUrl?.user || process.env.DB_USER || 'root',
  password: desdeUrl?.password ?? process.env.DB_PASSWORD ?? '',
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  waitForConnections: true,
  queueLimit: 0,
  connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT || 10000),
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  decimalNumbers: true,
  multipleStatements: false,
  ...(ssl ? { ssl } : {})
});

// Evita que un error tardío del pool se convierta en una excepción no capturada.
pool.on('error', (error) => {
  console.error('[DB] Error en el pool de conexiones:', error.message);
});

/**
 * Espera un tiempo sin bloquear el event loop.
 *
 * @param {number} ms Milisegundos.
 * @returns {Promise<void>}
 */
function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Prueba la conexión a la base de datos con reintentos.
 *
 * @param {{intentos?: number, esperaMs?: number, silencioso?: boolean}} [opciones]
 * @returns {Promise<boolean>} true si la conexión fue exitosa.
 */
async function probarConexion(opciones = {}) {
  const intentos = Math.max(1, Number(opciones.intentos ?? (esProduccion ? 10 : 3)));
  const esperaMs = Math.max(500, Number(opciones.esperaMs ?? 3000));
  let ultimoError = null;

  for (let intento = 1; intento <= intentos; intento += 1) {
    let conexion;
    try {
      conexion = await pool.getConnection();
      await conexion.ping();
      console.log(
        `[DB] Conexión exitosa a MySQL/MariaDB - ${datosConexion.host}:` +
          `${datosConexion.port}/${datosConexion.database}`
      );
      return true;
    } catch (error) {
      ultimoError = error;
      if (!opciones.silencioso) {
        console.warn(`[DB] Intento ${intento}/${intentos} fallido: ${error.code || error.message}`);
      }
      if (intento < intentos) await esperar(esperaMs);
    } finally {
      if (conexion) conexion.release();
    }
  }

  if (!opciones.silencioso) {
    console.error('[DB] No fue posible conectar con la base de datos.');
    console.error('[DB] Detalle:', ultimoError?.message || 'Error desconocido');
    console.error('[DB] La API continuará activa en modo degradado; revisa /health.');
  }

  return false;
}

/**
 * Consulta el estado actual de la base de datos para el health check.
 *
 * @returns {Promise<{ok: boolean, mensaje?: string, latencia_ms?: number}>}
 */
async function estadoBaseDatos() {
  const inicio = Date.now();
  try {
    const [filas] = await pool.query('SELECT 1 AS ok');
    return {
      ok: filas[0]?.ok === 1,
      latencia_ms: Date.now() - inicio
    };
  } catch (error) {
    return { ok: false, mensaje: error.code || error.message };
  }
}

module.exports = { pool, probarConexion, estadoBaseDatos };
