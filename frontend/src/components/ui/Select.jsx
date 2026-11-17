/**
 * src/components/ui/Select.jsx
 *
 * Select nativo estilizado y accesible.
 */

import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

const Select = forwardRef(function Select(
  { invalid = false, className = '', children, ...props },
  ref
) {
  return (
    <div className={`select-wrap ${className}`.trim()}>
      <select
        ref={ref}
        className={`select ${invalid ? 'is-invalid' : ''}`.trim()}
        aria-invalid={invalid || undefined}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="select-wrap__chevron" size={16} aria-hidden="true" />
    </div>
  );
});

export default Select;
