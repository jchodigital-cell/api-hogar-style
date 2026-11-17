/**
 * src/components/dashboard/MovementList.jsx
 *
 * Lista compacta de movimientos recientes para el dashboard.
 */

import { ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { formatDateTime, formatNumber } from '../../utils/formatters';

/**
 * @param {object} props Propiedades.
 * @param {Array<object>} props.movimientos Movimientos de inventario.
 */
export default function MovementList({ movimientos = [] }) {
  if (movimientos.length === 0) {
    return <p className="muted-text">Aún no se han registrado movimientos de inventario.</p>;
  }

  return (
    <ul className="movement-list">
      {movimientos.map((movimiento) => {
        const esEntrada = movimiento.tipo === 'entrada';
        return (
          <li className="movement-list__item" key={movimiento.id}>
            <span
              className={`movement-list__icon ${esEntrada ? 'is-entry' : 'is-exit'}`}
              aria-hidden="true"
            >
              {esEntrada ? <ArrowDownToLine size={16} /> : <ArrowUpFromLine size={16} />}
            </span>
            <div className="movement-list__info">
              <strong>{movimiento.producto_nombre}</strong>
              <span>
                {esEntrada ? 'Entrada' : 'Salida'} de {formatNumber(movimiento.cantidad)} unidades ·{' '}
                {movimiento.motivo || 'Sin motivo'}
              </span>
            </div>
            <time className="movement-list__date" dateTime={movimiento.fecha}>
              {formatDateTime(movimiento.fecha)}
            </time>
          </li>
        );
      })}
    </ul>
  );
}
