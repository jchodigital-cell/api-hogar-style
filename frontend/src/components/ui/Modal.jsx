/**
 * src/components/ui/Modal.jsx
 *
 * Ventana modal accesible: cierre con Escape, clic en el fondo, bloqueo del
 * scroll y foco inicial. Se renderiza mediante un portal en <body>.
 */

import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * @param {object} props Propiedades.
 * @param {boolean} props.open Indica si está visible.
 * @param {Function} props.onClose Cierra la ventana.
 * @param {string} props.title Título.
 * @param {string} [props.subtitle] Descripción.
 * @param {'sm'|'md'|'lg'} [props.size] Tamaño.
 * @param {import('react').ReactNode} [props.footer] Pie con acciones.
 */
export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  footer,
  children
}) {
  const tituloId = useId();
  const contenedorRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const manejarTeclado = (event) => {
      if (event.key === 'Escape') onClose();
    };

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', manejarTeclado);

    // Enfoca el primer control para facilitar el uso con teclado.
    window.setTimeout(() => {
      contenedorRef.current?.querySelector('input, select, textarea, button')?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener('keydown', manejarTeclado);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={contenedorRef}
        className={`modal modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
      >
        <header className="modal__header">
          <div>
            <h2 className="modal__title" id={tituloId}>
              {title}
            </h2>
            {subtitle && <p className="modal__subtitle">{subtitle}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar ventana">
            <X size={20} />
          </button>
        </header>

        <div className="modal__body">{children}</div>

        {footer && <footer className="modal__footer">{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}
