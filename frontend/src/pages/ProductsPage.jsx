/**
 * src/pages/ProductsPage.jsx
 *
 * Gestión completa del catálogo de productos: consulta, búsqueda, filtros,
 * registro, edición y eliminación lógica. Consume la API REST existente.
 */

import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Download,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  TriangleAlert
} from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import { useDebounce } from '../hooks/useDebounce';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PERMISSIONS } from '../config/permissions';
import { PRODUCT_PAGE_SIZE } from '../config/constants';
import { listarProductos, eliminarProducto } from '../services/productService';
import { listarCategorias } from '../services/categoryService';
import { formatCurrency, formatNumber, getStockStatus, truncate } from '../utils/formatters';
import { exportarCsv } from '../utils/csv';
import { obtenerMensajeError } from '../config/api';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import SearchInput from '../components/ui/SearchInput';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Pagination from '../components/ui/Pagination';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Skeleton from '../components/ui/Skeleton';
import ProductFormModal from '../components/products/ProductFormModal';

/**
 * Carga productos y categorías en una sola operación.
 *
 * @returns {Promise<{productos: Array, categorias: Array<string>}>} Datos.
 */
async function cargarCatalogo() {
  const [productos, categorias] = await Promise.all([listarProductos(), listarCategorias()]);
  return {
    productos: productos.datos || [],
    categorias: (categorias.datos || []).map((categoria) => categoria.nombre)
  };
}

export default function ProductsPage() {
  const { can } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { data, loading, error, reload } = useApiData(cargarCatalogo, []);

  const [busqueda, setBusqueda] = useState('');
  const busquedaDebounced = useDebounce(busqueda);
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas');
  const [stockFiltro, setStockFiltro] = useState('todos');
  const [orden, setOrden] = useState('nombre-asc');
  const [pagina, setPagina] = useState(1);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);
  const [productoEliminar, setProductoEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  useDocumentTitle('Productos');

  // Permite abrir el formulario desde accesos rápidos del dashboard/categorías.
  useEffect(() => {
    if (location.state?.openCreate) {
      setProductoEditar(null);
      setModalAbierto(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  // Permite llegar desde una categoría con el filtro preseleccionado.
  useEffect(() => {
    const categoria = searchParams.get('categoria');
    if (categoria) setCategoriaFiltro(categoria);
  }, [searchParams]);

  const productos = data?.productos || [];
  const categorias = data?.categorias || [];

  /** Aplica búsqueda, filtros y ordenamiento. */
  const productosFiltrados = useMemo(() => {
    const termino = busquedaDebounced.trim().toLowerCase();

    const filtrados = productos.filter((producto) => {
      const coincideBusqueda =
        !termino ||
        producto.nombre?.toLowerCase().includes(termino) ||
        producto.codigo?.toLowerCase().includes(termino) ||
        producto.categoria?.toLowerCase().includes(termino);

      const coincideCategoria =
        categoriaFiltro === 'todas' || (producto.categoria || 'Sin categoría') === categoriaFiltro;

      const estado = getStockStatus(producto.stock_actual, producto.stock_minimo);
      const coincideStock =
        stockFiltro === 'todos' ||
        (stockFiltro === 'bajo' && estado === 'bajo') ||
        (stockFiltro === 'ok' && estado === 'ok');

      return coincideBusqueda && coincideCategoria && coincideStock;
    });

    const [campo, direccion] = orden.split('-');
    const factor = direccion === 'asc' ? 1 : -1;

    return [...filtrados].sort((a, b) => {
      if (campo === 'precio') {
        return (Number(a.precio_unitario) - Number(b.precio_unitario)) * factor;
      }
      if (campo === 'stock') {
        return (Number(a.stock_actual) - Number(b.stock_actual)) * factor;
      }
      return String(a.nombre).localeCompare(String(b.nombre), 'es') * factor;
    });
  }, [productos, busquedaDebounced, categoriaFiltro, stockFiltro, orden]);

  const totalPaginas = Math.ceil(productosFiltrados.length / PRODUCT_PAGE_SIZE);
  const productosPagina = productosFiltrados.slice(
    (pagina - 1) * PRODUCT_PAGE_SIZE,
    pagina * PRODUCT_PAGE_SIZE
  );

  // Reinicia la página al cambiar cualquier filtro.
  useEffect(() => {
    setPagina(1);
  }, [busquedaDebounced, categoriaFiltro, stockFiltro, orden]);

  const bajoStock = productos.filter(
    (producto) => getStockStatus(producto.stock_actual, producto.stock_minimo) === 'bajo'
  ).length;

  /** Abre el formulario para crear un producto. */
  const abrirCrear = () => {
    setProductoEditar(null);
    setModalAbierto(true);
  };

  /**
   * Abre el formulario para editar.
   *
   * @param {object} producto Producto seleccionado.
   */
  const abrirEditar = (producto) => {
    setProductoEditar(producto);
    setModalAbierto(true);
  };

  /** Confirma la eliminación lógica del producto. */
  const confirmarEliminacion = async () => {
    if (!productoEliminar) return;

    setEliminando(true);
    try {
      await eliminarProducto(productoEliminar.id);
      toast.success(`El producto "${productoEliminar.nombre}" fue desactivado del catálogo.`);
      setProductoEliminar(null);
      reload();
    } catch (err) {
      toast.error(obtenerMensajeError(err, 'No fue posible eliminar el producto.'));
    } finally {
      setEliminando(false);
    }
  };

  /** Exporta el listado filtrado a CSV. */
  const exportar = () => {
    exportarCsv('productos-hogar-style', [
      { header: 'Código', value: (p) => p.codigo },
      { header: 'Producto', value: (p) => p.nombre },
      { header: 'Categoría', value: (p) => p.categoria || 'Sin categoría' },
      { header: 'Precio unitario', value: (p) => Number(p.precio_unitario).toFixed(2) },
      { header: 'Stock actual', value: (p) => p.stock_actual },
      { header: 'Stock mínimo', value: (p) => p.stock_minimo },
      {
        header: 'Estado stock',
        value: (p) => (getStockStatus(p.stock_actual, p.stock_minimo) === 'bajo' ? 'Bajo mínimo' : 'OK')
      }
    ], productosFiltrados);
    toast.info('Se generó el archivo CSV con los productos filtrados.');
  };

  return (
    <div className="page">
      <PageHeader
        title="Gestión de productos"
        subtitle="Administra el catálogo, precios y niveles de inventario."
        icon={Package}
        actions={
          <>
            <Button variant="outline" icon={Download} onClick={exportar} disabled={productosFiltrados.length === 0}>
              Exportar CSV
            </Button>
            <Button variant="outline" icon={RefreshCw} onClick={reload}>
              Actualizar
            </Button>
            {can(PERMISSIONS.PRODUCTS_CREATE) && (
              <Button variant="success" icon={Plus} onClick={abrirCrear}>
                Nuevo producto
              </Button>
            )}
          </>
        }
      />

      <div className="summary-strip">
        <div className="summary-strip__item">
          <span>Total productos</span>
          <strong>{formatNumber(productos.length)}</strong>
        </div>
        <div className="summary-strip__item">
          <span>Categorías</span>
          <strong>{formatNumber(categorias.length)}</strong>
        </div>
        <div className={`summary-strip__item ${bajoStock > 0 ? 'is-danger' : ''}`.trim()}>
          <span>Bajo stock mínimo</span>
          <strong>{formatNumber(bajoStock)}</strong>
        </div>
        <div className="summary-strip__item">
          <span>Valor del catálogo</span>
          <strong>
            {formatCurrency(
              productos.reduce(
                (total, producto) =>
                  total + Number(producto.precio_unitario) * Number(producto.stock_actual),
                0
              )
            )}
          </strong>
        </div>
      </div>

      <Card noPadding>
        <div className="toolbar">
          <SearchInput
            value={busqueda}
            onChange={setBusqueda}
            placeholder="Buscar por nombre, código o categoría..."
            ariaLabel="Buscar productos"
          />

          <div className="toolbar__filters">
            <Select
              aria-label="Filtrar por categoría"
              value={categoriaFiltro}
              onChange={(event) => setCategoriaFiltro(event.target.value)}
            >
              <option value="todas">Todas las categorías</option>
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filtrar por estado de stock"
              value={stockFiltro}
              onChange={(event) => setStockFiltro(event.target.value)}
            >
              <option value="todos">Todo el stock</option>
              <option value="bajo">Bajo mínimo</option>
              <option value="ok">Stock disponible</option>
            </Select>

            <Select
              aria-label="Ordenar productos"
              value={orden}
              onChange={(event) => setOrden(event.target.value)}
            >
              <option value="nombre-asc">Nombre (A–Z)</option>
              <option value="nombre-desc">Nombre (Z–A)</option>
              <option value="stock-asc">Menor stock</option>
              <option value="stock-desc">Mayor stock</option>
              <option value="precio-asc">Menor precio</option>
              <option value="precio-desc">Mayor precio</option>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="table-skeleton">
            <Skeleton lines={6} height="22px" />
          </div>
        ) : error ? (
          <div className="card-pad">
            <ErrorState message={error} onRetry={reload} />
          </div>
        ) : productosFiltrados.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No se encontraron productos"
            description={
              productos.length === 0
                ? 'Aún no hay productos registrados en el catálogo.'
                : 'Prueba cambiando la búsqueda o los filtros aplicados.'
            }
            action={
              can(PERMISSIONS.PRODUCTS_CREATE) && productos.length === 0 ? (
                <Button variant="success" icon={Plus} onClick={abrirCrear}>
                  Registrar primer producto
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Código</th>
                    <th scope="col">Producto</th>
                    <th scope="col">Categoría</th>
                    <th scope="col" className="text-right">Precio</th>
                    <th scope="col" className="text-center">Stock</th>
                    <th scope="col">Estado</th>
                    <th scope="col" className="text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productosPagina.map((producto) => {
                    const estado = getStockStatus(producto.stock_actual, producto.stock_minimo);

                    return (
                      <tr key={producto.id}>
                        <td data-label="Código">
                          <span className="product-code">{producto.codigo || '—'}</span>
                        </td>
                        <td data-label="Producto">
                          <div className="product-cell">
                            <span className="product-cell__avatar" aria-hidden="true">
                              {producto.nombre?.charAt(0).toUpperCase()}
                            </span>
                            <div>
                              <strong>{producto.nombre}</strong>
                              <small>{truncate(producto.descripcion || 'Sin descripción', 60)}</small>
                            </div>
                          </div>
                        </td>
                        <td data-label="Categoría">
                          <Badge tone="neutral">{producto.categoria || 'Sin categoría'}</Badge>
                        </td>
                        <td data-label="Precio" className="text-right">
                          {formatCurrency(producto.precio_unitario)}
                        </td>
                        <td data-label="Stock" className="text-center">
                          <div className="stock-cell">
                            <strong className={estado === 'bajo' ? 'text-danger' : ''}>
                              {formatNumber(producto.stock_actual)}
                            </strong>
                            <small>mín. {formatNumber(producto.stock_minimo)}</small>
                          </div>
                        </td>
                        <td data-label="Estado">
                          {estado === 'bajo' ? (
                            <Badge tone="danger" dot>
                              Bajo mínimo
                            </Badge>
                          ) : (
                            <Badge tone="success" dot>
                              Disponible
                            </Badge>
                          )}
                        </td>
                        <td data-label="Acciones" className="text-right">
                          <div className="action-buttons">
                            {can(PERMISSIONS.PRODUCTS_EDIT) && (
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => abrirEditar(producto)}
                                title="Editar producto"
                                aria-label={`Editar ${producto.nombre}`}
                              >
                                <Pencil size={16} />
                              </button>
                            )}
                            {can(PERMISSIONS.PRODUCTS_DELETE) && (
                              <button
                                type="button"
                                className="icon-btn icon-btn--danger"
                                onClick={() => setProductoEliminar(producto)}
                                title="Desactivar producto"
                                aria-label={`Desactivar ${producto.nombre}`}
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              page={pagina}
              totalPages={totalPaginas}
              totalItems={productosFiltrados.length}
              pageSize={PRODUCT_PAGE_SIZE}
              onChange={setPagina}
            />
          </>
        )}
      </Card>

      {bajoStock > 0 && (
        <div className="alert alert--warning" role="status">
          <TriangleAlert size={18} aria-hidden="true" />
          <span>
            Hay <strong>{bajoStock}</strong> producto(s) por debajo del stock mínimo. Revisa el módulo de{' '}
            <Link to="/alertas">alertas</Link> para programar la reposición.
          </span>
        </div>
      )}

      <ProductFormModal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        producto={productoEditar}
        categorias={categorias}
        onSaved={reload}
      />

      <ConfirmDialog
        open={Boolean(productoEliminar)}
        onClose={() => setProductoEliminar(null)}
        onConfirm={confirmarEliminacion}
        loading={eliminando}
        title="Desactivar producto"
        confirmLabel="Sí, desactivar"
        message={
          <>
            El producto <strong>{productoEliminar?.nombre}</strong> dejará de aparecer en el catálogo
            y en los listados de inventario. Los movimientos históricos se conservan.
          </>
        }
      />
    </div>
  );
}
