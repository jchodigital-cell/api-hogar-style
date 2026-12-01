/**
 * tests/validacion.test.js
 *
 * Pruebas unitarias de los esquemas Joi del backend. No requieren base de
 * datos ni servidor en ejecución, por lo que pueden correr en cualquier
 * entorno de integración continua.
 */

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { esquemas } = require('../middleware/validate');

/**
 * Valida un payload con un esquema y las mismas opciones usadas por el
 * middleware real.
 *
 * @param {string} nombre Nombre del esquema.
 * @param {object} payload Datos de entrada.
 * @returns {{error: object|null, value: object}} Resultado de Joi.
 */
function validar(nombre, payload) {
  return esquemas[nombre].validate(payload, {
    abortEarly: false,
    stripUnknown: true,
    convert: true
  });
}

test('productoCrear convierte cadenas numéricas a números', () => {
  const { error, value } = validar('productoCrear', {
    nombre: 'Jabón líquido',
    precio_unitario: '3.20',
    stock_actual: '20',
    stock_minimo: '5'
  });

  assert.equal(error, undefined);
  assert.equal(value.precio_unitario, 3.2);
  assert.equal(value.stock_actual, 20);
  assert.equal(value.stock_minimo, 5);
});

test('productoCrear aplica valores por defecto de stock', () => {
  const { error, value } = validar('productoCrear', {
    nombre: 'Escoba',
    precio_unitario: 12
  });

  assert.equal(error, undefined);
  assert.equal(value.stock_actual, 0);
  assert.equal(value.stock_minimo, 5);
});

test('productoCrear rechaza precios negativos y nombres cortos', () => {
  const { error } = validar('productoCrear', {
    nombre: 'A',
    precio_unitario: -1
  });

  assert.ok(error);
  const campos = error.details.map((detalle) => detalle.path.join('.'));
  assert.ok(campos.includes('nombre'));
  assert.ok(campos.includes('precio_unitario'));
});

test('productoActualizar exige al menos un campo', () => {
  const { error } = validar('productoActualizar', {});
  assert.ok(error, 'Un payload vacío debe rechazarse');
});

test('productoActualizar acepta un único campo válido', () => {
  const { error, value } = validar('productoActualizar', { precio_unitario: 4.5 });
  assert.equal(error, undefined);
  assert.equal(value.precio_unitario, 4.5);
});

test('movimiento rechaza cantidades cero, negativas o decimales', () => {
  for (const cantidad of [0, -3, 1.5]) {
    const { error } = validar('movimiento', { producto_id: 1, cantidad });
    assert.ok(error, `La cantidad ${cantidad} debe rechazarse`);
  }
});

test('movimiento acepta cantidad positiva y descarta campos desconocidos', () => {
  const { error, value } = validar('movimiento', {
    producto_id: 1,
    cantidad: '7',
    campo_malicioso: 'x'
  });

  assert.equal(error, undefined);
  assert.equal(value.cantidad, 7);
  assert.equal(value.campo_malicioso, undefined);
});

test('registro rechaza contraseñas cortas y correos inválidos', () => {
  const { error } = validar('registro', {
    nombre: 'Usuario Prueba',
    email: 'correo-invalido',
    usuario: 'usuario1',
    password: '123'
  });

  assert.ok(error);
  const campos = error.details.map((detalle) => detalle.path.join('.'));
  assert.ok(campos.includes('email'));
  assert.ok(campos.includes('password'));
});

test('registro acepta un rol válido pero el controlador lo fuerza a vendedor', () => {
  const { error, value } = validar('registro', {
    nombre: 'Usuario Prueba',
    email: 'usuario@example.com',
    usuario: 'usuario1',
    password: 'secreto123',
    rol: 'administrador'
  });

  assert.equal(error, undefined);
  assert.equal(value.rol, 'administrador');
});

test('usuarioCrear asigna el rol vendedor por defecto', () => {
  const { error, value } = validar('usuarioCrear', {
    nombre: 'Nuevo Usuario',
    email: 'nuevo@example.com',
    usuario: 'nuevo1',
    password: 'secreto123'
  });

  assert.equal(error, undefined);
  assert.equal(value.rol, 'vendedor');
});

test('usuarioActualizar permite contraseña vacía pero exige algún cambio', () => {
  const vacio = validar('usuarioActualizar', {});
  assert.ok(vacio.error);

  const valido = validar('usuarioActualizar', { password: '' });
  assert.equal(valido.error, undefined);
  assert.equal(valido.value.password, '');
});

test('configurarAlerta exige umbral entero no negativo', () => {
  const negativo = validar('configurarAlerta', { producto_id: 1, stock_minimo: -1 });
  assert.ok(negativo.error);

  const valido = validar('configurarAlerta', { producto_id: 1, stock_minimo: 0 });
  assert.equal(valido.error, undefined);
});

test('categoriaRenombrar recorta espacios y rechaza nombres vacíos', () => {
  const valido = validar('categoriaRenombrar', { nuevo_nombre: '  Limpieza  ' });
  assert.equal(valido.error, undefined);
  assert.equal(valido.value.nuevo_nombre, 'Limpieza');

  const vacio = validar('categoriaRenombrar', { nuevo_nombre: '   ' });
  assert.ok(vacio.error);
});

test('login exige usuario y contraseña', () => {
  const { error } = validar('login', {});
  assert.ok(error);
  const campos = error.details.map((detalle) => detalle.path.join('.'));
  assert.ok(campos.includes('usuario'));
  assert.ok(campos.includes('password'));
});
