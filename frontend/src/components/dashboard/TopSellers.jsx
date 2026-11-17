/**
 * src/components/dashboard/TopSellers.jsx
 *
 * Ranking de productos más vendidos con barra comparativa.
 */

import { TrendingUp } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';
import EmptyState from '../ui/EmptyState';

/**
 * @param {object} props Propiedades.
 * @param {Array<object>} props.productos Productos vendidos.
 */
export default function TopSellers({ productos = [] }) {
  if (productos.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="Sin ventas en el periodo"
        description="Cuando registres salidas de inventario aparecerá aquí el ranking de productos."
      />
    );
  }

  const maximo = Math.max(...productos.map((producto) => Number(producto.total_vendido)), 1);

  return (
    <ol className="top-sellers">
      {productos.map((producto, index) => (
        <li className="top-sellers__item" key={producto.id}>
          <span className={`top-sellers__rank ${index < 3 ? 'is-top' : ''}`.trim()}>
            {index + 1}
          </span>
          <div className="top-sellers__info">
            <strong>{producto.nombre}</strong>
            <span>
              {formatNumber(producto.total_vendido)} unidades · {producto.num_transacciones}{' '}
              transacciones
            </span>
            <div className="top-sellers__bar">
              <span
                style={{
                  width: `${Math.max(
                    (Number(producto.total_vendido) / maximo) * 100,
                    6
                  )}%`
                }}
              />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
