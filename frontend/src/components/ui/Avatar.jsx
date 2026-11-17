/**
 * src/components/ui/Avatar.jsx
 *
 * Avatar con iniciales para usuarios.
 */

import { getInitials } from '../../utils/formatters';

/**
 * @param {object} props Propiedades.
 * @param {string} props.name Nombre completo.
 * @param {'sm'|'md'|'lg'} [props.size='md'] Tamaño.
 */
export default function Avatar({ name, size = 'md' }) {
  return (
    <span className={`avatar avatar--${size}`} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}
