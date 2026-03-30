import { useRef } from "react";
import { AutomationStatus } from "../../automation/AutomationStatus";

export function AutomationPanel({
  t,
  language,
  auth,
  loading,
  remoteUrl,
  setRemoteUrl,
  writeBack,
  setWriteBack,
  showCharts,
  setShowCharts,
  downloadUrl,
  latestRun,
  maxUploadMb,
  onProcessUpload,
  onProcessRemote
}) {
  const uploadInputRef = useRef(null);
  const currentFile = uploadInputRef.current?.files?.[0] || null;

  return (
    <section className="card border-0 shadow-sm">
      <div className="card-body">
        <h2 className="h5">{t("dashboard.automationTitle")}</h2>
        <p className="text-muted">{t("dashboard.automationDesc")}</p>
        <div className="automation-banner mb-3">{language === "en" ? "Frontend triggers. Backend orchestrates. Python executes." : "Frontend dispara. Backend orquesta. Python ejecuta."}</div>

        <form
          className="row g-3"
          onSubmit={(event) => {
            event.preventDefault();
            onProcessUpload(currentFile);
          }}
        >
          <div className="col-md-5">
            <label className="form-label">{t("dashboard.file")}</label>
            <input
              ref={uploadInputRef}
              className="form-control"
              type="file"
              accept=".xlsx"
              disabled={!auth.authenticated || loading}
            />
            <small className="text-muted d-block mt-1">{t("dashboard.maxAllowed", { max: maxUploadMb })}</small>
          </div>
          <div className="col-md-3 d-flex align-items-end">
            <button className="btn btn-primary w-100" type="submit" disabled={!auth.authenticated || loading || !currentFile}>
              {loading ? t("general.processing") : t("dashboard.processFile")}
            </button>
          </div>
          <div className="col-md-6 d-flex align-items-end">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="showCharts"
                checked={showCharts}
                disabled={!auth.authenticated || loading}
                onChange={(event) => setShowCharts(event.target.checked)}
              />
              <label className="form-check-label" htmlFor="showCharts">
                {t("dashboard.showCharts")}
              </label>
            </div>
          </div>
          <div className="col-md-3 d-flex align-items-end" />
        </form>

        <AutomationStatus latestRun={latestRun} language={language} />

        <hr className="my-4" />

        <h3 className="h6">{t("dashboard.urlTitle")}</h3>
        <form className="row g-3" onSubmit={onProcessRemote}>
          <div className="col-12">
            <label className="form-label">{t("dashboard.urlLabel")}</label>
            <input
              className="form-control"
              type="url"
              placeholder="https://..."
              value={remoteUrl}
              disabled={!auth.authenticated || loading}
              onChange={(event) => setRemoteUrl(event.target.value)}
            />
          </div>
          <div className="col-md-4 d-flex align-items-end">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="writeBack"
                checked={writeBack}
                disabled={!auth.authenticated || loading}
                onChange={(event) => setWriteBack(event.target.checked)}
              />
              <label className="form-check-label" htmlFor="writeBack">
                {t("dashboard.enhancedFile")}
              </label>
            </div>
          </div>
          <div className="col-md-4 d-flex align-items-end">
            <button className="btn btn-primary w-100" type="submit" disabled={!auth.authenticated || loading || !remoteUrl.trim()}>
              {loading ? t("general.processing") : t("dashboard.processUrl")}
            </button>
          </div>
        </form>

        {downloadUrl ? (
          <div className="alert alert-success mt-3 mb-0">
            {t("dashboard.downloadReady")} <a href={downloadUrl}>{t("dashboard.resultFile")}</a>
          </div>
        ) : null}
      </div>
    </section>
  );
}
