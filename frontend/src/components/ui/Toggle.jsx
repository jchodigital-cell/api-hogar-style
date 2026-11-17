/**
 * src/components/ui/Toggle.jsx
 *
 * Interruptor accesible para preferencias booleanas.
 */

/**
 * @param {object} props Propiedades.
 * @param {boolean} props.checked Estado.
 * @param {Function} props.onChange Cambia el estado.
 * @param {string} props.label Etiqueta accesible.
 * @param {string} [props.description] Descripción.
 */
export default function Toggle({ checked, onChange, label, description, id }) {
  return (
    <label className="toggle" htmlFor={id}>
      <div className="toggle__text">
        <span className="toggle__label">{label}</span>
        {description && <span className="toggle__description">{description}</span>}
      </div>
      <input
        id={id}
        type="checkbox"
        className="toggle__input"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="toggle__track" aria-hidden="true">
        <span className="toggle__thumb" />
      </span>
    </label>
  );
}
