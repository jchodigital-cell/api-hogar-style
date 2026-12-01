/**
 * tests/alertas.test.js
 *
 * Pruebas unitarias de la sincronización de alertas de stock mínimo usando una
 * conexión simulada. Verifican las reglas de negocio sin depender de MySQL.
 */

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  crearAlertaSiCorresponde,
  resolverAlertasSiCorresponde,
  sincronizarAlertaProducto
} = require('../utils/alerts');

/**
 * Crea una conexión falsa que imita las respuestas de mysql2.
 *
 * @param {object} [opciones] Comportamiento simulado.
 * @param {Array<object>} [opciones.alertasActivas] Filas de alertas existentes.
 * @param {object|null} [opciones.producto] Producto devuelto por el SELECT.
 * @param {number} [opciones.affectedRows] Filas afectadas por el UPDATE.
 * @returns {object} Conexión falsa con registro de consultas.
 */
function conexionFalsa({ alertasActivas = [], producto = null, affectedRows = 0 } = {}) {
  const consultas = [];

  return {
    consultas,
    async query(sql, params) {
      consultas.push({ sql, params });

      if (/SELECT id FROM alertas_inventario/i.test(sql)) {
        return [alertasActivas];
      }
      if (/SELECT id, nombre, stock_actual, stock_minimo FROM productos/i.test(sql)) {
        return [producto ? [producto] : []];
      }
      if (/UPDATE alertas_inventario/i.test(sql)) {
        return [{ affectedRows }];
      }
      if (/INSERT INTO alertas_inventario/i.test(sql)) {
        return [{ insertId: 1 }];
      }

      return [[], {}];
    }
  };
}

test('no crea alerta cuando el stock supera el mínimo', async () => {
  const conexion = conexionFalsa();
  const creada = await crearAlertaSiCorresponde(conexion, {
    id: 1,
    nombre: 'Producto',
    stock_actual: 10,
    stock_minimo: 5
  });

  assert.equal(creada, false);
  assert.equal(conexion.consultas.length, 0);
});

test('crea alerta cuando el stock es igual al mínimo y no hay alerta activa', async () => {
  const conexion = conexionFalsa();
  const creada = await crearAlertaSiCorresponde(conexion, {
    id: 2,
    nombre: 'Producto bajo',
    stock_actual: 5,
    stock_minimo: 5
  });

  assert.equal(creada, true);
  const insercion = conexion.consultas.find((c) => /INSERT INTO alertas_inventario/i.test(c.sql));
  assert.ok(insercion, 'Debe ejecutarse el INSERT de la alerta');
  assert.equal(insercion.params[0], 2);
  assert.match(insercion.params[1], /Producto bajo/);
});

test('no duplica alertas activas existentes', async () => {
  const conexion = conexionFalsa({ alertasActivas: [{ id: 99 }] });
  const creada = await crearAlertaSiCorresponde(conexion, {
    id: 3,
    nombre: 'Producto',
    stock_actual: 1,
    stock_minimo: 5
  });

  assert.equal(creada, false);
  assert.equal(
    conexion.consultas.some((c) => /INSERT INTO alertas_inventario/i.test(c.sql)),
    false
  );
});

test('resuelve alertas cuando el stock se normaliza', async () => {
  const conexion = conexionFalsa({ affectedRows: 2 });
  const resueltas = await resolverAlertasSiCorresponde(conexion, {
    id: 4,
    stock_actual: 20,
    stock_minimo: 5
  });

  assert.equal(resueltas, 2);
  const actualizacion = conexion.consultas.find((c) => /UPDATE alertas_inventario/i.test(c.sql));
  assert.ok(actualizacion);
  assert.equal(actualizacion.params[0], 4);
});

test('no resuelve alertas mientras el stock siga bajo', async () => {
  const conexion = conexionFalsa();
  const resueltas = await resolverAlertasSiCorresponde(conexion, {
    id: 5,
    stock_actual: 5,
    stock_minimo: 5
  });

  assert.equal(resueltas, 0);
  assert.equal(conexion.consultas.length, 0);
});

test('sincronizarAlertaProducto devuelve cero cuando el producto no existe', async () => {
  const conexion = conexionFalsa({ producto: null });
  const resultado = await sincronizarAlertaProducto(conexion, 404);

  assert.deepEqual(resultado, { alerta_creada: false, alertas_resueltas: 0 });
});

test('sincronizarAlertaProducto crea la alerta de un producto bajo', async () => {
  const conexion = conexionFalsa({
    producto: { id: 6, nombre: 'Detergente', stock_actual: 2, stock_minimo: 8 }
  });

  const resultado = await sincronizarAlertaProducto(conexion, 6);

  assert.equal(resultado.alerta_creada, true);
  assert.equal(resultado.alertas_resueltas, 0);
});

test('sincronizarAlertaProducto resuelve alertas de un producto normalizado', async () => {
  const conexion = conexionFalsa({
    producto: { id: 7, nombre: 'Detergente', stock_actual: 30, stock_minimo: 8 },
    affectedRows: 1
  });

  const resultado = await sincronizarAlertaProducto(conexion, 7);

  assert.equal(resultado.alerta_creada, false);
  assert.equal(resultado.alertas_resueltas, 1);
});
