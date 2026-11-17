/**
 * src/components/ui/Pagination.jsx
 *
 * Paginación reutilizable con información del rango visible.
 */

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';

/**
 * @param {object} props Propiedades.
 * @param {number} props.page Página actual (1-based).
 * @param {number} props.totalPages Total de páginas.
 * @param {number} props.totalItems Total de registros.
 * @param {number} props.pageSize Tamaño de página.
 * @param {Function} props.onChange Cambia de página.
 */
export default function Pagination({ page, totalPages, totalItems, pageSize, onChange }) {
  if (totalItems === 0) return null;

  const inicio = (page - 1) * pageSize + 1;
  const fin = Math.min(page * pageSize, totalItems);

  return (
    <div className="pagination">
      <p className="pagination__info">
        Mostrando <strong>{formatNumber(inicio)}</strong>–<strong>{formatNumber(fin)}</strong> de{' '}
        <strong>{formatNumber(totalItems)}</strong> registros
      </p>
      <div className="pagination__controls">
        <button
          type="button"
          className="pagination__btn"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="pagination__page">
          Página {page} de {Math.max(totalPages, 1)}
        </span>
        <button
          type="button"
          className="pagination__btn"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Página siguiente"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
