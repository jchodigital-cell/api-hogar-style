/**
 * src/components/categories/CategoryRenameModal.jsx
 *
 * Modal para renombrar una categoría en todos los productos que la usan.
 */

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import FormField from '../ui/FormField';
import Input from '../ui/Input';
import { useToast } from '../../context/ToastContext';
import { renombrarCategoria } from '../../services/categoryService';
import { obtenerMensajeError } from '../../config/api';

/**
 * @param {object} props Propiedades.
 * @param {boolean} props.open Visibilidad.
 * @param {Function} props.onClose Cierre.
 * @param {{nombre: string, total_productos: number}|null} props.categoria Categoría a editar.
 * @param {Function} props.onSaved Callback tras guardar.
 */
export default function CategoryRenameModal({ open, onClose, categoria, onSaved }) {
  const toast = useToast();
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [errorApi, setErrorApi] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!open || !categoria) return;
    setNombre(categoria.nombre);
    setError('');
    setErrorApi('');
  }, [open, categoria]);

  /** Envía el nuevo nombre a la API. */
  const manejarEnvio = async (event) => {
    event.preventDefault();
    setError('');
    setErrorApi('');

    const valor = nombre.trim();
    if (!valor) {
      setError('El nombre de la categoría es obligatorio.');
      return;
    }
    if (valor === categoria?.nombre) {
      setError('El nuevo nombre debe ser diferente al actual.');
      return;
    }
    if (valor.length > 100) {
      setError('El nombre no puede superar los 100 caracteres.');
      return;
    }

    setGuardando(true);
    try {
      const respuesta = await renombrarCategoria(categoria.nombre, valor);
      toast.success(
        `Categoría actualizada en ${respuesta.datos?.productos_actualizados ?? 0} producto(s).`
      );
      onSaved?.();
      onClose();
    } catch (err) {
      setErrorApi(obtenerMensajeError(err, 'No fue posible actualizar la categoría.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={guardando ? () => {} : onClose}
      title="Renombrar categoría"
      subtitle="El cambio se aplicará a todos los productos asociados."
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={guardando}>
            Cancelar
          </Button>
          <Button
            variant="success"
            icon={Save}
            type="submit"
            form="form-categoria"
            loading={guardando}
          >
            Guardar cambios
          </Button>
        </>
      }
    >
      {errorApi && (
        <div className="alert alert--danger" role="alert">
          {errorApi}
        </div>
      )}

      <form id="form-categoria" onSubmit={manejarEnvio} noValidate>
        <FormField
          label="Nombre de la categoría"
          htmlFor="nombre-categoria"
          required
          error={error}
          hint={`Actualmente agrupa ${categoria?.total_productos ?? 0} producto(s).`}
        >
          <Input
            id="nombre-categoria"
            value={nombre}
            onChange={(event) => {
              setNombre(event.target.value);
              setError('');
            }}
            invalid={Boolean(error)}
            maxLength={100}
            placeholder="Ej. Limpieza"
          />
        </FormField>
      </form>
    </Modal>
  );
}
