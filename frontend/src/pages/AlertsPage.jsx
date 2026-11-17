/**
 * src/pages/AlertsPage.jsx
 *
 * Centro de alertas de stock mínimo. Muestra los productos que requieren
 * reposición, las alertas activas del backend y permite configurar umbrales
 * y resolver alertas manualmente.
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownToLine,
  BellRing,
  CheckCircle2,
  RefreshCw,
  Settings2,
  TriangleAlert
} from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PERMISSIONS } from '../config/permissions';
import { obtenerInventarioActual } from '../services/inventoryService';
import { listarAlertasActivas, resolverAlerta } from '../services/alertService';
import { formatDateTime, formatNumber, getStockStatus } from '../utils/formatters';
import { obtenerMensajeError } from '../config/api';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Tabs from '../components/ui/Tabs';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Skeleton from '../components/ui/Skeleton';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import AlertConfigModal from '../components/alerts/AlertConfigModal';

/**
 * Carga inventario y alertas activas en paralelo.
 *
 * @returns {Promise<{inventario: object, alertas: object}>} Datos.
 */
async function cargarAlertas() {
  const [inventario, alertas] = await Promise.all([
    obtenerInventarioActual(),
    listarAlertasActivas()
  ]);
  return { inventario, alertas };
}

export default function AlertsPage() {
  const { can } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useApiData(cargarAlertas, []);

  const [tab, setTab] = useState('productos');
  const [modalOpen, setModalOpen] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState('');
  const [alertaResolver, setAlertaResolver] = useState(null);
  const [resolviendo, setResolviendo] = useState(false);

  useDocumentTitle('Alertas de stock');

  const productos = data?.inventario?.datos || [];
  const alertas = data?.alertas?.datos || [];

  const productosBajoStock = useMemo(
    () =>
      productos
        .filter((producto) => getStockStatus(producto.stock_actual, producto.stock_minimo) === 'bajo')
        .sort(
          (a, b) =>
            Number(b.stock_minimo) - Number(b.stock_actual) -
            (Number(a.stock_minimo) - Number(a.stock_actual))
        ),
    [productos]
  );

  /** Abre la configuración de alerta para un producto. */
  const abrirConfiguracion = (productoId = '') => {
    setProductoSeleccionado(productoId);
    setModalOpen(true);
  };

  /** Resuelve manualmente una alerta activa. */
  const confirmarResolver = async () => {
    if (!alertaResolver) return;

    setResolviendo(true);
    try {
      await resolverAlerta(alertaResolver.id);
      toast.success('La alerta fue marcada como resuelta.');
      setAlertaResolver(null);
      reload();
    } catch (err) {
      toast.error(obtenerMensajeError(err, 'No fue posible resolver la alerta.'));
    } finally {
      setResolviendo(false);
    }
  };

  /** Determina si una alerta sigue siendo coherente con el stock actual. */
  const alertaDesactualizada = (alerta) =>
    Number(alerta.stock_actual) > Number(alerta.stock_minimo);

  return (
    <div className="page">
      <PageHeader
        title="Alertas de stock mínimo"
        subtitle="Detecta a tiempo los productos que necesitan reposición."
        icon={BellRing}
        actions={
          <>
            <Button variant="outline" icon={RefreshCw} onClick={reload}>
              Actualizar
            </Button>
            {can(PERMISSIONS.ALERTS_CONFIGURE) && (
              <Button variant="success" icon={Settings2} onClick={() => abrirConfiguracion()}>
                Configurar umbral
              </Button>
            )}
          </>
        }
      />

      <div className="stat-grid stat-grid--compact">
        <article className={`stat-card stat-card--${productosBajoStock.length > 0 ? 'danger' : 'success'}`}>
          <div className="stat-card__top"><span className="stat-card__icon"><TriangleAlert size={20} /></span></div>
          <p className="stat-card__label">Productos bajo mínimo</p>
          <p className="stat-card__value">{formatNumber(productosBajoStock.length)}</p>
          <p className="stat-card__hint">Según existencias actuales</p>
        </article>
        <article className="stat-card stat-card--warning">
          <div className="stat-card__top"><span className="stat-card__icon"><BellRing size={20} /></span></div>
          <p className="stat-card__label">Alertas activas</p>
          <p className="stat-card__value">{formatNumber(alertas.length)}</p>
          <p className="stat-card__hint">Notificaciones registradas en el sistema</p>
        </article>
        <article className="stat-card stat-card--success">
          <div className="stat-card__top"><span className="stat-card__icon"><CheckCircle2 size={20} /></span></div>
          <p className="stat-card__label">Productos disponibles</p>
          <p className="stat-card__value">
            {formatNumber(productos.length - productosBajoStock.length)}
          </p>
          <p className="stat-card__hint">Por encima de su umbral mínimo</p>
        </article>
      </div>

      <Card noPadding>
        <div className="card-tabs">
          <Tabs
            tabs={[
              { id: 'productos', label: 'Productos bajo mínimo', count: productosBajoStock.length, icon: TriangleAlert },
              { id: 'alertas', label: 'Alertas activas', count: alertas.length, icon: BellRing }
            ]}
            active={tab}
            onChange={setTab}
          />
        </div>

        {loading ? (
          <div className="table-skeleton"><Skeleton lines={6} height="22px" /></div>
        ) : error ? (
          <div className="card-pad"><ErrorState message={error} onRetry={reload} /></div>
        ) : tab === 'productos' ? (
          productosBajoStock.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No hay productos bajo el stock mínimo"
              description="El inventario se encuentra en niveles saludables. Las alertas se generarán automáticamente cuando sea necesario."
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th className="text-center">Stock actual</th>
                    <th className="text-center">Mínimo</th>
                    <th className="text-center">Déficit</th>
                    <th>Estado</th>
                    <th className="text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productosBajoStock.map((producto) => {
                    const deficit = Number(producto.stock_minimo) - Number(producto.stock_actual);
                    return (
                      <tr key={producto.id}>
                        <td data-label="Producto">
                          <strong>{producto.nombre}</strong>
                          <small className="table__subtext">{producto.codigo}</small>
                        </td>
                        <td data-label="Categoría">
                          <Badge tone="neutral">{producto.categoria || 'Sin categoría'}</Badge>
                        </td>
                        <td data-label="Stock actual" className="text-center text-danger">
                          <strong>{formatNumber(producto.stock_actual)}</strong>
                        </td>
                        <td data-label="Mínimo" className="text-center">{formatNumber(producto.stock_minimo)}</td>
                        <td data-label="Déficit" className="text-center">
                          <Badge tone="danger">{formatNumber(deficit)} uds.</Badge>
                        </td>
                        <td data-label="Estado">
                          <Badge tone="danger" dot>Requiere reposición</Badge>
                        </td>
                        <td data-label="Acciones" className="text-right">
                          <div className="action-buttons">
                            {can(PERMISSIONS.ALERTS_CONFIGURE) && (
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => abrirConfiguracion(producto.id)}
                                title="Configurar stock mínimo"
                                aria-label={`Configurar stock mínimo de ${producto.nombre}`}
                              >
                                <Settings2 size={16} />
                              </button>
                            )}
                            {can(PERMISSIONS.INVENTORY_ENTRY) && (
                              <Link
                                to={`/inventario/entradas?producto=${producto.id}`}
                                className="icon-btn icon-btn--success"
                                title="Registrar entrada"
                                aria-label={`Reponer ${producto.nombre}`}
                              >
                                <ArrowDownToLine size={16} />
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
        ) : alertas.length === 0 ? (
          <EmptyState
            icon={BellRing}
            title="Sin alertas activas"
            description="Las alertas aparecen cuando un producto alcanza su stock mínimo o al configurar manualmente un umbral."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Mensaje</th>
                  <th className="text-center">Stock / Mínimo</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th className="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {alertas.map((alerta) => {
                  const desactualizada = alertaDesactualizada(alerta);
                  return (
                    <tr key={alerta.id}>
                      <td data-label="Producto">
                        <strong>{alerta.producto_nombre}</strong>
                      </td>
                      <td data-label="Mensaje">
                        <span className="alert-message">{alerta.mensaje}</span>
                        {desactualizada && (
                          <Badge tone="info">Stock ya normalizado</Badge>
                        )}
                      </td>
                      <td data-label="Stock / Mínimo" className="text-center">
                        <strong>{formatNumber(alerta.stock_actual)}</strong> / {formatNumber(alerta.stock_minimo)}
                      </td>
                      <td data-label="Fecha">{formatDateTime(alerta.fecha_creacion)}</td>
                      <td data-label="Estado">
                        <Badge tone="warning" dot>Activa</Badge>
                      </td>
                      <td data-label="Acciones" className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setAlertaResolver(alerta)}
                        >
                          Resolver
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AlertConfigModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        productos={productos}
        productoInicial={productoSeleccionado}
        onSaved={reload}
      />

      <ConfirmDialog
        open={Boolean(alertaResolver)}
        onClose={() => setAlertaResolver(null)}
        onConfirm={confirmarResolver}
        loading={resolviendo}
        title="Resolver alerta"
        confirmLabel="Sí, resolver"
        variant="success"
        message={
          <>
            La alerta del producto <strong>{alertaResolver?.producto_nombre}</strong> se marcará
            como resuelta. Si el stock sigue por debajo del mínimo, se generará una nueva alerta en
            el próximo movimiento.
          </>
        }
      />
    </div>
  );
}
