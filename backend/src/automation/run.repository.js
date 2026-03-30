import { pool } from "../db/pool.js";
import { logger } from "../infra/logger.js";

export async function getUserCompanyNormalized(oauthUserId) {
  try {
    const result = await pool.query(
      "SELECT company_normalized FROM local_users WHERE oauth_user_id = $1 LIMIT 1",
      [oauthUserId]
    );
    return result.rows[0]?.company_normalized || null;
  } catch {
    return null;
  }
}

export async function createAutomationRun(payload) {
  const {
    userId = null,
    companyName = null,
    sourceKind,
    sourceName = null,
    sourceUrl = null,
    requestedProcessType,
    detectedProcessType = null,
    detectionConfidence = null,
    status,
    durationMs = null,
    message = null,
    outputFileUrl = null
  } = payload;

  try {
    const result = await pool.query(
      `INSERT INTO automation_runs
        (user_id, company_name, source_kind, source_name, source_url, requested_process_type, detected_process_type,
         detection_confidence, status, duration_ms, message, output_file_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       RETURNING id, created_at, source_kind, source_name, source_url, requested_process_type,
                 detected_process_type, detection_confidence, status, duration_ms, message, output_file_url, company_name`,
      [
        userId,
        companyName,
        sourceKind,
        sourceName,
        sourceUrl,
        requestedProcessType,
        detectedProcessType,
        detectionConfidence,
        status,
        durationMs,
        message,
        outputFileUrl
      ]
    );
    return result.rows[0];
  } catch (error) {
    logger.error("No se pudo guardar trazabilidad:", error.message);
    return null;
  }
}

export async function listRunsByCompany(companyName) {
  const where = companyName ? "WHERE company_name = $1" : "";
  const params = companyName ? [companyName] : [];
  const result = await pool.query(
    `SELECT id, created_at, source_kind, source_name, source_url, requested_process_type,
            detected_process_type, detection_confidence, status, duration_ms, message, output_file_url, company_name
     FROM automation_runs
     ${where}
     ORDER BY created_at DESC
     LIMIT 50`,
    params
  );
  return result.rows;
}

export async function getRunById({ runId, companyName }) {
  const whereCompany = companyName ? " AND company_name = $2" : "";
  const params = companyName ? [runId, companyName] : [runId];
  const result = await pool.query(
    `SELECT id, created_at, source_kind, source_name, source_url, requested_process_type,
            detected_process_type, detection_confidence, status, duration_ms, message, output_file_url, company_name
     FROM automation_runs
     WHERE id = $1${whereCompany}
     LIMIT 1`,
    params
  );
  return result.rows[0] || null;
}

export async function getRunResults({ runId, companyName }) {
  const runWhereCompany = companyName ? " AND company_name = $2" : "";
  const runParams = companyName ? [runId, companyName] : [runId];
  const runResult = await pool.query(
    `SELECT id, company_name, output_file_url
     FROM automation_runs
     WHERE id = $1${runWhereCompany}
     LIMIT 1`,
    runParams
  );

  const run = runResult.rows[0];
  if (!run) {
    return null;
  }

  const taskWhere = run.company_name ? "WHERE company_name = $1" : "";
  const taskParams = run.company_name ? [run.company_name] : [];
  const taskRows = await pool.query(
    `SELECT id, task_code, title, project_name, status, quadrant, due_date,
            impact, urgency, is_directive, can_delegate, notes, company_name
     FROM tasks
     ${taskWhere}
     ORDER BY due_date ASC, task_code ASC
     LIMIT 500`,
    taskParams
  );

  return {
    runId: run.id,
    outputFileUrl: run.output_file_url || null,
    rows: taskRows.rows
  };
}
