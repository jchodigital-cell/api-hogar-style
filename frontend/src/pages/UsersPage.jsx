/**
 * src/pages/UsersPage.jsx
 *
 * Administración de usuarios y roles. Incluye creación, edición, activación
 * y desactivación de cuentas. Solo es accesible para administradores.
 */

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserX,
  Users
} from 'lucide-react';
import { useApiData } from '../hooks/useApiData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { USER_PAGE_SIZE, ROLE_LABELS } from '../config/constants';
import { listarUsuarios, actualizarUsuario, desactivarUsuario } from '../services/userService';
import { formatDate, formatNumber } from '../utils/formatters';
import { exportarCsv } from '../utils/csv';
import { obtenerMensajeError } from '../config/api';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import SearchInput from '../components/ui/SearchInput';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Skeleton from '../components/ui/Skeleton';
import Pagination from '../components/ui/Pagination';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import UserFormModal from '../components/users/UserFormModal';

const TONOS_ROL = {
  administrador: 'primary',
  vendedor: 'info',
  bodeguero: 'warning'
};

export default function UsersPage() {
  const { user: usuarioActual } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useApiData(listarUsuarios, []);

  const [busqueda, setBusqueda] = useState('');
  const [rolFiltro, setRolFiltro] = useState('todos');
  const [estadoFiltro, setEstadoFiltro] = useState('todos');
  const [pagina, setPagina] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [usuarioDesactivar, setUsuarioDesactivar] = useState(null);
  const [procesando, setProcesando] = useState(false);

  useDocumentTitle('Usuarios');

  const usuarios = data?.datos || [];

  const usuariosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return usuarios.filter((usuario) => {
      const coincideBusqueda =
        !termino ||
        usuario.nombre?.toLowerCase().includes(termino) ||
        usuario.email?.toLowerCase().includes(termino) ||
        usuario.usuario?.toLowerCase().includes(termino);
      const coincideRol = rolFiltro === 'todos' || usuario.rol === rolFiltro;
      const coincideEstado = estadoFiltro === 'todos' || usuario.estado === estadoFiltro;
      return coincideBusqueda && coincideRol && coincideEstado;
    });
  }, [usuarios, busqueda, rolFiltro, estadoFiltro]);

  const usuariosPagina = usuariosFiltrados.slice(
    (pagina - 1) * USER_PAGE_SIZE,
    pagina * USER_PAGE_SIZE
  );

  useEffect(() => {
    setPagina(1);
  }, [busqueda, rolFiltro, estadoFiltro]);

  const activos = usuarios.filter((usuario) => usuario.estado === 'activo').length;
  const administradores = usuarios.filter(
    (usuario) => usuario.rol === 'administrador' && usuario.estado === 'activo'
  ).length;

  /** Abre el modal para crear un usuario. */
  const abrirCrear = () => {
    setUsuarioEditar(null);
    setModalOpen(true);
  };

  /** Abre el modal para editar un usuario. */
  const abrirEditar = (usuario) => {
    setUsuarioEditar(usuario);
    setModalOpen(true);
  };

  /** Desactiva un usuario previa confirmación. */
  const confirmarDesactivacion = async () => {
    if (!usuarioDesactivar) return;

    setProcesando(true);
    try {
      await desactivarUsuario(usuarioDesactivar.id);
      toast.success(`El usuario "${usuarioDesactivar.nombre}" fue desactivado.`);
      setUsuarioDesactivar(null);
      reload();
    } catch (err) {
      toast.error(obtenerMensajeError(err, 'No fue posible desactivar el usuario.'));
    } finally {
      setProcesando(false);
    }
  };

  /** Reactiva una cuenta inactiva. */
  const reactivarUsuario = async (usuario) => {
    setProcesando(true);
    try {
      await actualizarUsuario(usuario.id, { estado: 'activo' });
      toast.success(`El usuario "${usuario.nombre}" fue reactivado.`);
      reload();
    } catch (err) {
      toast.error(obtenerMensajeError(err, 'No fue posible reactivar el usuario.'));
    } finally {
      setProcesando(false);
    }
  };

  /** Exporta la lista de usuarios filtrada. */
  const exportar = () => {
    exportarCsv('usuarios-hogar-style', [
      { header: 'Nombre', value: (u) => u.nombre },
      { header: 'Usuario', value: (u) => u.usuario },
      { header: 'Correo', value: (u) => u.email },
      { header: 'Rol', value: (u) => ROLE_LABELS[u.rol] || u.rol },
      { header: 'Estado', value: (u) => u.estado },
      { header: 'Fecha de creación', value: (u) => formatDate(u.fecha_creacion) }
    ], usuariosFiltrados);
    toast.info('Se exportó la lista de usuarios a CSV.');
  };

  return (
    <div className="page">
      <PageHeader
        title="Gestión de usuarios"
        subtitle="Administra las cuentas, los roles y el estado de acceso al sistema."
        icon={Users}
        actions={
          <>
            <Button variant="outline" icon={Download} onClick={exportar} disabled={usuariosFiltrados.length === 0}>
              Exportar
            </Button>
            <Button variant="outline" icon={RefreshCw} onClick={reload}>
              Actualizar
            </Button>
            <Button variant="success" icon={Plus} onClick={abrirCrear}>
              Crear usuario
            </Button>
          </>
        }
      />

      <div className="stat-grid stat-grid--compact">
        <article className="stat-card stat-card--primary">
          <div className="stat-card__top"><span className="stat-card__icon"><Users size={20} /></span></div>
          <p className="stat-card__label">Total usuarios</p>
          <p className="stat-card__value">{formatNumber(usuarios.length)}</p>
          <p className="stat-card__hint">Cuentas registradas</p>
        </article>
        <article className="stat-card stat-card--success">
          <div className="stat-card__top"><span className="stat-card__icon"><UserCheck size={20} /></span></div>
          <p className="stat-card__label">Usuarios activos</p>
          <p className="stat-card__value">{formatNumber(activos)}</p>
          <p className="stat-card__hint">Pueden iniciar sesión</p>
        </article>
        <article className="stat-card stat-card--info">
          <div className="stat-card__top"><span className="stat-card__icon"><ShieldCheck size={20} /></span></div>
          <p className="stat-card__label">Administradores</p>
          <p className="stat-card__value">{formatNumber(administradores)}</p>
          <p className="stat-card__hint">Acceso total al sistema</p>
        </article>
        <article className="stat-card stat-card--warning">
          <div className="stat-card__top"><span className="stat-card__icon"><UserX size={20} /></span></div>
          <p className="stat-card__label">Usuarios inactivos</p>
          <p className="stat-card__value">{formatNumber(usuarios.length - activos)}</p>
          <p className="stat-card__hint">Cuentas deshabilitadas</p>
        </article>
      </div>

      <Card noPadding>
        <div className="toolbar">
          <SearchInput
            value={busqueda}
            onChange={setBusqueda}
            placeholder="Buscar por nombre, usuario o correo..."
            ariaLabel="Buscar usuarios"
          />
          <div className="toolbar__filters">
            <Select
              aria-label="Filtrar por rol"
              value={rolFiltro}
              onChange={(event) => setRolFiltro(event.target.value)}
            >
              <option value="todos">Todos los roles</option>
              <option value="administrador">Administrador</option>
              <option value="vendedor">Vendedor</option>
              <option value="bodeguero">Bodeguero</option>
            </Select>
            <Select
              aria-label="Filtrar por estado"
              value={estadoFiltro}
              onChange={(event) => setEstadoFiltro(event.target.value)}
            >
              <option value="todos">Todos los estados</option>
              <option value="activo">Activos</option>
              <option value="inactivo">Inactivos</option>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="table-skeleton"><Skeleton lines={6} height="22px" /></div>
        ) : error ? (
          <div className="card-pad"><ErrorState message={error} onRetry={reload} /></div>
        ) : usuariosFiltrados.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Sin usuarios para mostrar"
            description="Cambia los filtros o crea una nueva cuenta de acceso."
            action={<Button variant="success" icon={Plus} onClick={abrirCrear}>Crear usuario</Button>}
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Correo electrónico</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th>Fecha de creación</th>
                    <th className="text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosPagina.map((usuario) => {
                    const esYo = Number(usuario.id) === Number(usuarioActual?.id);
                    return (
                      <tr key={usuario.id}>
                        <td data-label="Usuario">
                          <div className="user-cell">
                            <Avatar name={usuario.nombre} size="sm" />
                            <div>
                              <strong>
                                {usuario.nombre} {esYo && <span className="you-tag">(tú)</span>}
                              </strong>
                              <small>@{usuario.usuario}</small>
                            </div>
                          </div>
                        </td>
                        <td data-label="Correo">{usuario.email}</td>
                        <td data-label="Rol">
                          <Badge tone={TONOS_ROL[usuario.rol] || 'neutral'}>
                            {ROLE_LABELS[usuario.rol] || usuario.rol}
                          </Badge>
                        </td>
                        <td data-label="Estado">
                          <Badge tone={usuario.estado === 'activo' ? 'success' : 'neutral'} dot>
                            {usuario.estado === 'activo' ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </td>
                        <td data-label="Fecha de creación">{formatDate(usuario.fecha_creacion)}</td>
                        <td data-label="Acciones" className="text-right">
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => abrirEditar(usuario)}
                              title="Editar usuario"
                              aria-label={`Editar ${usuario.nombre}`}
                            >
                              <Pencil size={16} />
                            </button>
                            {usuario.estado === 'activo' ? (
                              <button
                                type="button"
                                className="icon-btn icon-btn--danger"
                                onClick={() => setUsuarioDesactivar(usuario)}
                                disabled={esYo}
                                title={esYo ? 'No puedes desactivar tu propia cuenta' : 'Desactivar usuario'}
                                aria-label={`Desactivar ${usuario.nombre}`}
                              >
                                <UserX size={16} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="icon-btn icon-btn--success"
                                onClick={() => reactivarUsuario(usuario)}
                                disabled={procesando}
                                title="Reactivar usuario"
                                aria-label={`Reactivar ${usuario.nombre}`}
                              >
                                <CheckCircle2 size={16} />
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
              totalPages={Math.ceil(usuariosFiltrados.length / USER_PAGE_SIZE)}
              totalItems={usuariosFiltrados.length}
              pageSize={USER_PAGE_SIZE}
              onChange={setPagina}
            />
          </>
        )}
      </Card>

      <UserFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        usuario={usuarioEditar}
        usuarioActualId={usuarioActual?.id}
        onSaved={reload}
      />

      <ConfirmDialog
        open={Boolean(usuarioDesactivar)}
        onClose={() => setUsuarioDesactivar(null)}
        onConfirm={confirmarDesactivacion}
        loading={procesando}
        title="Desactivar usuario"
        confirmLabel="Sí, desactivar"
        message={
          <>
            La cuenta de <strong>{usuarioDesactivar?.nombre}</strong> quedará inactiva y no podrá
            iniciar sesión. Los movimientos históricos se conservan.
          </>
        }
      />
    </div>
  );
}
