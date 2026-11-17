/**
 * src/components/ui/ProgressBar.jsx
 *
 * Barra de progreso usada en gráficos simples de categorías y reportes.
 */

/**
 * @param {object} props Propiedades.
 * @param {number} props.value Valor actual.
 * @param {number} props.max Valor máximo.
 * @param {'primary'|'success'|'danger'|'warning'|'info'} [props.tone='primary']
 */
export default function ProgressBar({ value, max, tone = 'primary', label }) {
  const porcentaje = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0;

  return (
    <div
      className={`progress progress--${tone}`}
      role="progressbar"
      aria-valuenow={porcentaje}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || 'Progreso'}
    >
      <span className="progress__bar" style={{ width: `${porcentaje}%` }} />
    </div>
  );
}
