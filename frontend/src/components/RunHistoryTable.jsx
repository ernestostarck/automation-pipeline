function formatDate(value) {
  if (!value) {
    return "-";
  }

  let normalized = value;
  if (typeof normalized === "string") {
    const hasTimezone = /Z$|[+-]\d{2}:?\d{2}$/.test(normalized);
    if (!hasTimezone) {
      normalized = `${normalized}Z`;
    }
  }

  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString();
}

export function RunHistoryTable({ runs, language = "es" }) {
  const isEn = language === "en";

  if (!runs.length) {
    return <p className="text-muted mb-0">{isEn ? "No executions registered yet." : "Aún no hay ejecuciones registradas."}</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-sm table-hover align-middle mb-0">
        <thead>
          <tr>
            <th>{isEn ? "Date" : "Fecha"}</th>
            <th>{isEn ? "Company" : "Empresa"}</th>
            <th>{isEn ? "Source" : "Origen"}</th>
            <th>{isEn ? "Requested" : "Solicitado"}</th>
            <th>{isEn ? "Detected" : "Detectado"}</th>
            <th>{isEn ? "Status" : "Estado"}</th>
            <th>{isEn ? "Duration (ms)" : "Duración (ms)"}</th>
            <th>{isEn ? "Output" : "Salida"}</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run.id}>
              <td>{formatDate(run.created_at)}</td>
              <td>{run.company_name || "-"}</td>
              <td>{run.source_kind}</td>
              <td>{run.requested_process_type}</td>
              <td>{run.detected_process_type || "-"}</td>
              <td>
                <span className={`badge ${run.status === "success" ? "text-bg-success" : "text-bg-danger"}`}>
                  {run.status}
                </span>
              </td>
              <td>{run.duration_ms ?? "-"}</td>
              <td>
                {run.output_file_url ? (
                  <a href={run.output_file_url}>{isEn ? "Download" : "Descargar"}</a>
                ) : (
                  "-"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
