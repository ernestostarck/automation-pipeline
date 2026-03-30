import { TaskTable } from "../TaskTable";

export function ResultsViewer({ language, t, selectedRunId, runResults, loadingRunResults, onSelectRun, runs }) {
  return (
    <section className="card border-0 shadow-sm">
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h5 mb-0">{language === "en" ? "Run results" : "Resultados de ejecución"}</h2>
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="runSelector" className="form-label mb-0 small text-muted">
              {language === "en" ? "Select run" : "Seleccionar ejecución"}
            </label>
            <select
              id="runSelector"
              className="form-select form-select-sm"
              style={{ minWidth: "260px" }}
              value={selectedRunId || ""}
              onChange={(event) => onSelectRun(event.target.value ? Number(event.target.value) : null)}
            >
              <option value="">{language === "en" ? "Choose a run..." : "Elige una ejecución..."}</option>
              {runs.map((run) => (
                <option key={run.id} value={run.id}>
                  #{run.id} - {run.requested_process_type} - {run.status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadingRunResults ? <p className="text-muted">{t("general.loading")}</p> : null}

        {!loadingRunResults && runResults ? (
          <>
            {runResults.outputFileUrl ? (
              <div className="alert alert-success py-2">
                {t("dashboard.downloadReady")} <a href={runResults.outputFileUrl}>{t("dashboard.resultFile")}</a>
              </div>
            ) : null}
            <TaskTable tasks={runResults.rows || []} language={language} />
          </>
        ) : null}
      </div>
    </section>
  );
}
