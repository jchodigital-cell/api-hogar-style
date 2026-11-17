/**
 * src/components/inventory/MovementPage.jsx
 *
 * Estructura compartida por las páginas de entradas y salidas: formulario,
 * historial reciente del tipo de movimiento y consejos de operación.
 */

import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpFromLine,
  History,
  Info,
  TriangleAlert
} from 'lucide-react';
import { useApiData } from '../../hooks/useApiData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { obtenerInventarioActual, listarMovimientos } from '../../services/inventoryService';
import { formatNumber, getStockStatus } from '../../utils/formatters';
import PageHeader from '../ui/PageHeader';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import ErrorState from '../ui/ErrorState';
import { LoadingBlock } from '../ui/Spinner';
import MovementForm from './MovementForm';
import MovementList from '../dashboard/MovementList';

/**
 * @param {object} props Propiedades.
 * @param {'entrada'|'salida'} props.tipo Tipo de movimiento.
 */
export default function MovementPage({ tipo }) {
  const esEntrada = tipo === 'entrada';
  const [searchParams] = useSearchParams();
  const productoInicial = searchParams.get('producto') || '';

  const { data, loading, error, reload } = useApiData(
    async () => {
      const [inventario, movimientos] = await Promise.all([
        obtenerInventarioActual(),
        listarMovimientos({ tipo, limite: 8 })
      ]);
      return { inventario, movimientos };
    },
    [tipo]
  );

  useDocumentTitle(esEntrada ? 'Registrar entrada' : 'Registrar salida');

  const productos = data?.inventario?.datos || [];
  const movimientos = data?.movimientos?.datos || [];

  const productosBajoStock = useMemo(
    () =>
      productos.filter(
        (producto) => getStockStatus(producto.stock_actual, producto.stock_minimo) === 'bajo'
      ).length,
    [productos]
  );

  return (
    <div className="page">
      <PageHeader
        title={esEntrada ? 'Registrar entrada de inventario' : 'Registrar salida de inventario'}
        subtitle={
          esEntrada
            ? 'Suma existencias por compras, reposiciones o devoluciones.'
            : 'Descuenta existencias por ventas, despachos o ajustes.'
        }
        icon={esEntrada ? ArrowDownToLine : ArrowUpFromLine}
        actions={
          <Link to="/inventario" className="btn btn--outline btn--md">
            <ArrowLeft size={16} />
            <span>Volver al inventario</span>
          </Link>
        }
      />

      <div className="stat-grid stat-grid--compact">
        <article className="stat-card stat-card--primary">
          <div className="stat-card__top"><span className="stat-card__icon"><History size={20} /></span></div>
          <p className="stat-card__label">Productos disponibles</p>
          <p className="stat-card__value">{formatNumber(productos.length)}</p>
          <p className="stat-card__hint">Artículos activos en el catálogo</p>
        </article>
        <article className={`stat-card stat-card--${productosBajoStock > 0 ? 'danger' : 'success'}`}>
          <div className="stat-card__top"><span className="stat-card__icon"><TriangleAlert size={20} /></span></div>
          <p className="stat-card__label">Bajo stock mínimo</p>
          <p className="stat-card__value">{formatNumber(productosBajoStock)}</p>
          <p className="stat-card__hint">Productos que requieren reposición</p>
        </article>
        <article className="stat-card stat-card--info">
          <div className="stat-card__top"><span className="stat-card__icon"><ArrowUpFromLine size={20} /></span></div>
          <p className="stat-card__label">{esEntrada ? 'Entradas recientes' : 'Salidas recientes'}</p>
          <p className="stat-card__value">{formatNumber(movimientos.length)}</p>
          <p className="stat-card__hint">Últimos movimientos registrados</p>
        </article>
      </div>

      <div className="movement-layout">
        <Card
          title={esEntrada ? 'Datos de la entrada' : 'Datos de la salida'}
          subtitle="Los campos marcados con * son obligatorios."
          className="movement-layout__main"
        >
          {loading ? (
            <LoadingBlock label="Cargando productos..." />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <MovementForm
              tipo={tipo}
              productos={productos}
              productoInicial={productoInicial}
              onSuccess={reload}
            />
          )}
        </Card>

        <div className="movement-layout__side">
          <Card
            title={esEntrada ? 'Últimas entradas' : 'Últimas salidas'}
            subtitle="Historial reciente del inventario"
            actions={<Badge tone="neutral">{movimientos.length}</Badge>}
          >
            <MovementList movimientos={movimientos} />
          </Card>

          <Card title="Recomendaciones" subtitle="Buenas prácticas de inventario">
            <ul className="tips-list">
              <li>
                <Info size={16} aria-hidden="true" />
                Verifica físicamente la cantidad antes de confirmar el movimiento.
              </li>
              <li>
                <Info size={16} aria-hidden="true" />
                Usa motivos claros para facilitar las auditorías y los reportes.
              </li>
              {esEntrada ? (
                <li>
                  <Info size={16} aria-hidden="true" />
                  Al superar el stock mínimo, las alertas activas se resuelven automáticamente.
                </li>
              ) : (
                <li>
                  <Info size={16} aria-hidden="true" />
                  Si el stock cae al mínimo, el sistema genera una alerta automática.
                </li>
              )}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
