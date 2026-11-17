/**
 * src/pages/DashboardPage.jsx
 *
 * Dashboard principal. Consolida indicadores de inventario, alertas, ventas y
 * movimientos recientes consumiendo varios endpoints de la API en paralelo.
 */

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  BellRing,
  Boxes,
  CheckCircle2,
  FileBarChart,
  Package,
  Plus,
  RefreshCw,
  TriangleAlert,
  Wallet
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApiData } from '../hooks/useApiData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PERMISSIONS } from '../config/permissions';
import { obtenerInventarioActual, listarMovimientos } from '../services/inventoryService';
import { listarAlertasActivas } from '../services/alertService';
import { obtenerReporteInventario, obtenerReporteMasVendidos } from '../services/reportService';
import {
  formatCurrency,
  formatLongDate,
  formatNumber,
  getStockStatus
} from '../utils/formatters';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import Skeleton, { StatSkeleton } from '../components/ui/Skeleton';
import Card from '../components/ui/Card';
import ErrorState from '../components/ui/ErrorState';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import CategoryChart from '../components/dashboard/CategoryChart';
import MovementList from '../components/dashboard/MovementList';
import TopSellers from '../components/dashboard/TopSellers';

/**
 * Carga todos los indicadores del dashboard. Usa Promise.allSettled para que
 * un endpoint con error no bloquee el resto de la pantalla.
 *
 * @returns {Promise<object>} Datos consolidados.
 */
async function cargarDashboard() {
  const resultados = await Promise.allSettled([
    obtenerInventarioActual(),
    listarAlertasActivas(),
    obtenerReporteInventario(),
    obtenerReporteMasVendidos(30),
    listarMovimientos({ limite: 6 })
  ]);

  const [inventario, alertas, reporte, masVendidos, movimientos] = resultados;
  const fallos = [];

  if (inventario.status === 'rejected') fallos.push('inventario');
  if (alertas.status === 'rejected') fallos.push('alertas');
  if (reporte.status === 'rejected') fallos.push('reporte de inventario');
  if (masVendidos.status === 'rejected') fallos.push('productos más vendidos');
  if (movimientos.status === 'rejected') fallos.push('movimientos');

  // Si absolutamente todos fallaron, se propaga el error para mostrar ErrorState.
  if (fallos.length === resultados.length) {
    throw resultados[0].reason;
  }

  return {
    inventario: inventario.status === 'fulfilled' ? inventario.value : null,
    alertas: alertas.status === 'fulfilled' ? alertas.value : null,
    reporte: reporte.status === 'fulfilled' ? reporte.value : null,
    masVendidos: masVendidos.status === 'fulfilled' ? masVendidos.value : null,
    movimientos: movimientos.status === 'fulfilled' ? movimientos.value : null,
    fallos
  };
}

export default function DashboardPage() {
  const { user, can } = useAuth();
  const { data, loading, error, reload } = useApiData(cargarDashboard, []);

  useDocumentTitle('Dashboard');

  const categorias = useMemo(() => {
    const mapa = new Map();

    (data?.inventario?.datos || []).forEach((producto) => {
      const nombre = producto.categoria || 'Sin categoría';
      const actual = mapa.get(nombre) || {
        nombre,
        total_productos: 0,
        total_stock: 0,
        valor: 0,
        bajoStock: 0
      };

      actual.total_productos += 1;
      actual.total_stock += Number(producto.stock_actual);
      actual.valor += Number(producto.stock_actual) * Number(producto.precio_unitario);
      if (getStockStatus(producto.stock_actual, producto.stock_minimo) === 'bajo') {
        actual.bajoStock += 1;
      }

      mapa.set(nombre, actual);
    });

    return [...mapa.values()].sort((a, b) => b.total_stock - a.total_stock).slice(0, 6);
  }, [data]);

  const productosBajoStock = useMemo(
    () =>
      (data?.inventario?.datos || [])
        .filter((producto) => getStockStatus(producto.stock_actual, producto.stock_minimo) === 'bajo')
        .sort(
          (a, b) =>
            Number(b.stock_minimo) - Number(b.stock_actual) -
            (Number(a.stock_minimo) - Number(a.stock_actual))
        ),
    [data]
  );

  if (loading) {
    return (
      <div className="page">
        <PageHeader title="Dashboard" subtitle="Resumen general del inventario" icon={Boxes} />
        <div className="stat-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <StatSkeleton key={index} />
          ))}
        </div>
        <div className="dashboard-grid">
          <Card title="Inventario por categoría">
            <Skeleton lines={5} height="18px" />
          </Card>
          <Card title="Productos bajo stock mínimo">
            <Skeleton lines={4} height="18px" />
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <PageHeader title="Dashboard" subtitle="Resumen general del inventario" icon={Boxes} />
        <ErrorState message={error} onRetry={reload} />
      </div>
    );
  }

  const resumenInventario = data?.inventario?.resumen;
  const resumenReporte = data?.reporte?.resumen;
  const valorInventario = resumenReporte?.valor_total_inventario ?? 0;
  const primerNombre = user?.nombre?.split(' ')[0] || 'usuario';

  return (
    <div className="page">
      <PageHeader
        title={`Hola, ${primerNombre}`}
        subtitle={`${formatLongDate()} · Este es el estado actual de Hogar Style`}
        icon={Boxes}
        actions={
          <Button variant="outline" icon={RefreshCw} onClick={reload}>
            Actualizar
          </Button>
        }
      />

      {data?.fallos?.length > 0 && (
        <div className="alert alert--warning" role="status">
          <TriangleAlert size={18} aria-hidden="true" />
          <span>
            Algunos indicadores no pudieron cargarse: {data.fallos.join(', ')}. El resto de la
            información está disponible.
          </span>
        </div>
      )}

      <div className="stat-grid">
        <StatCard
          label="Productos activos"
          value={formatNumber(resumenInventario?.total_productos || 0)}
          icon={Package}
          tone="primary"
          hint={`${categorias.length} categorías con existencias`}
        />
        <StatCard
          label="Valor del inventario"
          value={formatCurrency(valorInventario)}
          icon={Wallet}
          tone="success"
          hint="Valorización a precio de venta"
        />
        <StatCard
          label="Bajo stock mínimo"
          value={formatNumber(resumenInventario?.productos_bajo_stock_minimo || 0)}
          icon={TriangleAlert}
          tone="danger"
          hint="Productos que requieren reposición"
        />
        <StatCard
          label="Alertas activas"
          value={formatNumber(data?.alertas?.total || 0)}
          icon={BellRing}
          tone="warning"
          hint="Notificaciones vigentes en el sistema"
        />
      </div>

      <div className="quick-actions" aria-label="Acciones rápidas">
        {can(PERMISSIONS.INVENTORY_ENTRY) && (
          <Link to="/inventario/entradas" className="quick-action">
            <span className="quick-action__icon is-success">
              <ArrowDownToLine size={19} />
            </span>
            <span>
              <strong>Registrar entrada</strong>
              <small>Ingreso de mercancía</small>
            </span>
            <ArrowRight size={16} />
          </Link>
        )}

        {can(PERMISSIONS.INVENTORY_EXIT) && (
          <Link to="/inventario/salidas" className="quick-action">
            <span className="quick-action__icon is-danger">
              <ArrowUpFromLine size={19} />
            </span>
            <span>
              <strong>Registrar salida</strong>
              <small>Venta o despacho</small>
            </span>
            <ArrowRight size={16} />
          </Link>
        )}

        {can(PERMISSIONS.PRODUCTS_CREATE) && (
          <Link to="/productos" state={{ openCreate: true }} className="quick-action">
            <span className="quick-action__icon is-primary">
              <Plus size={19} />
            </span>
            <span>
              <strong>Nuevo producto</strong>
              <small>Agregar al catálogo</small>
            </span>
            <ArrowRight size={16} />
          </Link>
        )}

        <Link to="/reportes" className="quick-action">
          <span className="quick-action__icon is-info">
            <FileBarChart size={19} />
          </span>
          <span>
            <strong>Generar reporte</strong>
            <small>Inventario y ventas</small>
          </span>
          <ArrowRight size={16} />
        </Link>
      </div>

      <div className="dashboard-grid">
        <Card
          title="Inventario por categoría"
          subtitle="Distribución de existencias y valorización"
          actions={
            <Link to="/categorias" className="text-link">
              Ver detalle <ArrowRight size={14} />
            </Link>
          }
        >
          <CategoryChart categorias={categorias} />
        </Card>

        <Card
          title="Productos bajo stock mínimo"
          subtitle="Prioriza la reposición de estos artículos"
          actions={
            <Badge tone={productosBajoStock.length > 0 ? 'danger' : 'success'} dot>
              {productosBajoStock.length} en alerta
            </Badge>
          }
        >
          {productosBajoStock.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Inventario saludable"
              description="Todos los productos están por encima de su stock mínimo configurado."
            />
          ) : (
            <ul className="low-stock-list">
              {productosBajoStock.slice(0, 5).map((producto) => {
                const porcentaje = Math.min(
                  (Number(producto.stock_actual) / Math.max(Number(producto.stock_minimo), 1)) * 100,
                  100
                );

                return (
                  <li className="low-stock-list__item" key={producto.id}>
                    <div className="low-stock-list__header">
                      <div>
                        <strong>{producto.nombre}</strong>
                        <span>{producto.categoria || 'Sin categoría'}</span>
                      </div>
                      <Badge tone="danger">
                        {formatNumber(producto.stock_actual)} / {formatNumber(producto.stock_minimo)}
                      </Badge>
                    </div>
                    <ProgressBar value={porcentaje} max={100} tone="danger" label={`Stock de ${producto.nombre}`} />
                    {can(PERMISSIONS.INVENTORY_ENTRY) && (
                      <Link
                        to={`/inventario/entradas?producto=${producto.id}`}
                        className="low-stock-list__link"
                      >
                        Reponer stock <ArrowRight size={13} />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="dashboard-grid">
        <Card
          title="Movimientos recientes"
          subtitle="Últimas entradas y salidas registradas"
          actions={
            <Link to="/inventario" className="text-link">
              Ver todo <ArrowRight size={14} />
            </Link>
          }
        >
          <MovementList movimientos={data?.movimientos?.datos || []} />
        </Card>

        <Card
          title="Productos más vendidos"
          subtitle="Últimos 30 días"
          actions={
            <Link to="/reportes" className="text-link">
              Ver reporte <ArrowRight size={14} />
            </Link>
          }
        >
          <TopSellers productos={data?.masVendidos?.datos || []} />
        </Card>
      </div>
    </div>
  );
}
