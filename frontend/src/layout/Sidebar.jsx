import { BRANDING } from "../branding";

export function Sidebar({ t, options, activePanel, onSelectPanel }) {
  return (
    <aside className="dashboard-sidebar card border-0 shadow-sm">
      <div className="dashboard-branding">
        <p className="dashboard-eyebrow mb-1">{t("dashboard.workspace")}</p>
        <h2 className="h5 mb-1">{t("dashboard.panel")}</h2>
        <p className="text-muted mb-0 small">{BRANDING.appTagline}</p>
      </div>

      <nav className="dashboard-menu" aria-label="Navegacion del dashboard">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`dashboard-menu-item ${activePanel === option.id ? "active" : ""}`}
            onClick={() => onSelectPanel(option.id)}
          >
            <span className="menu-item-label">{option.label}</span>
            <span className="menu-item-hint">{option.hint}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
