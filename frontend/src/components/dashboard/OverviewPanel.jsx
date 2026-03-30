export function OverviewPanel({ t, overview, message, showCharts, language }) {
  const totalTasks = Number(overview?.totalTasks || 0);
  const pendingTasks = Number(overview?.pendingTasks || 0);
  const totalRuns = Number(overview?.totalRuns || 0);
  const successRuns = Number(overview?.successRuns || 0);
  const errorRuns = Number(overview?.errorRuns || 0);
  const completionPct = Number(overview?.completionPct || 0);

  return (
    <>
      <div className="dashboard-kpis">
        <article className="kpi-card card border-0 shadow-sm">
          <div className="card-body">
            <p className="kpi-label">{t("dashboard.totalTasks")}</p>
            <h3 className="kpi-value">{totalTasks}</h3>
          </div>
        </article>
        <article className="kpi-card card border-0 shadow-sm">
          <div className="card-body">
            <p className="kpi-label">{t("dashboard.pendingTasks")}</p>
            <h3 className="kpi-value">{pendingTasks}</h3>
          </div>
        </article>
        <article className="kpi-card card border-0 shadow-sm">
          <div className="card-body">
            <p className="kpi-label">{t("dashboard.runs")}</p>
            <h3 className="kpi-value">{totalRuns}</h3>
          </div>
        </article>
      </div>

      <section className="card border-0 shadow-sm">
        <div className="card-body">
          <h2 className="h5 mb-3">{t("dashboard.systemStatus")}</h2>
          <p className="text-muted mb-0">{message}</p>
        </div>
      </section>

      {showCharts ? (
        <section className="card border-0 shadow-sm chart-card">
          <div className="card-body">
            <h2 className="h5 mb-3">Charts</h2>
            <div className="mini-chart-grid">
              <div className="mini-chart-item">
                <div className="mini-chart-head">
                  <span>{language === "en" ? "Run success" : "Ejecuciones exitosas"}</span>
                  <strong>{successRuns}</strong>
                </div>
                <div className="mini-bar-track">
                  <div className="mini-bar-fill success" style={{ width: `${totalRuns ? (successRuns / totalRuns) * 100 : 0}%` }} />
                </div>
              </div>
              <div className="mini-chart-item">
                <div className="mini-chart-head">
                  <span>{language === "en" ? "Run errors" : "Ejecuciones con error"}</span>
                  <strong>{errorRuns}</strong>
                </div>
                <div className="mini-bar-track">
                  <div className="mini-bar-fill danger" style={{ width: `${totalRuns ? (errorRuns / totalRuns) * 100 : 0}%` }} />
                </div>
              </div>
              <div className="mini-chart-item">
                <div className="mini-chart-head">
                  <span>{language === "en" ? "Task completion" : "Avance de tareas"}</span>
                  <strong>{completionPct}%</strong>
                </div>
                <div className="mini-bar-track">
                  <div className="mini-bar-fill info" style={{ width: `${completionPct}%` }} />
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
