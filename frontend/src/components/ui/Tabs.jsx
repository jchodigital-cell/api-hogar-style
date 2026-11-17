/**
 * src/components/ui/Tabs.jsx
 *
 * Pestañas accesibles para organizar secciones dentro de una página.
 */

/**
 * @param {object} props Propiedades.
 * @param {Array<{id: string, label: string, count?: number, icon?: import('react').ElementType}>} props.tabs
 * @param {string} props.active Id de la pestaña activa.
 * @param {Function} props.onChange Cambia de pestaña.
 */
export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs" role="tablist" aria-label="Secciones">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const activa = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activa}
            className={`tabs__tab ${activa ? 'is-active' : ''}`.trim()}
            onClick={() => onChange(tab.id)}
          >
            {Icon && <Icon size={16} aria-hidden="true" />}
            <span>{tab.label}</span>
            {tab.count !== undefined && <span className="tabs__count">{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
