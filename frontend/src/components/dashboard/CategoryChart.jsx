/**
 * src/components/dashboard/CategoryChart.jsx
 *
 * Gráfico de barras horizontal construido con HTML y CSS (sin librerías
 * externas) que muestra las existencias agrupadas por categoría.
 */

import { Link } from 'react-router-dom';
import { ArrowRight, Tags } from 'lucide-react';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import EmptyState from '../ui/EmptyState';

/**
 * @param {object} props Propiedades.
 * @param {Array<object>} props.categorias Categorías calculadas desde el inventario.
 */
export default function CategoryChart({ categorias = [] }) {
  const maximo = Math.max(...categorias.map((categoria) => categoria.total_stock), 1);

  if (categorias.length === 0) {
    return (
      <EmptyState
        icon={Tags}
        title="Sin categorías registradas"
        description="Registra productos con categoría para visualizar la distribución del inventario."
      />
    );
  }

  return (
    <div className="category-chart">
      {categorias.map((categoria) => (
        <div className="category-chart__row" key={categoria.nombre}>
          <div className="category-chart__header">
            <span className="category-chart__name">{categoria.nombre}</span>
            <span className="category-chart__value">
              {formatNumber(categoria.total_stock)} uds. · {formatCurrency(categoria.valor)}
            </span>
          </div>
          <div className="category-chart__track">
            <span
              className={`category-chart__bar ${
                categoria.bajoStock > 0 ? 'is-warning' : ''
              }`.trim()}
              style={{ width: `${Math.max((categoria.total_stock / maximo) * 100, 6)}%` }}
            />
          </div>
          <span className="category-chart__meta">
            {categoria.total_productos} producto{categoria.total_productos === 1 ? '' : 's'}
            {categoria.bajoStock > 0 && (
              <span className="category-chart__alert"> · {categoria.bajoStock} bajo mínimo</span>
            )}
          </span>
        </div>
      ))}

      <Link to="/categorias" className="category-chart__link">
        Ver todas las categorías
        <ArrowRight size={15} />
      </Link>
    </div>
  );
}
