/**
 * tests/api.test.js
 *
 * Pruebas de integración contra una API en ejecución. Por defecto apuntan a
 * http://localhost:3000 y se omiten automáticamente si el servicio no está
 * disponible (por ejemplo, en CI sin base de datos).
 *
 * Variables de entorno opcionales:
 *   API_BASE_URL          URL base de la API (default http://localhost:3000)
 *   TEST_ADMIN_USER       Usuario administrador (default admin)
 *   TEST_ADMIN_PASSWORD   Contraseña del administrador (default admin123)
 *   TEST_VENDOR_USER      Usuario vendedor (default vendedor1)
 *   TEST_VENDOR_PASSWORD  Contraseña del vendedor (default vendedor123)
 */

const { test, before } = require('node:test');
const assert = require('node:assert/strict');

const BASE_URL = (process.env.API_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const ADMIN_USER = process.env.TEST_ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD || 'admin123';
const VENDOR_USER = process.env.TEST_VENDOR_USER || 'vendedor1';
const VENDOR_PASSWORD = process.env.TEST_VENDOR_PASSWORD || 'vendedor123';

/**
 * Las pruebas de integración escriben datos temporales. Para evitar ejecutarlas
 * por accidente contra producción, solo se habilitan en localhost o cuando se
 * confirma explícitamente con RUN_INTEGRATION_TESTS=true.
 */
const esLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(BASE_URL);
const permitirRemoto = String(process.env.RUN_INTEGRATION_TESTS || '').toLowerCase() === 'true';

let apiDisponible = false;
let tokenAdmin = null;
let tokenVendedor = null;

/** Ejecuta una petición y devuelve estado, cuerpo y encabezados. */
async function pedir(ruta, opciones = {}) {
  const respuesta = await fetch(`${BASE_URL}${ruta}`, opciones);
  const texto = await respuesta.text();
  let cuerpo = null;
  try {
    cuerpo = texto ? JSON.parse(texto) : null;
  } catch {
    cuerpo = texto;
  }
  return { estado: respuesta.status, cuerpo, encabezados: respuesta.headers };
}

/** Construye encabezados con token Bearer. */
function conToken(token, extra = {}) {
  return { Authorization: `Bearer ${token}`, ...extra };
}

/** Envía JSON en el cuerpo. */
function json(metodo, cuerpo, extra = {}) {
  return {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...extra },
    body: JSON.stringify(cuerpo)
  };
}

before(async () => {
  if (!esLocal && !permitirRemoto) {
    apiDisponible = false;
    return;
  }

  try {
    const respuesta = await pedir('/health');
    apiDisponible = respuesta.estado === 200 && respuesta.cuerpo?.datos?.base_datos === 'ok';
  } catch {
    apiDisponible = false;
  }

  if (!apiDisponible) return;

  try {
    const login = await pedir('/api/auth/login', json('POST', {
      usuario: ADMIN_USER,
      password: ADMIN_PASSWORD
    }));
    if (login.estado === 200) tokenAdmin = login.cuerpo?.datos?.token || null;
  } catch {
    tokenAdmin = null;
  }

  try {
    const login = await pedir('/api/auth/login', json('POST', {
      usuario: VENDOR_USER,
      password: VENDOR_PASSWORD
    }));
    if (login.estado === 200) tokenVendedor = login.cuerpo?.datos?.token || null;
  } catch {
    tokenVendedor = null;
  }
});

test('GET /health responde 200 con API y base de datos operativas', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  const { estado, cuerpo } = await pedir('/health');
  assert.equal(estado, 200);
  assert.equal(cuerpo.error, false);
  assert.equal(cuerpo.datos.api, 'ok');
  assert.equal(cuerpo.datos.base_datos, 'ok');
});

test('GET / publica la información del servicio y su documentación', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  const { estado, cuerpo } = await pedir('/');
  assert.equal(estado, 200);
  assert.equal(cuerpo.servicio, 'API Hogar Style');
  assert.ok(cuerpo.documentacion.swagger_ui);
});

test('GET /api/openapi.json expone la especificación OpenAPI', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  const { estado, cuerpo } = await pedir('/api/openapi.json');
  assert.equal(estado, 200);
  assert.match(String(cuerpo.openapi), /^3\./);
  assert.ok(cuerpo.paths['/api/auth/login']);
});

test('las rutas protegidas rechazan peticiones sin token', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  const { estado, cuerpo } = await pedir('/api/productos');
  assert.equal(estado, 401);
  assert.equal(cuerpo.error, true);
});

test('POST /api/auth/login valida credenciales incorrectas', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  const { estado } = await pedir('/api/auth/login', json('POST', {
    usuario: ADMIN_USER,
    password: 'contraseña-incorrecta'
  }));
  assert.equal(estado, 401);
});

test('POST /api/auth/login entrega un token y /api/auth/me lo valida', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  if (!tokenAdmin) return t.skip('Credenciales de administrador no disponibles');

  const { estado, cuerpo } = await pedir('/api/auth/me', { headers: conToken(tokenAdmin) });
  assert.equal(estado, 200);
  assert.equal(cuerpo.datos.rol, 'administrador');
});

test('un usuario vendedor recibe 403 al administrar usuarios', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  if (!tokenVendedor) return t.skip('Credenciales de vendedor no disponibles');

  const { estado } = await pedir('/api/usuarios', { headers: conToken(tokenVendedor) });
  assert.equal(estado, 403);
});

test('flujo CRUD de producto con SKU único', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  if (!tokenAdmin) return t.skip('Credenciales de administrador no disponibles');

  const sufijo = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const codigo = `TEST-${sufijo}`;
  let productoId = null;

  try {
    const creacion = await pedir(
      '/api/productos',
      json('POST', {
        codigo,
        nombre: `Producto de prueba ${sufijo}`,
        descripcion: 'Registro temporal creado por las pruebas automatizadas.',
        categoria: 'Pruebas',
        precio_unitario: 10.5,
        stock_actual: 3,
        stock_minimo: 5
      }, conToken(tokenAdmin))
    );

    assert.equal(creacion.estado, 201, JSON.stringify(creacion.cuerpo));
    productoId = creacion.cuerpo.datos.id;
    assert.ok(productoId);

    const consulta = await pedir(`/api/productos/${productoId}`, {
      headers: conToken(tokenAdmin)
    });
    assert.equal(consulta.estado, 200);
    assert.equal(consulta.cuerpo.datos.codigo, codigo);

    const actualizacion = await pedir(
      `/api/productos/${productoId}`,
      json('PUT', { precio_unitario: 12.75 }, conToken(tokenAdmin))
    );
    assert.equal(actualizacion.estado, 200);

    const duplicado = await pedir(
      '/api/productos',
      json('POST', {
        codigo,
        nombre: 'Producto duplicado',
        precio_unitario: 5
      }, conToken(tokenAdmin))
    );
    assert.equal(duplicado.estado, 409);
  } finally {
    if (productoId) {
      const eliminacion = await pedir(`/api/productos/${productoId}`, {
        method: 'DELETE',
        headers: conToken(tokenAdmin)
      });
      assert.equal(eliminacion.estado, 200);
    }
  }
});

test('las validaciones rechazan umbrales negativos y cantidades en cero', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  if (!tokenAdmin) return t.skip('Credenciales de administrador no disponibles');

  const alerta = await pedir(
    '/api/alertas/configurar',
    json('POST', { producto_id: 1, stock_minimo: -5 }, conToken(tokenAdmin))
  );
  assert.equal(alerta.estado, 400);

  const movimiento = await pedir(
    '/api/inventario/entrada',
    json('POST', { producto_id: 1, cantidad: 0 }, conToken(tokenAdmin))
  );
  assert.equal(movimiento.estado, 400);
});

test('el reporte de más vendidos tolera un parámetro inválido', async (t) => {
  if (!apiDisponible) return t.skip('API no disponible');
  if (!tokenAdmin) return t.skip('Credenciales de administrador no disponibles');

  const { estado } = await pedir('/api/reportes/mas-vendidos?dias=abc', {
    headers: conToken(tokenAdmin)
  });
  assert.equal(estado, 200);
});
