/**
 * src/pages/ReportsPage.jsx
 *
 * Generación de reportes de inventario y de productos más vendidos.
 * Incluye filtros, exportación a CSV e impresión con estilos dedicados.
 */

import { useMemo, useState } from 'react';
import {
  CalendarRange,
  Download,
  FileBarChart,
  Package,
  Printer,
  RefreshCw,
  Ticket,
  TrendingUp,
  Trophy,
  TriangleAlert,
  Wallet
} from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { obtenerReporteInventario, obtenerReporteMasVendidos } from '../services/reportService';
import {
  formatCurrency,
  formatDateTime,
  formatLongDate,
  formatNumber
} from '../utils/formatters';
import { exportarCsv } from '../utils/csv';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Tabs from '../components/ui/Tabs';
import Select from '../components/ui/Select';
import SearchInput from '../components/ui/SearchInput';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Skeleton from '../components/ui/Skeleton';
import ProgressBar from '../components/ui/ProgressBar';
import { APP_NAME, SENA_EVIDENCE } from '../config/constants';

const PERIODOS = [
  { value: 7, label: '7 días' },
  { value: 30, label: '30 días' },
  { value: 90, label: '90 días' },
  { value: 365, label: '1 año' }
];

export default function ReportsPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState('inventario');
  const [dias, setDias] = useState(30);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas');
  const [estadoFiltro, setEstadoFiltro] = useState('todos');

  const inventario = useApiData(obtenerReporteInventario, []);
  const masVendidos = useApiData(() => obtenerReporteMasVendidos(dias), [dias]);

  useDocumentTitle('Reportes');

  const productos = inventario.data?.datos || [];
  const categorias = useMemo(
    () => [...new Set(productos.map((producto) => producto.categoria || 'Sin categoría'))].sort(),
    [productos]
  );

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return productos.filter((producto) => {
      const coincideBusqueda =
        !termino ||
        producto.nombre?.toLowerCase().includes(termino) ||
        producto.codigo?.toLowerCase().includes(termino);
      const coincideCategoria =
        categoriaFiltro === 'todas' || (producto.categoria || 'Sin categoría') === categoriaFiltro;
      const coincideEstado =
        estadoFiltro === 'todos' || producto.estado === (estadoFiltro === 'bajo' ? 'BAJO STOCK' : 'OK');

      return coincideBusqueda && coincideCategoria && coincideEstado;
    });
  }, [productos, busqueda, categoriaFiltro, estadoFiltro]);

  const ventas = masVendidos.data?.datos || [];
  const maxVendido = Math.max(...ventas.map((venta) => Number(venta.total_vendido)), 1);
  const totalVendido = ventas.reduce((total, venta) => total + Number(venta.total_vendido), 0);
  const totalTransacciones = ventas.reduce(
    (total, venta) => total + Number(venta.num_transacciones),
    0
  );

  /** Exporta el reporte de inventario filtrado. */
  const exportarInventario = () => {
    exportarCsv('reporte-inventario', [
      { header: 'Código', value: (p) => p.codigo },
      { header: 'Producto', value: (p) => p.nombre },
      { header: 'Categoría', value: (p) => p.categoria || 'Sin categoría' },
      { header: 'Stock actual', value: (p) => p.stock_actual },
      { header: 'Stock mínimo', value: (p) => p.stock_minimo },
      { header: 'Precio unitario', value: (p) => Number(p.precio_unitario).toFixed(2) },
      { header: 'Valor total', value: (p) => Number(p.valor_total_inventario).toFixed(2) },
      { header: 'Estado', value: (p) => p.estado }
    ], productosFiltrados);
    toast.info('Reporte de inventario exportado a CSV.');
  };

  /** Exporta el reporte de productos más vendidos. */
  const exportarVentas = () => {
    exportarCsv(`reporte-mas-vendidos-${dias}dias`, [
      { header: 'Producto', value: (v) => v.nombre },
      { header: 'Código', value: (v) => v.codigo },
      { header: 'Categoría', value: (v) => v.categoria || 'Sin categoría' },
      { header: 'Unidades vendidas', value: (v) => v.total_vendido },
      { header: 'Transacciones', value: (v) => v.num_transacciones }
    ], ventas);
    toast.info('Reporte de ventas exportado a CSV.');
  };

  const subtituloReporte =
    tab === 'inventario'
      ? 'Reporte general de existencias y valorización'
      : `Productos más vendidos en los últimos ${dias} días`;

  return (
    <div className="page">
      <PageHeader
        title="Reportes de inventario"
        subtitle="Analiza la valorización, el estado del stock y el comportamiento de las ventas."
        icon={FileBarChart}
        actions={
          <>
            <Button
              variant="outline"
              icon={Download}
              onClick={tab === 'inventario' ? exportarInventario : exportarVentas}
              disabled={
                tab === 'inventario' ? productosFiltrados.length === 0 : ventas.length === 0
              }
            >
              Exportar CSV
            </Button>
            <Button variant="outline" icon={Printer} onClick={() => window.print()}>
              Imprimir
            </Button>
            <Button
              variant="outline"
              icon={RefreshCw}
              onClick={tab === 'inventario' ? inventario.reload : masVendidos.reload}
            >
              Actualizar
            </Button>
          </>
        }
      />

      <Card noPadding>
        <div className="card-tabs">
          <Tabs
            tabs={[
              { id: 'inventario', label: 'Reporte de inventario', icon: Package },
              { id: 'ventas', label: 'Más vendidos', icon: TrendingUp }
            ]}
            active={tab}
            onChange={setTab}
          />
        </div>

        {tab === 'inventario' ? (
          inventario.loading ? (
            <div className="table-skeleton"><Skeleton lines={7} height="22px" /></div>
          ) : inventario.error ? (
            <div className="card-pad">
              <ErrorState message={inventario.error} onRetry={inventario.reload} />
            </div>
          ) : (
            <>
              <div className="report-toolbar">
                <SearchInput
                  value={busqueda}
                  onChange={setBusqueda}
                  placeholder="Buscar producto o código..."
                  ariaLabel="Buscar en el reporte"
                />
                <div className="toolbar__filters">
                  <Select
                    aria-label="Filtrar por categoría"
                    value={categoriaFiltro}
                    onChange={(event) => setCategoriaFiltro(event.target.value)}
                  >
                    <option value="todas">Todas las categorías</option>
                    {categorias.map((categoria) => (
                      <option key={categoria} value={categoria}>{categoria}</option>
                    ))}
                  </Select>
                  <Select
                    aria-label="Filtrar por estado"
                    value={estadoFiltro}
                    onChange={(event) => setEstadoFiltro(event.target.value)}
                  >
                    <option value="todos">Todos los estados</option>
                    <option value="bajo">Bajo stock</option>
                    <option value="ok">Stock normal</option>
                  </Select>
                </div>
              </div>

              <div className="report-print-header">
                <div>
                  <h2>{APP_NAME} · {subtituloReporte}</h2>
                  <p>
                    Generado el {formatDateTime(inventario.data?.fecha_generacion)} por{' '}
                    {user?.nombre} · Evidencia {SENA_EVIDENCE}
                  </p>
                </div>
                <span className="report-print-header__brand">HS</span>
              </div>

              <div className="stat-grid stat-grid--compact report-summary">
                <article className="stat-card stat-card--primary">
                  <div className="stat-card__top"><span className="stat-card__icon"><Package size={20} /></span></div>
                  <p className="stat-card__label">Total productos</p>
                  <p className="stat-card__value">{formatNumber(inventario.data?.resumen?.total_productos || 0)}</p>
                  <p className="stat-card__hint">Productos activos incluidos</p>
                </article>
                <article className="stat-card stat-card--success">
                  <div className="stat-card__top"><span className="stat-card__icon"><Wallet size={20} /></span></div>
                  <p className="stat-card__label">Valor total inventario</p>
                  <p className="stat-card__value">{formatCurrency(inventario.data?.resumen?.valor_total_inventario || 0)}</p>
                  <p className="stat-card__hint">Existencias por precio unitario</p>
                </article>
                <article className="stat-card stat-card--danger">
                  <div className="stat-card__top"><span className="stat-card__icon"><TriangleAlert size={20} /></span></div>
                  <p className="stat-card__label">Bajo stock</p>
                  <p className="stat-card__value">{formatNumber(inventario.data?.resumen?.bajo_stock || 0)}</p>
                  <p className="stat-card__hint">Productos que requieren reposición</p>
                </article>
                <article className="stat-card stat-card--info">
                  <div className="stat-card__top"><span className="stat-card__icon"><CalendarRange size={20} /></span></div>
                  <p className="stat-card__label">Fecha de generación</p>
                  <p className="stat-card__value stat-card__value--sm">{formatLongDate(inventario.data?.fecha_generacion)}</p>
                  <p className="stat-card__hint">Reporte en tiempo real</p>
                </article>
              </div>

              {productosFiltrados.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="Sin productos para el reporte"
                  description="Ajusta los filtros para visualizar información del inventario."
                />
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Producto</th>
                        <th>Categoría</th>
                        <th className="text-center">Stock</th>
                        <th className="text-center">Mínimo</th>
                        <th className="text-right">Precio</th>
                        <th className="text-right">Valor total</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productosFiltrados.map((producto) => (
                        <tr key={producto.id}>
                          <td data-label="Código"><span className="product-code">{producto.codigo}</span></td>
                          <td data-label="Producto"><strong>{producto.nombre}</strong></td>
                          <td data-label="Categoría"><Badge tone="neutral">{producto.categoria || 'Sin categoría'}</Badge></td>
                          <td data-label="Stock" className="text-center">{formatNumber(producto.stock_actual)}</td>
                          <td data-label="Mínimo" className="text-center">{formatNumber(producto.stock_minimo)}</td>
                          <td data-label="Precio" className="text-right">{formatCurrency(producto.precio_unitario)}</td>
                          <td data-label="Valor total" className="text-right">
                            <strong>{formatCurrency(producto.valor_total_inventario)}</strong>
                          </td>
                          <td data-label="Estado">
                            <Badge tone={producto.estado === 'BAJO STOCK' ? 'danger' : 'success'} dot>
                              {producto.estado === 'BAJO STOCK' ? 'Bajo stock' : 'Normal'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="report-footnote">
                Reporte generado automáticamente por el Sistema de Control de Inventarios Hogar
                Style. Los valores corresponden a existencias activas.
              </p>
            </>
          )
        ) : masVendidos.loading ? (
          <div className="table-skeleton"><Skeleton lines={7} height="22px" /></div>
        ) : masVendidos.error ? (
          <div className="card-pad">
            <ErrorState message={masVendidos.error} onRetry={masVendidos.reload} />
          </div>
        ) : (
          <>
            <div className="report-toolbar">
              <div className="period-selector" role="group" aria-label="Periodo del reporte">
                {PERIODOS.map((periodo) => (
                  <button
                    key={periodo.value}
                    type="button"
                    className={`period-selector__btn ${dias === periodo.value ? 'is-active' : ''}`.trim()}
                    onClick={() => setDias(periodo.value)}
                  >
                    {periodo.label}
                  </button>
                ))}
              </div>
              <p className="toolbar__note">
                Se contabilizan las salidas de inventario del periodo seleccionado.
              </p>
            </div>

            <div className="report-print-header">
              <div>
                <h2>{APP_NAME} · {subtituloReporte}</h2>
                <p>
                  Generado el {formatDateTime(masVendidos.data?.fecha_generacion)} por{' '}
                  {user?.nombre} · Evidencia {SENA_EVIDENCE}
                </p>
              </div>
              <span className="report-print-header__brand">HS</span>
            </div>

            <div className="stat-grid stat-grid--compact report-summary">
              <article className="stat-card stat-card--primary">
                <div className="stat-card__top"><span className="stat-card__icon"><Ticket size={20} /></span></div>
                <p className="stat-card__label">Unidades vendidas</p>
                <p className="stat-card__value">{formatNumber(totalVendido)}</p>
                <p className="stat-card__hint">En los últimos {dias} días</p>
              </article>
              <article className="stat-card stat-card--info">
                <div className="stat-card__top"><span className="stat-card__icon"><TrendingUp size={20} /></span></div>
                <p className="stat-card__label">Transacciones</p>
                <p className="stat-card__value">{formatNumber(totalTransacciones)}</p>
                <p className="stat-card__hint">Salidas registradas en el periodo</p>
              </article>
              <article className="stat-card stat-card--success">
                <div className="stat-card__top"><span className="stat-card__icon"><Trophy size={20} /></span></div>
                <p className="stat-card__label">Producto líder</p>
                <p className="stat-card__value stat-card__value--sm">{ventas[0]?.nombre || '—'}</p>
                <p className="stat-card__hint">
                  {ventas[0] ? `${formatNumber(ventas[0].total_vendido)} unidades` : 'Sin ventas'}
                </p>
              </article>
              <article className="stat-card stat-card--warning">
                <div className="stat-card__top"><span className="stat-card__icon"><FileBarChart size={20} /></span></div>
                <p className="stat-card__label">Productos con ventas</p>
                <p className="stat-card__value">{formatNumber(ventas.length)}</p>
                <p className="stat-card__hint">Top 10 del periodo</p>
              </article>
            </div>

            {ventas.length === 0 ? (
              <EmptyState
                icon={TrendingUp}
                title="Sin ventas en el periodo"
                description="Registra salidas de inventario por ventas para generar este reporte."
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th className="text-center">#</th>
                      <th>Producto</th>
                      <th>Categoría</th>
                      <th className="text-center">Unidades</th>
                      <th className="text-center">Transacciones</th>
                      <th>Participación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ventas.map((venta, index) => (
                      <tr key={venta.id}>
                        <td data-label="#" className="text-center">
                          <span className={`rank-badge ${index < 3 ? 'is-top' : ''}`.trim()}>
                            {index + 1}
                          </span>
                        </td>
                        <td data-label="Producto">
                          <strong>{venta.nombre}</strong>
                          <small className="table__subtext">{venta.codigo}</small>
                        </td>
                        <td data-label="Categoría">
                          <Badge tone="neutral">{venta.categoria || 'Sin categoría'}</Badge>
                        </td>
                        <td data-label="Unidades" className="text-center">
                          <strong>{formatNumber(venta.total_vendido)}</strong>
                        </td>
                        <td data-label="Transacciones" className="text-center">
                          {formatNumber(venta.num_transacciones)}
                        </td>
                        <td data-label="Participación">
                          <div className="share-cell">
                            <ProgressBar
                              value={Number(venta.total_vendido)}
                              max={maxVendido}
                              tone={index === 0 ? 'success' : 'primary'}
                              label={`Participación de ${venta.nombre}`}
                            />
                            <span>{Math.round((Number(venta.total_vendido) / maxVendido) * 100)}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="report-footnote">
              Reporte de productos más vendidos generado con base en los movimientos de salida de
              los últimos {dias} días.
            </p>
          </>
        )}
      </Card>
    </div>
  );
}
