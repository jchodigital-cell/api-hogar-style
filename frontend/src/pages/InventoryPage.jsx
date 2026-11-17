/**
 * src/pages/InventoryPage.jsx
 *
 * Consulta del inventario actual y del historial de movimientos (kardex).
 * Permite filtrar existencias, revisar entradas/salidas y exportar la
 * información a CSV.
 */

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  Download,
  History,
  RefreshCw,
  TriangleAlert,
  Wallet
} from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import { useDebounce } from '../hooks/useDebounce';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PERMISSIONS } from '../config/permissions';
import { MOVEMENT_PAGE_SIZE } from '../config/constants';
import { obtenerInventarioActual, listarMovimientos } from '../services/inventoryService';
import { formatCurrency, formatDateTime, formatNumber, getStockStatus } from '../utils/formatters';
import { exportarCsv } from '../utils/csv';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Tabs from '../components/ui/Tabs';
import SearchInput from '../components/ui/SearchInput';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Skeleton from '../components/ui/Skeleton';
import Pagination from '../components/ui/Pagination';

/**
 * Carga el inventario y los movimientos recientes.
 *
 * @returns {Promise<{inventario: object, movimientos: object}>} Datos.
 */
async function cargarInventario() {
  const [inventario, movimientos] = await Promise.all([
    obtenerInventarioActual(),
    listarMovimientos({ limite: 200 })
  ]);
  return { inventario, movimientos };
}

export default function InventoryPage() {
  const { can } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useApiData(cargarInventario, []);

  const [tab, setTab] = useState('existencias');
  const [busqueda, setBusqueda] = useState('');
  const busquedaDebounced = useDebounce(busqueda);
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas');
  const [stockFiltro, setStockFiltro] = useState('todos');
  const [tipoFiltro, setTipoFiltro] = useState('todos');
  const [paginaMovimientos, setPaginaMovimientos] = useState(1);

  useDocumentTitle('Inventario');

  const productos = data?.inventario?.datos || [];
  const movimientos = data?.movimientos?.datos || [];

  const categorias = useMemo(
    () => [...new Set(productos.map((producto) => producto.categoria || 'Sin categoría'))].sort(),
    [productos]
  );

  /** Filtra las existencias. */
  const productosFiltrados = useMemo(() => {
    const termino = busquedaDebounced.trim().toLowerCase();

    return productos.filter((producto) => {
      const coincideBusqueda =
        !termino ||
        producto.nombre?.toLowerCase().includes(termino) ||
        producto.codigo?.toLowerCase().includes(termino);
      const coincideCategoria =
        categoriaFiltro === 'todas' || (producto.categoria || 'Sin categoría') === categoriaFiltro;
      const estadoStock = getStockStatus(producto.stock_actual, producto.stock_minimo);
      const coincideStock =
        stockFiltro === 'todos' ||
        (stockFiltro === 'bajo' && estadoStock === 'bajo') ||
        (stockFiltro === 'ok' && estadoStock === 'ok');

      return coincideBusqueda && coincideCategoria && coincideStock;
    });
  }, [productos, busquedaDebounced, categoriaFiltro, stockFiltro]);

  /** Filtra el historial de movimientos. */
  const movimientosFiltrados = useMemo(() => {
    const termino = busquedaDebounced.trim().toLowerCase();

    return movimientos.filter((movimiento) => {
      const coincideTipo = tipoFiltro === 'todos' || movimiento.tipo === tipoFiltro;
      const coincideBusqueda =
        !termino ||
        movimiento.producto_nombre?.toLowerCase().includes(termino) ||
        movimiento.producto_codigo?.toLowerCase().includes(termino) ||
        movimiento.motivo?.toLowerCase().includes(termino);
      return coincideTipo && coincideBusqueda;
    });
  }, [movimientos, tipoFiltro, busquedaDebounced]);

  const movimientosPagina = movimientosFiltrados.slice(
    (paginaMovimientos - 1) * MOVEMENT_PAGE_SIZE,
    paginaMovimientos * MOVEMENT_PAGE_SIZE
  );

  useEffect(() => {
    setPaginaMovimientos(1);
  }, [tipoFiltro, busquedaDebounced]);

  const resumen = data?.inventario?.resumen;
  const valorTotal = productos.reduce(
    (total, producto) =>
      total + Number(producto.stock_actual) * Number(producto.precio_unitario),
    0
  );

  /** Exporta las existencias filtradas. */
  const exportarExistencias = () => {
    exportarCsv('inventario-hogar-style', [
      { header: 'Código', value: (p) => p.codigo },
      { header: 'Producto', value: (p) => p.nombre },
      { header: 'Categoría', value: (p) => p.categoria || 'Sin categoría' },
      { header: 'Stock actual', value: (p) => p.stock_actual },
      { header: 'Stock mínimo', value: (p) => p.stock_minimo },
      { header: 'Precio unitario', value: (p) => Number(p.precio_unitario).toFixed(2) },
      { header: 'Valor', value: (p) => (Number(p.stock_actual) * Number(p.precio_unitario)).toFixed(2) },
      { header: 'Estado', value: (p) => (getStockStatus(p.stock_actual, p.stock_minimo) === 'bajo' ? 'Bajo mínimo' : 'OK') }
    ], productosFiltrados);
    toast.info('Se exportó el inventario filtrado a CSV.');
  };

  /** Exporta los movimientos filtrados. */
  const exportarMovimientos = () => {
    exportarCsv('movimientos-hogar-style', [
      { header: 'Fecha', value: (m) => formatDateTime(m.fecha) },
      { header: 'Producto', value: (m) => m.producto_nombre },
      { header: 'Código', value: (m) => m.producto_codigo },
      { header: 'Tipo', value: (m) => m.tipo },
      { header: 'Cantidad', value: (m) => m.cantidad },
      { header: 'Motivo', value: (m) => m.motivo },
      { header: 'Usuario', value: (m) => m.usuario_nombre || 'Sistema' }
    ], movimientosFiltrados);
    toast.info('Se exportó el historial de movimientos a CSV.');
  };

  return (
    <div className="page">
      <PageHeader
        title="Control de inventario"
        subtitle="Consulta existencias y revisa la trazabilidad de entradas y salidas."
        icon={Boxes}
        actions={
          <>
            <Button
              variant="outline"
              icon={Download}
              onClick={tab === 'existencias' ? exportarExistencias : exportarMovimientos}
              disabled={
                tab === 'existencias'
                  ? productosFiltrados.length === 0
                  : movimientosFiltrados.length === 0
              }
            >
              Exportar
            </Button>
            <Button variant="outline" icon={RefreshCw} onClick={reload}>
              Actualizar
            </Button>
            {can(PERMISSIONS.INVENTORY_ENTRY) && (
              <Link to="/inventario/entradas" className="btn btn--success btn--md">
                <ArrowDownToLine size={16} />
                <span>Registrar entrada</span>
              </Link>
            )}
            {can(PERMISSIONS.INVENTORY_EXIT) && (
              <Link to="/inventario/salidas" className="btn btn--danger btn--md">
                <ArrowUpFromLine size={16} />
                <span>Registrar salida</span>
              </Link>
            )}
          </>
        }
      />

      <div className="stat-grid stat-grid--compact">
        <article className="stat-card stat-card--primary">
          <div className="stat-card__top"><span className="stat-card__icon"><Boxes size={20} /></span></div>
          <p className="stat-card__label">Productos en inventario</p>
          <p className="stat-card__value">{formatNumber(resumen?.total_productos || 0)}</p>
          <p className="stat-card__hint">{formatNumber(productos.reduce((total, p) => total + Number(p.stock_actual), 0))} unidades</p>
        </article>
        <article className="stat-card stat-card--success">
          <div className="stat-card__top"><span className="stat-card__icon"><Wallet size={20} /></span></div>
          <p className="stat-card__label">Valor del inventario</p>
          <p className="stat-card__value">{formatCurrency(valorTotal)}</p>
          <p className="stat-card__hint">Existencias por precio unitario</p>
        </article>
        <article className={`stat-card stat-card--${(resumen?.productos_bajo_stock_minimo || 0) > 0 ? 'danger' : 'success'}`}>
          <div className="stat-card__top"><span className="stat-card__icon"><TriangleAlert size={20} /></span></div>
          <p className="stat-card__label">Bajo stock mínimo</p>
          <p className="stat-card__value">{formatNumber(resumen?.productos_bajo_stock_minimo || 0)}</p>
          <p className="stat-card__hint">Requieren reposición</p>
        </article>
        <article className="stat-card stat-card--info">
          <div className="stat-card__top"><span className="stat-card__icon"><History size={20} /></span></div>
          <p className="stat-card__label">Movimientos recientes</p>
          <p className="stat-card__value">{formatNumber(movimientos.length)}</p>
          <p className="stat-card__hint">Entradas: {formatNumber(data?.movimientos?.resumen?.total_entradas || 0)} · Salidas: {formatNumber(data?.movimientos?.resumen?.total_salidas || 0)}</p>
        </article>
      </div>

      <Card noPadding>
        <div className="card-tabs">
          <Tabs
            tabs={[
              { id: 'existencias', label: 'Existencias', count: productosFiltrados.length, icon: Boxes },
              { id: 'movimientos', label: 'Movimientos', count: movimientosFiltrados.length, icon: History }
            ]}
            active={tab}
            onChange={setTab}
          />
        </div>

        <div className="toolbar">
          <SearchInput
            value={busqueda}
            onChange={setBusqueda}
            placeholder={
              tab === 'existencias'
                ? 'Buscar producto o código...'
                : 'Buscar producto, código o motivo...'
            }
            ariaLabel="Buscar en inventario"
          />

          <div className="toolbar__filters">
            {tab === 'existencias' ? (
              <>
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
                  aria-label="Filtrar por estado de stock"
                  value={stockFiltro}
                  onChange={(event) => setStockFiltro(event.target.value)}
                >
                  <option value="todos">Todo el stock</option>
                  <option value="bajo">Bajo mínimo</option>
                  <option value="ok">Disponible</option>
                </Select>
              </>
            ) : (
              <Select
                aria-label="Filtrar por tipo de movimiento"
                value={tipoFiltro}
                onChange={(event) => setTipoFiltro(event.target.value)}
              >
                <option value="todos">Todos los movimientos</option>
                <option value="entrada">Solo entradas</option>
                <option value="salida">Solo salidas</option>
              </Select>
            )}
          </div>
        </div>

        {loading ? (
          <div className="table-skeleton"><Skeleton lines={7} height="22px" /></div>
        ) : error ? (
          <div className="card-pad"><ErrorState message={error} onRetry={reload} /></div>
        ) : tab === 'existencias' ? (
          productosFiltrados.length === 0 ? (
            <EmptyState
              icon={Boxes}
              title="Sin resultados de inventario"
              description="Cambia los filtros o registra productos para comenzar."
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
                    <th>Estado</th>
                    <th className="text-right">Valor</th>
                    <th className="text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productosFiltrados.map((producto) => {
                    const estado = getStockStatus(producto.stock_actual, producto.stock_minimo);
                    return (
                      <tr key={producto.id}>
                        <td data-label="Código"><span className="product-code">{producto.codigo || '—'}</span></td>
                        <td data-label="Producto"><strong>{producto.nombre}</strong></td>
                        <td data-label="Categoría"><Badge tone="neutral">{producto.categoria || 'Sin categoría'}</Badge></td>
                        <td data-label="Stock" className="text-center">
                          <strong className={estado === 'bajo' ? 'text-danger' : ''}>{formatNumber(producto.stock_actual)}</strong>
                        </td>
                        <td data-label="Mínimo" className="text-center">{formatNumber(producto.stock_minimo)}</td>
                        <td data-label="Estado">
                          <Badge tone={estado === 'bajo' ? 'danger' : 'success'} dot>
                            {estado === 'bajo' ? 'Bajo mínimo' : 'Disponible'}
                          </Badge>
                        </td>
                        <td data-label="Valor" className="text-right">
                          {formatCurrency(Number(producto.stock_actual) * Number(producto.precio_unitario))}
                        </td>
                        <td data-label="Acciones" className="text-right">
                          <div className="action-buttons">
                            {can(PERMISSIONS.INVENTORY_ENTRY) && (
                              <Link
                                to={`/inventario/entradas?producto=${producto.id}`}
                                className="icon-btn icon-btn--success"
                                title="Registrar entrada"
                                aria-label={`Registrar entrada de ${producto.nombre}`}
                              >
                                <ArrowDownToLine size={16} />
                              </Link>
                            )}
                            {can(PERMISSIONS.INVENTORY_EXIT) && (
                              <Link
                                to={`/inventario/salidas?producto=${producto.id}`}
                                className="icon-btn icon-btn--danger"
                                title="Registrar salida"
                                aria-label={`Registrar salida de ${producto.nombre}`}
                              >
                                <ArrowUpFromLine size={16} />
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : movimientosFiltrados.length === 0 ? (
          <EmptyState
            icon={History}
            title="Sin movimientos registrados"
            description="Las entradas y salidas que registres aparecerán aquí."
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Fecha y hora</th>
                    <th>Producto</th>
                    <th>Tipo</th>
                    <th className="text-center">Cantidad</th>
                    <th>Motivo</th>
                    <th>Usuario</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientosPagina.map((movimiento) => (
                    <tr key={movimiento.id}>
                      <td data-label="Fecha">{formatDateTime(movimiento.fecha)}</td>
                      <td data-label="Producto">
                        <strong>{movimiento.producto_nombre}</strong>
                        <small className="table__subtext">{movimiento.producto_codigo}</small>
                      </td>
                      <td data-label="Tipo">
                        <Badge tone={movimiento.tipo === 'entrada' ? 'success' : 'danger'} dot>
                          {movimiento.tipo === 'entrada' ? 'Entrada' : 'Salida'}
                        </Badge>
                      </td>
                      <td data-label="Cantidad" className="text-center">
                        <strong>{movimiento.tipo === 'entrada' ? '+' : '−'}{formatNumber(movimiento.cantidad)}</strong>
                      </td>
                      <td data-label="Motivo">{movimiento.motivo || 'Sin motivo'}</td>
                      <td data-label="Usuario">{movimiento.usuario_nombre || 'Sistema'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={paginaMovimientos}
              totalPages={Math.ceil(movimientosFiltrados.length / MOVEMENT_PAGE_SIZE)}
              totalItems={movimientosFiltrados.length}
              pageSize={MOVEMENT_PAGE_SIZE}
              onChange={setPaginaMovimientos}
            />
          </>
        )}
      </Card>
    </div>
  );
}
