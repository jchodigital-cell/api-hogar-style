/**
 * src/utils/validators.js
 *
 * Validaciones de formularios reutilizables. Se aplican en el cliente para
 * dar retroalimentación inmediata; el backend conserva sus propias reglas.
 */

/**
 * Valida que un valor no esté vacío.
 *
 * @param {unknown} value Valor a evaluar.
 * @returns {boolean} true si contiene información.
 */
export function esRequerido(value) {
  return value !== undefined && value !== null && String(value).trim() !== '';
}

/**
 * Valida el formato básico de un correo.
 *
 * @param {string} email Correo a validar.
 * @returns {boolean} true si es válido.
 */
export function esEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

/**
 * Valida que un valor sea un número mayor que cero.
 *
 * @param {unknown} value Valor a evaluar.
 * @returns {boolean} true si es numérico y positivo.
 */
export function esNumeroPositivo(value) {
  const numero = Number(value);
  return !Number.isNaN(numero) && numero > 0;
}

/**
 * Valida que un valor sea un entero mayor o igual a cero.
 *
 * @param {unknown} value Valor a evaluar.
 * @returns {boolean} true si es entero no negativo.
 */
export function esEnteroNoNegativo(value) {
  const numero = Number(value);
  return Number.isInteger(numero) && numero >= 0;
}

/**
 * Valida la longitud mínima de un texto.
 *
 * @param {string} value Texto.
 * @param {number} min Longitud mínima.
 * @returns {boolean} true si cumple.
 */
export function longitudMinima(value, min) {
  return String(value || '').trim().length >= min;
}

/**
 * Valida el formulario de productos.
 *
 * @param {object} values Datos del formulario.
 * @returns {object} Errores indexados por campo (vacío si todo es válido).
 */
export function validarProducto(values) {
  const errors = {};

  if (!esRequerido(values.nombre)) {
    errors.nombre = 'El nombre del producto es obligatorio.';
  } else if (String(values.nombre).trim().length < 3) {
    errors.nombre = 'El nombre debe tener al menos 3 caracteres.';
  }

  if (!esRequerido(values.codigo)) {
    errors.codigo = 'El código (SKU) es obligatorio.';
  } else if (!/^[A-Za-z0-9-_]{3,50}$/.test(String(values.codigo).trim())) {
    errors.codigo = 'Usa entre 3 y 50 caracteres: letras, números, guion o guion bajo.';
  }

  if (!esRequerido(values.categoria)) {
    errors.categoria = 'Selecciona o escribe una categoría.';
  }

  if (!esNumeroPositivo(values.precio_unitario)) {
    errors.precio_unitario = 'El precio debe ser mayor que cero.';
  }

  if (!esEnteroNoNegativo(values.stock_actual)) {
    errors.stock_actual = 'El stock debe ser un número entero mayor o igual a cero.';
  }

  if (!esEnteroNoNegativo(values.stock_minimo)) {
    errors.stock_minimo = 'El stock mínimo debe ser un número entero mayor o igual a cero.';
  }

  return errors;
}

/**
 * Valida el formulario de movimientos de inventario (entrada/salida).
 *
 * @param {object} values Datos del movimiento.
 * @param {object} producto Producto seleccionado (para validar stock en salidas).
 * @param {'entrada'|'salida'} tipo Tipo de movimiento.
 * @returns {object} Errores indexados por campo.
 */
export function validarMovimiento(values, producto, tipo) {
  const errors = {};

  if (!esRequerido(values.producto_id)) {
    errors.producto_id = 'Selecciona un producto.';
  }

  if (!esNumeroPositivo(values.cantidad)) {
    errors.cantidad = 'La cantidad debe ser mayor que cero.';
  } else if (!Number.isInteger(Number(values.cantidad))) {
    errors.cantidad = 'La cantidad debe ser un número entero.';
  } else if (
    tipo === 'salida' &&
    producto &&
    Number(values.cantidad) > Number(producto.stock_actual)
  ) {
    errors.cantidad = `Stock insuficiente. Disponible: ${producto.stock_actual}.`;
  }

  if (!esRequerido(values.motivo)) {
    errors.motivo = 'Escribe o selecciona un motivo.';
  } else if (String(values.motivo).trim().length < 3) {
    errors.motivo = 'El motivo debe tener al menos 3 caracteres.';
  }

  return errors;
}

/**
 * Valida el formulario de usuarios.
 *
 * @param {object} values Datos del usuario.
 * @param {object} [options] Opciones de validación.
 * @param {boolean} [options.esEdicion=false] Si es edición, la contraseña es opcional.
 * @returns {object} Errores indexados por campo.
 */
export function validarUsuario(values, { esEdicion = false } = {}) {
  const errors = {};

  if (!esRequerido(values.nombre)) {
    errors.nombre = 'El nombre es obligatorio.';
  }

  if (!esEmail(values.email)) {
    errors.email = 'Escribe un correo electrónico válido.';
  }

  if (!esEdicion && !esRequerido(values.usuario)) {
    errors.usuario = 'El nombre de usuario es obligatorio.';
  } else if (!esEdicion && !/^[A-Za-z0-9._-]{3,50}$/.test(String(values.usuario).trim())) {
    errors.usuario = 'Usa entre 3 y 50 caracteres: letras, números, punto, guion o guion bajo.';
  }

  if (!esEdicion && !longitudMinima(values.password, 6)) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  } else if (esEdicion && values.password && String(values.password).length < 6) {
    errors.password = 'La nueva contraseña debe tener al menos 6 caracteres.';
  }

  if (!esRequerido(values.rol)) {
    errors.rol = 'Selecciona un rol.';
  }

  return errors;
}
