/**
 * src/utils/csv.js
 *
 * Utilidades para exportar información a CSV (compatible con Excel).
 * Se usa en productos, inventario y reportes.
 */

/**
 * Escapa un valor para cumplir con el formato CSV.
 *
 * @param {unknown} value Valor original.
 * @returns {string} Valor escapado.
 */
function escaparValor(value) {
  const texto = value === null || value === undefined ? '' : String(value);
  if (/[",\n;]/.test(texto)) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

/**
 * Exporta filas a un archivo CSV descargable.
 *
 * @param {string} filename Nombre del archivo (sin extensión).
 * @param {Array<{header: string, value: (row: object) => unknown}>} columns Definición de columnas.
 * @param {Array<object>} rows Datos a exportar.
 */
export function exportarCsv(filename, columns, rows) {
  const encabezados = columns.map((columna) => escaparValor(columna.header)).join(';');
  const cuerpo = rows
    .map((row) => columns.map((columna) => escaparValor(columna.value(row))).join(';'))
    .join('\n');

  // BOM para que Excel reconozca correctamente los acentos.
  const contenido = `\uFEFF${encabezados}\n${cuerpo}`;
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
