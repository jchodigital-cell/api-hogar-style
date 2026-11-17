/**
 * src/components/ui/StatCard.jsx
 *
 * Tarjeta de indicador para el dashboard y los reportes.
 */

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

/**
 * @param {object} props Propiedades.
 * @param {string} props.label Etiqueta.
 * @param {string|number} props.value Valor principal.
 * @param {import('react').ElementType} props.icon Icono.
 * @param {'primary'|'success'|'danger'|'warning'|'info'|'neutral'} [props.tone]
 * @param {string} [props.hint] Texto secundario.
 * @param {number} [props.trend] Variación porcentual.
 */
export default function StatCard({ label, value, icon: Icon, tone = 'primary', hint, trend }) {
  const tendenciaPositiva = trend !== undefined && trend >= 0;

  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__top">
        <span className="stat-card__icon" aria-hidden="true">
          <Icon size={20} />
        </span>
        {trend !== undefined && (
          <span className={`stat-card__trend ${tendenciaPositiva ? 'is-up' : 'is-down'}`}>
            {tendenciaPositiva ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="stat-card__label">{label}</p>
      <p className="stat-card__value">{value}</p>
      {hint && <p className="stat-card__hint">{hint}</p>}
    </article>
  );
}
