/**
 * src/components/products/ProductFormModal.jsx
 *
 * Formulario reutilizable para registrar y editar productos.
 * Valida los datos en el cliente y consume los endpoints reales de la API.
 */

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import FormField from '../ui/FormField';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import { useToast } from '../../context/ToastContext';
import { validarProducto } from '../../utils/validators';
import { obtenerMensajeError } from '../../config/api';
import { crearProducto, actualizarProducto } from '../../services/productService';

const VALORES_INICIALES = {
  codigo: '',
  nombre: '',
  descripcion: '',
  categoria: '',
  precio_unitario: '',
  stock_actual: '0',
  stock_minimo: '5'
};

const OPCION_NUEVA_CATEGORIA = '__nueva__';

/**
 * @param {object} props Propiedades.
 * @param {boolean} props.open Visibilidad.
 * @param {Function} props.onClose Cierre.
 * @param {object|null} props.producto Producto a editar (null para crear).
 * @param {Array<string>} props.categorias Categorías existentes.
 * @param {Function} props.onSaved Callback tras guardar.
 */
export default function ProductFormModal({ open, onClose, producto, categorias = [], onSaved }) {
  const toast = useToast();
  const esEdicion = Boolean(producto);

  const [form, setForm] = useState(VALORES_INICIALES);
  const [nuevaCategoria, setNuevaCategoria] = useState(false);
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Reinicia el formulario cada vez que se abre el modal.
  useEffect(() => {
    if (!open) return;

    if (producto) {
      setForm({
        codigo: producto.codigo || '',
        nombre: producto.nombre || '',
        descripcion: producto.descripcion || '',
        categoria: producto.categoria || '',
        precio_unitario: String(producto.precio_unitario ?? ''),
        stock_actual: String(producto.stock_actual ?? 0),
        stock_minimo: String(producto.stock_minimo ?? 5)
      });
      setNuevaCategoria(false);
    } else {
      setForm(VALORES_INICIALES);
      setNuevaCategoria(false);
    }

    setErrores({});
    setErrorApi('');
  }, [open, producto]);

  /**
   * Actualiza un campo y limpia su error asociado.
   *
   * @param {import('react').ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>} event Evento.
   */
  const manejarCambio = (event) => {
    const { name, value } = event.target;
    setForm((actual) => ({ ...actual, [name]: value }));
    setErrores((actuales) => ({ ...actuales, [name]: undefined }));
  };

  /** Selección de categoría, incluyendo la opción de crear una nueva. */
  const manejarCategoria = (event) => {
    const { value } = event.target;

    if (value === OPCION_NUEVA_CATEGORIA) {
      setNuevaCategoria(true);
      setForm((actual) => ({ ...actual, categoria: '' }));
      return;
    }

    setNuevaCategoria(false);
    setForm((actual) => ({ ...actual, categoria: value }));
  };

  /** Valida y envía el formulario. */
  const manejarEnvio = async (event) => {
    event.preventDefault();
    setErrorApi('');

    const erroresValidacion = validarProducto(form);
    setErrores(erroresValidacion);
    if (Object.keys(erroresValidacion).length > 0) return;

    const payload = {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      categoria: form.categoria.trim(),
      precio_unitario: Number(form.precio_unitario),
      stock_actual: Number(form.stock_actual),
      stock_minimo: Number(form.stock_minimo)
    };

    setGuardando(true);
    try {
      if (esEdicion) {
        // El código no se actualiza porque es el identificador comercial (SKU).
        const { codigo, ...cambios } = payload;
        await actualizarProducto(producto.id, cambios);
        toast.success(`El producto "${payload.nombre}" fue actualizado.`);
      } else {
        await crearProducto(payload);
        toast.success(`El producto "${payload.nombre}" fue registrado.`);
      }

      onSaved?.();
      onClose();
    } catch (error) {
      setErrorApi(obtenerMensajeError(error, 'No fue posible guardar el producto.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={guardando ? () => {} : onClose}
      title={esEdicion ? 'Editar producto' : 'Registrar producto'}
      subtitle={
        esEdicion
          ? 'Actualiza la información comercial y los niveles de stock.'
          : 'Agrega un nuevo artículo al catálogo de Hogar Style.'
      }
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={guardando}>
            Cancelar
          </Button>
          <Button
            variant="success"
            icon={Save}
            loading={guardando}
            type="submit"
            form="form-producto"
          >
            {esEdicion ? 'Guardar cambios' : 'Registrar producto'}
          </Button>
        </>
      }
    >
      {errorApi && (
        <div className="alert alert--danger" role="alert">
          {errorApi}
        </div>
      )}

      <form id="form-producto" className="form-grid" onSubmit={manejarEnvio} noValidate>
        <FormField label="Código (SKU)" htmlFor="codigo" required error={errores.codigo}>
          <Input
            id="codigo"
            name="codigo"
            value={form.codigo}
            onChange={manejarCambio}
            placeholder="Ej. PROD-010"
            invalid={Boolean(errores.codigo)}
            disabled={esEdicion}
            maxLength={50}
          />
        </FormField>

        <FormField label="Nombre del producto" htmlFor="nombre" required error={errores.nombre}>
          <Input
            id="nombre"
            name="nombre"
            value={form.nombre}
            onChange={manejarCambio}
            placeholder="Ej. Jabón líquido 750 ml"
            invalid={Boolean(errores.nombre)}
            maxLength={150}
          />
        </FormField>

        <FormField
          label="Categoría"
          htmlFor="categoria"
          required
          error={errores.categoria}
          hint="Las categorías se crean al asignarlas a un producto."
        >
          <Select
            id="categoria"
            name="categoria"
            value={nuevaCategoria ? OPCION_NUEVA_CATEGORIA : form.categoria}
            onChange={manejarCategoria}
            invalid={Boolean(errores.categoria)}
          >
            <option value="">Selecciona una categoría</option>
            {categorias.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
            <option value={OPCION_NUEVA_CATEGORIA}>+ Nueva categoría</option>
          </Select>
        </FormField>

        {nuevaCategoria && (
          <FormField label="Nombre de la nueva categoría" htmlFor="nueva-categoria" required error={errores.categoria}>
            <Input
              id="nueva-categoria"
              name="categoria"
              value={form.categoria}
              onChange={manejarCambio}
              placeholder="Ej. Aseo"
              invalid={Boolean(errores.categoria)}
              maxLength={100}
            />
          </FormField>
        )}

        <FormField
          label="Precio unitario"
          htmlFor="precio_unitario"
          required
          error={errores.precio_unitario}
        >
          <Input
            id="precio_unitario"
            name="precio_unitario"
            type="number"
            min="0"
            step="0.01"
            value={form.precio_unitario}
            onChange={manejarCambio}
            placeholder="0.00"
            invalid={Boolean(errores.precio_unitario)}
          />
        </FormField>

        <FormField
          label="Stock actual"
          htmlFor="stock_actual"
          required
          error={errores.stock_actual}
          hint={esEdicion ? 'Para movimientos use Entradas o Salidas.' : 'Existencias iniciales.'}
        >
          <Input
            id="stock_actual"
            name="stock_actual"
            type="number"
            min="0"
            step="1"
            value={form.stock_actual}
            onChange={manejarCambio}
            invalid={Boolean(errores.stock_actual)}
          />
        </FormField>

        <FormField
          label="Stock mínimo"
          htmlFor="stock_minimo"
          required
          error={errores.stock_minimo}
          hint="Genera alerta cuando el stock sea menor o igual a este valor."
        >
          <Input
            id="stock_minimo"
            name="stock_minimo"
            type="number"
            min="0"
            step="1"
            value={form.stock_minimo}
            onChange={manejarCambio}
            invalid={Boolean(errores.stock_minimo)}
          />
        </FormField>

        <FormField
          label="Descripción"
          htmlFor="descripcion"
          className="form-grid__full"
          hint="Información adicional del producto (opcional)."
        >
          <Textarea
            id="descripcion"
            name="descripcion"
            value={form.descripcion}
            onChange={manejarCambio}
            placeholder="Descripción detallada del producto"
            rows={3}
            maxLength={500}
          />
        </FormField>
      </form>
    </Modal>
  );
}
