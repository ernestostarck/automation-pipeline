export function AutomationStatus({ latestRun, language = "es" }) {
  if (!latestRun) {
    return null;
  }

  const isEn = language === "en";
  const label = isEn ? "Latest run" : "Última ejecución";
  const source = latestRun.source_kind || "-";
  const status = latestRun.status || "-";
  const type = latestRun.detected_process_type || latestRun.requested_process_type || "-";

  return (
    <div className="detection-chip mt-3">
      <strong>{label}:</strong> {status} | {isEn ? "Source" : "Origen"}: {source} | {isEn ? "Type" : "Tipo"}: {type}
    </div>
  );
}
