/**
 * src/pages/CategoriesPage.jsx
 *
 * Gestión de categorías calculadas a partir del campo `productos.categoria`.
 * Permite consultar indicadores, renombrar y eliminar categorías sin alterar
 * el modelo de datos original.
 */

import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Boxes,
  Download,
  Pencil,
  Plus,
  RefreshCw,
  Tags,
  Trash2,
  TriangleAlert,
  Wallet
} from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PERMISSIONS } from '../config/permissions';
import { listarCategorias, eliminarCategoria } from '../services/categoryService';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { exportarCsv } from '../utils/csv';
import { obtenerMensajeError } from '../config/api';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import SearchInput from '../components/ui/SearchInput';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Skeleton from '../components/ui/Skeleton';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import CategoryRenameModal from '../components/categories/CategoryRenameModal';

const CATEGORIA_SIN_ASIGNAR = 'Sin categoría';

export default function CategoriesPage() {
  const { can } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const { data, loading, error, reload } = useApiData(listarCategorias, []);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaEditar, setCategoriaEditar] = useState(null);
  const [categoriaEliminar, setCategoriaEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  useDocumentTitle('Categorías');

  const categorias = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    const lista = data?.datos || [];
    if (!termino) return lista;
    return lista.filter((categoria) => categoria.nombre.toLowerCase().includes(termino));
  }, [data, busqueda]);

  const totales = useMemo(
    () =>
      (data?.datos || []).reduce(
        (acumulado, categoria) => ({
          productos: acumulado.productos + Number(categoria.total_productos),
          stock: acumulado.stock + Number(categoria.total_stock),
          valor: acumulado.valor + Number(categoria.valor_inventario),
          bajoStock: acumulado.bajoStock + Number(categoria.productos_bajo_stock)
        }),
        { productos: 0, stock: 0, valor: 0, bajoStock: 0 }
      ),
    [data]
  );

  /** Confirma la eliminación de la categoría. */
  const confirmarEliminacion = async () => {
    if (!categoriaEliminar) return;

    setEliminando(true);
    try {
      const respuesta = await eliminarCategoria(categoriaEliminar.nombre);
      toast.success(
        `Categoría eliminada. ${respuesta.datos?.productos_actualizados ?? 0} producto(s) quedaron sin categoría.`
      );
      setCategoriaEliminar(null);
      reload();
    } catch (err) {
      toast.error(obtenerMensajeError(err, 'No fue posible eliminar la categoría.'));
    } finally {
      setEliminando(false);
    }
  };

  /** Exporta las categorías a CSV. */
  const exportar = () => {
    exportarCsv('categorias-hogar-style', [
      { header: 'Categoría', value: (c) => c.nombre },
      { header: 'Productos', value: (c) => c.total_productos },
      { header: 'Existencias', value: (c) => c.total_stock },
      { header: 'Valor inventario', value: (c) => Number(c.valor_inventario).toFixed(2) },
      { header: 'Bajo stock', value: (c) => c.productos_bajo_stock }
    ], categorias);
    toast.info('Se generó el archivo CSV de categorías.');
  };

  return (
    <div className="page">
      <PageHeader
        title="Gestión de categorías"
        subtitle="Organiza el catálogo y analiza la distribución del inventario."
        icon={Tags}
        actions={
          <>
            <Button variant="outline" icon={Download} onClick={exportar} disabled={categorias.length === 0}>
              Exportar
            </Button>
            <Button variant="outline" icon={RefreshCw} onClick={reload}>
              Actualizar
            </Button>
            {can(PERMISSIONS.PRODUCTS_CREATE) && (
              <Button
                variant="success"
                icon={Plus}
                onClick={() => navigate('/productos', { state: { openCreate: true } })}
              >
                Nueva categoría
              </Button>
            )}
          </>
        }
      />

      <div className="stat-grid stat-grid--compact">
        <article className="stat-card stat-card--primary">
          <div className="stat-card__top">
            <span className="stat-card__icon"><Tags size={20} /></span>
          </div>
          <p className="stat-card__label">Categorías activas</p>
          <p className="stat-card__value">{formatNumber(data?.datos?.length || 0)}</p>
          <p className="stat-card__hint">Agrupaciones con productos activos</p>
        </article>
        <article className="stat-card stat-card--info">
          <div className="stat-card__top">
            <span className="stat-card__icon"><Boxes size={20} /></span>
          </div>
          <p className="stat-card__label">Productos agrupados</p>
          <p className="stat-card__value">{formatNumber(totales.productos)}</p>
          <p className="stat-card__hint">{formatNumber(totales.stock)} unidades en total</p>
        </article>
        <article className="stat-card stat-card--success">
          <div className="stat-card__top">
            <span className="stat-card__icon"><Wallet size={20} /></span>
          </div>
          <p className="stat-card__label">Valor del inventario</p>
          <p className="stat-card__value">{formatCurrency(totales.valor)}</p>
          <p className="stat-card__hint">Suma de existencias por precio</p>
        </article>
        <article className={`stat-card stat-card--${totales.bajoStock > 0 ? 'danger' : 'success'}`}>
          <div className="stat-card__top">
            <span className="stat-card__icon"><TriangleAlert size={20} /></span>
          </div>
          <p className="stat-card__label">Productos bajo mínimo</p>
          <p className="stat-card__value">{formatNumber(totales.bajoStock)}</p>
          <p className="stat-card__hint">Requieren reposición</p>
        </article>
      </div>

      <Card noPadding>
        <div className="toolbar">
          <SearchInput
            value={busqueda}
            onChange={setBusqueda}
            placeholder="Buscar categoría..."
            ariaLabel="Buscar categorías"
          />
          <p className="toolbar__note">
            Las categorías se crean al asignarlas a un producto del catálogo.
          </p>
        </div>

        {loading ? (
          <div className="category-grid category-grid--loading">
            {Array.from({ length: 4 }).map((_, index) => (
              <div className="category-card" key={index}>
                <Skeleton lines={4} height="16px" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="card-pad">
            <ErrorState message={error} onRetry={reload} />
          </div>
        ) : categorias.length === 0 ? (
          <EmptyState
            icon={Tags}
            title="Sin categorías para mostrar"
            description={
              busqueda
                ? 'No hay coincidencias con la búsqueda.'
                : 'Registra productos con categoría para comenzar a organizar el catálogo.'
            }
            action={
              can(PERMISSIONS.PRODUCTS_CREATE) ? (
                <Button
                  variant="success"
                  icon={Plus}
                  onClick={() => navigate('/productos', { state: { openCreate: true } })}
                >
                  Registrar producto
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="category-grid">
            {categorias.map((categoria) => {
              const sinAsignar = categoria.nombre === CATEGORIA_SIN_ASIGNAR;

              return (
                <article className="category-card" key={categoria.nombre}>
                  <header className="category-card__header">
                    <span className="category-card__icon" aria-hidden="true">
                      <Tags size={20} />
                    </span>
                    <div className="category-card__title">
                      <h3>{categoria.nombre}</h3>
                      <span>{categoria.total_productos} producto(s)</span>
                    </div>
                    {categoria.productos_bajo_stock > 0 && (
                      <Badge tone="danger">{categoria.productos_bajo_stock} en alerta</Badge>
                    )}
                  </header>

                  <dl className="category-card__metrics">
                    <div>
                      <dt>Existencias</dt>
                      <dd>{formatNumber(categoria.total_stock)} uds.</dd>
                    </div>
                    <div>
                      <dt>Valor</dt>
                      <dd>{formatCurrency(categoria.valor_inventario)}</dd>
                    </div>
                  </dl>

                  <footer className="category-card__footer">
                    <Link
                      to={`/productos?categoria=${encodeURIComponent(categoria.nombre)}`}
                      className="text-link"
                    >
                      Ver productos <ArrowRight size={14} />
                    </Link>

                    {can(PERMISSIONS.CATEGORIES_MANAGE) && !sinAsignar && (
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => setCategoriaEditar(categoria)}
                          title="Renombrar categoría"
                          aria-label={`Renombrar ${categoria.nombre}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          onClick={() => setCategoriaEliminar(categoria)}
                          title="Eliminar categoría"
                          aria-label={`Eliminar ${categoria.nombre}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </Card>

      <CategoryRenameModal
        open={Boolean(categoriaEditar)}
        onClose={() => setCategoriaEditar(null)}
        categoria={categoriaEditar}
        onSaved={reload}
      />

      <ConfirmDialog
        open={Boolean(categoriaEliminar)}
        onClose={() => setCategoriaEliminar(null)}
        onConfirm={confirmarEliminacion}
        loading={eliminando}
        title="Eliminar categoría"
        confirmLabel="Sí, eliminar"
        message={
          <>
            La categoría <strong>{categoriaEliminar?.nombre}</strong> se quitará de{' '}
            <strong>{categoriaEliminar?.total_productos ?? 0}</strong> producto(s). Los productos
            permanecerán en el catálogo como <em>Sin categoría</em>.
          </>
        }
      />
    </div>
  );
}
