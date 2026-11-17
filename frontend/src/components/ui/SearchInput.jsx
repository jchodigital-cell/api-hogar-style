/**
 * src/components/ui/SearchInput.jsx
 *
 * Buscador con icono y botón para limpiar.
 */

import { Search, X } from 'lucide-react';

/**
 * @param {object} props Propiedades.
 * @param {string} props.value Valor actual.
 * @param {Function} props.onChange Maneja el cambio.
 * @param {string} [props.placeholder] Texto de ayuda.
 * @param {string} [props.ariaLabel] Etiqueta accesible.
 */
export default function SearchInput({
  value,
  onChange,
  placeholder = 'Buscar...',
  ariaLabel = 'Buscar',
  className = ''
}) {
  return (
    <div className={`search-input ${className}`.trim()}>
      <Search size={17} className="search-input__icon" aria-hidden="true" />
      <input
        type="search"
        className="search-input__field"
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button
          type="button"
          className="search-input__clear"
          onClick={() => onChange('')}
          aria-label="Limpiar búsqueda"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
