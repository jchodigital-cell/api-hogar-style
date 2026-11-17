/**
 * src/components/ui/ConfirmDialog.jsx
 *
 * Diálogo de confirmación reutilizable para acciones destructivas o críticas.
 */

import { TriangleAlert } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

/**
 * @param {object} props Propiedades.
 * @param {boolean} props.open Visibilidad.
 * @param {Function} props.onClose Cierre/cancelación.
 * @param {Function} props.onConfirm Confirmación.
 * @param {string} props.title Título.
 * @param {import('react').ReactNode} props.message Mensaje.
 * @param {string} [props.confirmLabel='Confirmar'] Texto del botón.
 * @param {'danger'|'success'|'primary'} [props.variant='danger'] Variante visual.
 * @param {boolean} [props.loading=false] Estado de carga.
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  loading = false
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className={`confirm-dialog confirm-dialog--${variant}`}>
        <span className="confirm-dialog__icon" aria-hidden="true">
          <TriangleAlert size={24} />
        </span>
        <div className="confirm-dialog__content">{message}</div>
      </div>
    </Modal>
  );
}
