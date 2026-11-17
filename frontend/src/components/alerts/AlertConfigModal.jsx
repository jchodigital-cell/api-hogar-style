/**
 * src/components/alerts/AlertConfigModal.jsx
 *
 * Modal para configurar el stock mínimo de un producto y activar la alerta.
 */

import { useEffect, useMemo, useState } from 'react';
import { BellRing, Save } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import FormField from '../ui/FormField';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Badge from '../ui/Badge';
import { useToast } from '../../context/ToastContext';
import { configurarAlerta } from '../../services/alertService';
import { obtenerMensajeError } from '../../config/api';
import { formatNumber, getStockStatus } from '../../utils/formatters';

/**
 * @param {object} props Propiedades.
 * @param {boolean} props.open Visibilidad.
 * @param {Function} props.onClose Cierre.
 * @param {Array<object>} props.productos Productos del inventario.
 * @param {string|number} [props.productoInicial] Producto preseleccionado.
 * @param {Function} props.onSaved Callback tras guardar.
 */
export default function AlertConfigModal({
  open,
  onClose,
  productos = [],
  productoInicial = '',
  onSaved
}) {
  const toast = useToast();
  const [form, setForm] = useState({ producto_id: '', stock_minimo: '' });
  const [error, setError] = useState('');
  const [errorApi, setErrorApi] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!open) return;

    const seleccionado = productos.find(
      (producto) => String(producto.id) === String(productoInicial)
    );

    setForm({
      producto_id: seleccionado ? String(seleccionado.id) : '',
      stock_minimo: seleccionado ? String(seleccionado.stock_minimo) : ''
    });
    setError('');
    setErrorApi('');
  }, [open, productoInicial, productos]);

  const producto = useMemo(
    () => productos.find((item) => String(item.id) === String(form.producto_id)),
    [productos, form.producto_id]
  );

  /** Cambia el producto y precarga su stock mínimo actual. */
  const manejarProducto = (event) => {
    const id = event.target.value;
    const seleccionado = productos.find((item) => String(item.id) === String(id));
    setForm({
      producto_id: id,
      stock_minimo: seleccionado ? String(seleccionado.stock_minimo) : ''
    });
    setError('');
    setErrorApi('');
  };

  /** Valida y guarda la configuración. */
  const manejarEnvio = async (event) => {
    event.preventDefault();
    setError('');
    setErrorApi('');

    if (!form.producto_id) {
      setError('Selecciona un producto.');
      return;
    }

    const minimo = Number(form.stock_minimo);
    if (Number.isNaN(minimo) || !Number.isInteger(minimo) || minimo < 0) {
      setError('El stock mínimo debe ser un número entero mayor o igual a cero.');
      return;
    }

    setGuardando(true);
    try {
      const respuesta = await configurarAlerta({
        producto_id: Number(form.producto_id),
        stock_minimo: minimo
      });

      toast.success(
        respuesta.datos?.alerta_creada
          ? 'Alerta configurada y activada porque el producto está bajo el mínimo.'
          : 'Stock mínimo actualizado correctamente.'
      );
      onSaved?.();
      onClose();
    } catch (err) {
      setErrorApi(obtenerMensajeError(err, 'No fue posible configurar la alerta.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={guardando ? () => {} : onClose}
      title="Configurar alerta de stock"
      subtitle="Define el umbral a partir del cual el producto requiere reposición."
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
            form="form-alerta"
            loading={guardando}
          >
            Guardar configuración
          </Button>
        </>
      }
    >
      {errorApi && (
        <div className="alert alert--danger" role="alert">
          {errorApi}
        </div>
      )}

      <form id="form-alerta" onSubmit={manejarEnvio} noValidate>
        <FormField label="Producto" htmlFor="alerta-producto" required error={!form.producto_id ? error : ''}>
          <Select id="alerta-producto" value={form.producto_id} onChange={manejarProducto}>
            <option value="">Selecciona un producto</option>
            {productos.map((item) => (
              <option key={item.id} value={item.id}>
                {item.codigo ? `${item.codigo} · ` : ''}
                {item.nombre}
              </option>
            ))}
          </Select>
        </FormField>

        {producto && (
          <div className="alert-product-info">
            <div>
              <strong>{producto.nombre}</strong>
              <span>{producto.categoria || 'Sin categoría'}</span>
            </div>
            <Badge
              tone={getStockStatus(producto.stock_actual, producto.stock_minimo) === 'bajo' ? 'danger' : 'success'}
              dot
            >
              Stock actual: {formatNumber(producto.stock_actual)}
            </Badge>
          </div>
        )}

        <FormField
          label="Stock mínimo"
          htmlFor="alerta-minimo"
          required
          error={error}
          hint="Se generará una alerta cuando el stock actual sea menor o igual a este valor."
        >
          <Input
            id="alerta-minimo"
            type="number"
            min="0"
            step="1"
            value={form.stock_minimo}
            onChange={(event) => {
              setForm((actual) => ({ ...actual, stock_minimo: event.target.value }));
              setError('');
            }}
            invalid={Boolean(error)}
            placeholder="Ej. 10"
          />
        </FormField>

        <div className="modal-note">
          <BellRing size={16} aria-hidden="true" />
          Las alertas también se generan automáticamente al registrar una salida que deje el
          producto en el mínimo.
        </div>
      </form>
    </Modal>
  );
}
