/**
 * src/components/ui/Textarea.jsx
 *
 * Área de texto reutilizable.
 */

import { forwardRef } from 'react';

const Textarea = forwardRef(function Textarea(
  { invalid = false, className = '', rows = 3, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={`textarea ${invalid ? 'is-invalid' : ''} ${className}`.trim()}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
});

export default Textarea;
