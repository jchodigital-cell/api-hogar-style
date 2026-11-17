/**
 * src/components/inventory/MovementForm.jsx
 *
 * Formulario reutilizable para registrar entradas y salidas de inventario.
 * Incluye validaciones, vista previa del nuevo stock, confirmación y manejo
 * de errores del backend (por ejemplo, stock insuficiente).
 */

import { useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, CheckCircle2, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FormField from '../ui/FormField';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import ConfirmDialog from '../ui/ConfirmDialog';
import { validarMovimiento } from '../../utils/validators';
import { formatCurrency, formatNumber, getStockStatus } from '../../utils/formatters';
import { MOTIVOS_ENTRADA, MOTIVOS_SALIDA } from '../../config/constants';
import { obtenerMensajeError } from '../../config/api';
import { registrarEntrada, registrarSalida } from '../../services/inventoryService';

/**
 * @param {object} props Propiedades.
 * @param {'entrada'|'salida'} props.tipo Tipo de movimiento.
 * @param {Array<object>} props.productos Productos disponibles.
 * @param {string} [props.productoInicial] Id preseleccionado desde la URL.
 * @param {Function} [props.onSuccess] Callback tras registrar el movimiento.
 */
export default function MovementForm({ tipo, productos, productoInicial = '', onSuccess }) {
  const { user } = useAuth();
  const toast = useToast();
  const esEntrada = tipo === 'entrada';

  const [form, setForm] = useState({
    producto_id: productoInicial,
    cantidad: '',
    motivo: ''
  });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [resultado, setResultado] = useState(null);

  const motivos = esEntrada ? MOTIVOS_ENTRADA : MOTIVOS_SALIDA;

  useEffect(() => {
    if (productoInicial) {
      setForm((actual) => ({ ...actual, producto_id: productoInicial }));
    }
  }, [productoInicial]);

  const producto = useMemo(
    () => productos.find((item) => String(item.id) === String(form.producto_id)),
    [productos, form.producto_id]
  );

  const cantidad = Number(form.cantidad) || 0;
  const nuevoStock = producto
    ? esEntrada
      ? Number(producto.stock_actual) + cantidad
      : Number(producto.stock_actual) - cantidad
    : null;

  const stockInsuficiente =
    !esEntrada && producto && cantidad > Number(producto.stock_actual);

  /** Actualiza un campo y limpia su error. */
  const manejarCambio = (event) => {
    const { name, value } = event.target;
    setForm((actual) => ({ ...actual, [name]: value }));
    setErrores((actuales) => ({ ...actuales, [name]: undefined }));
    setErrorApi('');
    setResultado(null);
  };

  /** Valida el formulario y abre la confirmación. */
  const solicitarConfirmacion = (event) => {
    event.preventDefault();
    setErrorApi('');
    setResultado(null);

    const erroresValidacion = validarMovimiento(form, producto, tipo);
    setErrores(erroresValidacion);
    if (Object.keys(erroresValidacion).length > 0) return;

    setConfirmOpen(true);
  };

  /** Ejecuta el registro del movimiento contra la API. */
  const confirmarMovimiento = async () => {
    setGuardando(true);
    setErrorApi('');

    const payload = {
      producto_id: Number(form.producto_id),
      cantidad: Number(form.cantidad),
      motivo: form.motivo.trim(),
      usuario_id: user?.id
    };

    try {
      const respuesta = esEntrada
        ? await registrarEntrada(payload)
        : await registrarSalida(payload);

      setResultado(respuesta.datos);
      toast.success(
        `${esEntrada ? 'Entrada' : 'Salida'} registrada. Nuevo stock: ${respuesta.datos?.nuevo_stock} unidades.`
      );
      setConfirmOpen(false);
      setForm({ producto_id: form.producto_id, cantidad: '', motivo: '' });
      onSuccess?.();
    } catch (error) {
      setConfirmOpen(false);
      setErrorApi(obtenerMensajeError(error, 'No fue posible registrar el movimiento.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <form className="movement-form" onSubmit={solicitarConfirmacion} noValidate>
        {errorApi && (
          <div className="alert alert--danger" role="alert">
            {errorApi}
          </div>
        )}

        {resultado && (
          <div className="alert alert--success" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>
              Movimiento registrado correctamente. El nuevo stock de{' '}
              <strong>{resultado.nombre}</strong> es de{' '}
              <strong>{formatNumber(resultado.nuevo_stock)} unidades</strong>.
            </span>
          </div>
        )}

        <FormField
          label="Producto"
          htmlFor="producto_id"
          required
          error={errores.producto_id}
          hint="Selecciona el artículo que deseas mover del inventario."
        >
          <Select
            id="producto_id"
            name="producto_id"
            value={form.producto_id}
            onChange={manejarCambio}
            invalid={Boolean(errores.producto_id)}
          >
            <option value="">Selecciona un producto</option>
            {productos.map((item) => (
              <option
                key={item.id}
                value={item.id}
                disabled={!esEntrada && Number(item.stock_actual) === 0}
              >
                {item.codigo ? `${item.codigo} · ` : ''}
                {item.nombre} — Stock: {item.stock_actual}
              </option>
            ))}
          </Select>
        </FormField>

        {producto && (
          <div className="product-preview">
            <div className="product-preview__header">
              <div>
                <span className="product-preview__code">{producto.codigo}</span>
                <h3>{producto.nombre}</h3>
                <p>{producto.categoria || 'Sin categoría'}</p>
              </div>
              <Badge
                tone={getStockStatus(producto.stock_actual, producto.stock_minimo) === 'bajo' ? 'danger' : 'success'}
                dot
              >
                {getStockStatus(producto.stock_actual, producto.stock_minimo) === 'bajo'
                  ? 'Bajo mínimo'
                  : 'Disponible'}
              </Badge>
            </div>
            <dl className="product-preview__grid">
              <div>
                <dt>Stock actual</dt>
                <dd>{formatNumber(producto.stock_actual)}</dd>
              </div>
              <div>
                <dt>Stock mínimo</dt>
                <dd>{formatNumber(producto.stock_minimo)}</dd>
              </div>
              <div>
                <dt>Precio unitario</dt>
                <dd>{formatCurrency(producto.precio_unitario)}</dd>
              </div>
            </dl>
          </div>
        )}

        <div className="form-grid">
          <FormField
            label="Cantidad"
            htmlFor="cantidad"
            required
            error={errores.cantidad}
            hint="Debe ser un número entero mayor que cero."
          >
            <Input
              id="cantidad"
              name="cantidad"
              type="number"
              min="1"
              step="1"
              value={form.cantidad}
              onChange={manejarCambio}
              invalid={Boolean(errores.cantidad)}
              placeholder="0"
            />
          </FormField>

          <FormField
            label="Motivo"
            htmlFor="motivo"
            required
            error={errores.motivo}
            hint="Puedes seleccionar un motivo frecuente o escribir uno propio."
          >
            <Input
              id="motivo"
              name="motivo"
              list={`motivos-${tipo}`}
              value={form.motivo}
              onChange={manejarCambio}
              invalid={Boolean(errores.motivo)}
              placeholder={esEntrada ? 'Compra al proveedor' : 'Venta a cliente'}
              maxLength={200}
            />
            <datalist id={`motivos-${tipo}`}>
              {motivos.map((motivo) => (
                <option key={motivo} value={motivo} />
              ))}
            </datalist>
          </FormField>
        </div>

        {producto && cantidad > 0 && (
          <div className={`movement-summary ${stockInsuficiente ? 'is-danger' : ''}`.trim()}>
            <span className={`movement-summary__icon ${esEntrada ? 'is-success' : 'is-danger'}`}>
              {esEntrada ? <ArrowDownToLine size={18} /> : <ArrowUpFromLine size={18} />}
            </span>
            <div>
              <strong>
                {esEntrada ? 'Entrada' : 'Salida'} de {formatNumber(cantidad)} unidades
              </strong>
              <p>
                Stock actual: {formatNumber(producto.stock_actual)} → Nuevo stock:{' '}
                <strong>{formatNumber(Math.max(nuevoStock, 0))}</strong>
              </p>
            </div>
            {stockInsuficiente && (
              <Badge tone="danger">
                Faltan {formatNumber(cantidad - Number(producto.stock_actual))} unidades
              </Badge>
            )}
          </div>
        )}

        <div className="movement-form__actions">
          <Button
            type="submit"
            variant={esEntrada ? 'success' : 'danger'}
            size="lg"
            icon={esEntrada ? ArrowDownToLine : ArrowUpFromLine}
          >
            {esEntrada ? 'Registrar entrada' : 'Registrar salida'}
          </Button>
          <p className="movement-form__note">
            <Info size={14} aria-hidden="true" />
            El stock se actualiza automáticamente y el movimiento queda en el historial.
          </p>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmarMovimiento}
        loading={guardando}
        title={esEntrada ? 'Confirmar entrada de inventario' : 'Confirmar salida de inventario'}
        confirmLabel={esEntrada ? 'Sí, registrar entrada' : 'Sí, registrar salida'}
        variant={esEntrada ? 'success' : 'danger'}
        message={
          <>
            Se registrará una <strong>{esEntrada ? 'entrada' : 'salida'}</strong> de{' '}
            <strong>{formatNumber(cantidad)} unidades</strong> del producto{' '}
            <strong>{producto?.nombre}</strong> por el motivo <em>{form.motivo}</em>.
            {producto && (
              <>
                {' '}El stock pasará de {formatNumber(producto.stock_actual)} a{' '}
                <strong>{formatNumber(Math.max(nuevoStock, 0))}</strong> unidades.
              </>
            )}
          </>
        }
      />
    </>
  );
}
