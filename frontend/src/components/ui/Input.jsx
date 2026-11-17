/**
 * src/components/ui/Input.jsx
 *
 * Campo de texto reutilizable con soporte de icono y estado inválido.
 */

import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { icon: Icon, invalid = false, className = '', type = 'text', ...props },
  ref
) {
  return (
    <div className={`input-wrap ${Icon ? 'input-wrap--icon' : ''} ${className}`.trim()}>
      {Icon && (
        <span className="input-wrap__icon" aria-hidden="true">
          <Icon size={17} />
        </span>
      )}
      <input
        ref={ref}
        type={type}
        className={`input ${invalid ? 'is-invalid' : ''}`.trim()}
        aria-invalid={invalid || undefined}
        {...props}
      />
    </div>
  );
});

export default Input;
