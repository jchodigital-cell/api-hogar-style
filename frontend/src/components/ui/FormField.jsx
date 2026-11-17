/**
 * src/components/ui/FormField.jsx
 *
 * Envoltura accesible para campos de formulario: etiqueta, obligatoriedad,
 * texto de ayuda y mensaje de error.
 */

/**
 * @param {object} props Propiedades.
 * @param {string} props.label Etiqueta del campo.
 * @param {string} props.htmlFor Id del control.
 * @param {string} [props.error] Mensaje de error.
 * @param {string} [props.hint] Texto de ayuda.
 * @param {boolean} [props.required] Indica campo obligatorio.
 * @param {import('react').ReactNode} props.children Control del formulario.
 */
export default function FormField({ label, htmlFor, error, hint, required, children, className = '' }) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''} ${className}`.trim()}>
      <label className="form-field__label" htmlFor={htmlFor}>
        {label}
        {required && (
          <span className="form-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p className="form-field__error" role="alert" id={`${htmlFor}-error`}>
          {error}
        </p>
      ) : (
        hint && <p className="form-field__hint">{hint}</p>
      )}
    </div>
  );
}
