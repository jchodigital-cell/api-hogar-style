/**
 * src/components/ui/Button.jsx
 *
 * Botón reutilizable con variantes, tamaños, iconos y estado de carga.
 */

import { Loader2 } from 'lucide-react';

/**
 * @param {object} props Propiedades del botón.
 * @param {'primary'|'secondary'|'success'|'danger'|'ghost'|'outline'} [props.variant]
 * @param {'sm'|'md'|'lg'} [props.size]
 * @param {import('react').ElementType} [props.icon] Icono izquierdo.
 * @param {import('react').ElementType} [props.iconRight] Icono derecho.
 * @param {boolean} [props.loading] Muestra un indicador de carga.
 * @param {boolean} [props.fullWidth] Ocupa todo el ancho disponible.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  fullWidth = false,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}) {
  const clases = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    fullWidth ? 'btn--block' : '',
    loading ? 'is-loading' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={clases} disabled={disabled || loading} {...props}>
      {loading ? (
        <Loader2 size={16} className="spin" aria-hidden="true" />
      ) : (
        Icon && <Icon size={16} aria-hidden="true" />
      )}
      {children && <span>{children}</span>}
      {!loading && IconRight && <IconRight size={16} aria-hidden="true" />}
    </button>
  );
}
