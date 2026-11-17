/**
 * src/components/users/UserFormModal.jsx
 *
 * Formulario para crear y editar usuarios del sistema. Solo se muestra a
 * usuarios con permiso de administración.
 */

import { useEffect, useState } from 'react';
import { Eye, EyeOff, Save } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import FormField from '../ui/FormField';
import Input from '../ui/Input';
import Select from '../ui/Select';
import { useToast } from '../../context/ToastContext';
import { validarUsuario } from '../../utils/validators';
import { obtenerMensajeError } from '../../config/api';
import { ROLE_DESCRIPTIONS, ROLE_LABELS, ROLES } from '../../config/constants';
import { crearUsuario, actualizarUsuario } from '../../services/userService';

const VALORES_INICIALES = {
  nombre: '',
  email: '',
  usuario: '',
  password: '',
  rol: ROLES.VENDEDOR,
  estado: 'activo'
};

/**
 * @param {object} props Propiedades.
 * @param {boolean} props.open Visibilidad.
 * @param {Function} props.onClose Cierre.
 * @param {object|null} props.usuario Usuario a editar.
 * @param {number} props.usuarioActualId Id del administrador autenticado.
 * @param {Function} props.onSaved Callback tras guardar.
 */
export default function UserFormModal({
  open,
  onClose,
  usuario,
  usuarioActualId,
  onSaved
}) {
  const toast = useToast();
  const esEdicion = Boolean(usuario);
  const esMismoUsuario = esEdicion && Number(usuario.id) === Number(usuarioActualId);

  const [form, setForm] = useState(VALORES_INICIALES);
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (usuario) {
      setForm({
        nombre: usuario.nombre || '',
        email: usuario.email || '',
        usuario: usuario.usuario || '',
        password: '',
        rol: usuario.rol || ROLES.VENDEDOR,
        estado: usuario.estado || 'activo'
      });
    } else {
      setForm(VALORES_INICIALES);
    }

    setErrores({});
    setErrorApi('');
    setMostrarPassword(false);
  }, [open, usuario]);

  /** Actualiza un campo y limpia su error. */
  const manejarCambio = (event) => {
    const { name, value } = event.target;
    setForm((actual) => ({ ...actual, [name]: value }));
    setErrores((actuales) => ({ ...actuales, [name]: undefined }));
    setErrorApi('');
  };

  /** Valida y guarda el usuario. */
  const manejarEnvio = async (event) => {
    event.preventDefault();
    setErrorApi('');

    const erroresValidacion = validarUsuario(form, { esEdicion });
    setErrores(erroresValidacion);
    if (Object.keys(erroresValidacion).length > 0) return;

    setGuardando(true);
    try {
      if (esEdicion) {
        const cambios = {
          nombre: form.nombre.trim(),
          email: form.email.trim(),
          rol: form.rol,
          estado: form.estado
        };
        if (form.password) cambios.password = form.password;

        await actualizarUsuario(usuario.id, cambios);
        toast.success(`El usuario "${form.nombre}" fue actualizado.`);
      } else {
        await crearUsuario({
          nombre: form.nombre.trim(),
          email: form.email.trim(),
          usuario: form.usuario.trim(),
          password: form.password,
          rol: form.rol
        });
        toast.success(`El usuario "${form.nombre}" fue creado con rol ${ROLE_LABELS[form.rol]}.`);
      }

      onSaved?.();
      onClose();
    } catch (error) {
      setErrorApi(obtenerMensajeError(error, 'No fue posible guardar el usuario.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={guardando ? () => {} : onClose}
      title={esEdicion ? 'Editar usuario' : 'Crear usuario'}
      subtitle={
        esEdicion
          ? 'Actualiza los datos, el rol y el estado de la cuenta.'
          : 'Registra una nueva cuenta de acceso al sistema.'
      }
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={guardando}>
            Cancelar
          </Button>
          <Button
            variant="success"
            icon={Save}
            type="submit"
            form="form-usuario"
            loading={guardando}
          >
            {esEdicion ? 'Guardar cambios' : 'Crear usuario'}
          </Button>
        </>
      }
    >
      {errorApi && (
        <div className="alert alert--danger" role="alert">
          {errorApi}
        </div>
      )}

      {esMismoUsuario && (
        <div className="alert alert--info" role="status">
          Estás editando tu propia cuenta. Por seguridad no puedes desactivarla ni cambiar tu rol.
        </div>
      )}

      <form id="form-usuario" className="form-grid" onSubmit={manejarEnvio} noValidate>
        <FormField label="Nombre completo" htmlFor="usuario-nombre" required error={errores.nombre}>
          <Input
            id="usuario-nombre"
            name="nombre"
            value={form.nombre}
            onChange={manejarCambio}
            invalid={Boolean(errores.nombre)}
            placeholder="Ej. Juan Pérez"
            maxLength={100}
          />
        </FormField>

        <FormField label="Correo electrónico" htmlFor="usuario-email" required error={errores.email}>
          <Input
            id="usuario-email"
            name="email"
            type="email"
            value={form.email}
            onChange={manejarCambio}
            invalid={Boolean(errores.email)}
            placeholder="correo@hogarstyle.com"
            maxLength={150}
          />
        </FormField>

        <FormField
          label="Nombre de usuario"
          htmlFor="usuario-login"
          required={!esEdicion}
          error={errores.usuario}
          hint={esEdicion ? 'El nombre de usuario no se puede modificar.' : 'Se usará para iniciar sesión.'}
        >
          <Input
            id="usuario-login"
            name="usuario"
            value={form.usuario}
            onChange={manejarCambio}
            invalid={Boolean(errores.usuario)}
            placeholder="Ej. juanp"
            maxLength={50}
            disabled={esEdicion}
          />
        </FormField>

        <FormField
          label={esEdicion ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          htmlFor="usuario-password"
          required={!esEdicion}
          error={errores.password}
          hint={esEdicion ? 'Déjala vacía para conservar la contraseña actual.' : 'Mínimo 6 caracteres.'}
        >
          <div className="input-wrap input-wrap--action">
            <input
              id="usuario-password"
              name="password"
              type={mostrarPassword ? 'text' : 'password'}
              className={`input ${errores.password ? 'is-invalid' : ''}`.trim()}
              value={form.password}
              onChange={manejarCambio}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="input-wrap__action"
              onClick={() => setMostrarPassword((visible) => !visible)}
              aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {mostrarPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </FormField>

        <FormField
          label="Rol"
          htmlFor="usuario-rol"
          required
          error={errores.rol}
          hint={ROLE_DESCRIPTIONS[form.rol]}
        >
          <Select
            id="usuario-rol"
            name="rol"
            value={form.rol}
            onChange={manejarCambio}
            invalid={Boolean(errores.rol)}
            disabled={esMismoUsuario}
          >
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        </FormField>

        {esEdicion && (
          <FormField label="Estado" htmlFor="usuario-estado" required hint="Los usuarios inactivos no pueden iniciar sesión.">
            <Select
              id="usuario-estado"
              name="estado"
              value={form.estado}
              onChange={manejarCambio}
              disabled={esMismoUsuario}
            >
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </Select>
          </FormField>
        )}
      </form>
    </Modal>
  );
}
