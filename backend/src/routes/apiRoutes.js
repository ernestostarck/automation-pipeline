import { Router } from "express";
import { pool } from "../db/pool.js";
import { generateSimulatedXlsx, runLegacyDashboard } from "../services/pythonBridge.js";

export const apiRoutes = Router();

async function logAutomationRun(payload) {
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
    await pool.query(
      `INSERT INTO automation_runs
        (user_id, company_name, source_kind, source_name, source_url, requested_process_type, detected_process_type,
         detection_confidence, status, duration_ms, message, output_file_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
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
  } catch (error) {
    console.error("No se pudo guardar trazabilidad:", error.message);
  }
}

function requireAuth(req, res, next) {
  if (req.isAuthenticated?.()) {
    return next();
  }
  return res.status(401).json({ message: "No autenticado" });
}

async function getUserCompanyNormalized(oauthUserId) {
  try {
    const result = await pool.query(
      `SELECT company_normalized FROM local_users WHERE oauth_user_id = $1 LIMIT 1`,
      [oauthUserId]
    );
    return result.rows[0]?.company_normalized || null;
  } catch {
    return null;
  }
}

async function queryAutomationRuns(companyName) {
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

apiRoutes.get("/health", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: "connected" });
  } catch (error) {
    next(error);
  }
});

apiRoutes.get("/dashboard/overview", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user?.id || null;
    const companyName = await getUserCompanyNormalized(userId);

    const taskWhere = companyName ? "WHERE company_name = $1" : "";
    const runWhere = companyName ? "WHERE company_name = $1" : "";
    const params = companyName ? [companyName] : [];

    const [taskAgg, runAgg] = await Promise.all([
      pool.query(
        `SELECT
           COUNT(*)::int AS total_tasks,
           COUNT(*) FILTER (WHERE LOWER(COALESCE(status, '')) NOT LIKE '%complet%')::int AS pending_tasks
         FROM tasks
         ${taskWhere}`,
        params
      ),
      pool.query(
        `SELECT
           COUNT(*)::int AS total_runs,
           COUNT(*) FILTER (WHERE status = 'success')::int AS success_runs,
           COUNT(*) FILTER (WHERE status <> 'success')::int AS error_runs
         FROM automation_runs
         ${runWhere}`,
        params
      )
    ]);

    res.json({
      totalTasks: Number(taskAgg.rows[0]?.total_tasks || 0),
      pendingTasks: Number(taskAgg.rows[0]?.pending_tasks || 0),
      totalRuns: Number(runAgg.rows[0]?.total_runs || 0),
      successRuns: Number(runAgg.rows[0]?.success_runs || 0),
      errorRuns: Number(runAgg.rows[0]?.error_runs || 0),
      completionPct: Number(taskAgg.rows[0]?.total_tasks || 0)
        ? Math.round(
          ((Number(taskAgg.rows[0]?.total_tasks || 0) - Number(taskAgg.rows[0]?.pending_tasks || 0))
            / Number(taskAgg.rows[0]?.total_tasks || 0)) * 100
        )
        : 0,
      successRatePct: Number(runAgg.rows[0]?.total_runs || 0)
        ? Math.round((Number(runAgg.rows[0]?.success_runs || 0) / Number(runAgg.rows[0]?.total_runs || 0)) * 100)
        : 0
    });
  } catch (error) {
    next(error);
  }
});

apiRoutes.get("/tasks", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user?.id;

    const userResult = await pool.query(
      `SELECT lu.company_normalized
       FROM local_users lu
       JOIN oauth_users ou ON ou.id = lu.oauth_user_id
       WHERE ou.id = $1
       LIMIT 1`,
      [userId]
    );

    const companyNormalized = userResult.rows[0]?.company_normalized || null;

    let query = `SELECT id, task_code, title, project_name, status, quadrant, due_date,
              impact, urgency, is_directive, can_delegate, notes, company_name
       FROM tasks`;

    if (companyNormalized) {
      query += ` WHERE company_name = $1`;
    }

    query += ` ORDER BY due_date ASC, task_code ASC`;

    const result = await pool.query(query, companyNormalized ? [companyNormalized] : []);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

apiRoutes.post("/tasks", requireAuth, async (req, res, next) => {
  try {
    const {
      taskCode,
      title,
      projectName,
      status,
      quadrant,
      dueDate,
      impact,
      urgency,
      isDirective,
      canDelegate,
      notes
    } = req.body;

    const result = await pool.query(
      `INSERT INTO tasks
        (task_code, title, project_name, status, quadrant, due_date, impact, urgency, is_directive, can_delegate, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id, task_code, title, project_name, status, quadrant, due_date, impact, urgency, is_directive, can_delegate, notes`,
      [taskCode, title, projectName, status, quadrant, dueDate, impact, urgency, Boolean(isDirective), Boolean(canDelegate), notes || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

apiRoutes.post("/python/run-dashboard", requireAuth, async (req, res, next) => {
  const startedAt = Date.now();
  const userId = req.user?.id || null;
  try {
    const { inputFile, noExcel } = req.body || {};
    const output = await runLegacyDashboard({ inputFile, noExcel: Boolean(noExcel) });

    await logAutomationRun({
      userId,
      sourceKind: "manual",
      sourceName: inputFile || "(default)",
      requestedProcessType: "dashboard",
      detectedProcessType: "dashboard",
      detectionConfidence: "high",
      status: "success",
      durationMs: Date.now() - startedAt,
      message: "Ejecucion manual run-dashboard"
    });

    res.json({ ok: true, ...output });
  } catch (error) {
    await logAutomationRun({
      userId,
      sourceKind: "manual",
      sourceName: req.body?.inputFile || "(default)",
      requestedProcessType: "dashboard",
      status: "error",
      durationMs: Date.now() - startedAt,
      message: error.message
    });
    next(error);
  }
});

apiRoutes.post("/python/generate-simulated-xlsx", requireAuth, async (_req, res, next) => {
  const startedAt = Date.now();
  const userId = _req.user?.id || null;
  try {
    const output = await generateSimulatedXlsx();

    await logAutomationRun({
      userId,
      sourceKind: "manual",
      sourceName: "simulated-generator",
      requestedProcessType: "dashboard",
      detectedProcessType: "dashboard",
      detectionConfidence: "high",
      status: "success",
      durationMs: Date.now() - startedAt,
      message: "Generacion de XLSX simulado"
    });

    res.json({ ok: true, ...output });
  } catch (error) {
    await logAutomationRun({
      userId,
      sourceKind: "manual",
      sourceName: "simulated-generator",
      requestedProcessType: "dashboard",
      status: "error",
      durationMs: Date.now() - startedAt,
      message: error.message
    });
    next(error);
  }
});

apiRoutes.get("/automation-runs", requireAuth, async (req, res, next) => {
  try {
    const companyName = await getUserCompanyNormalized(req.user?.id || null);
    const rows = await queryAutomationRuns(companyName);
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

apiRoutes.get("/automation/runs", requireAuth, async (req, res, next) => {
  try {
    const companyName = await getUserCompanyNormalized(req.user?.id || null);
    const rows = await queryAutomationRuns(companyName);
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

apiRoutes.get("/automation/runs/:id", requireAuth, async (req, res, next) => {
  try {
    const companyName = await getUserCompanyNormalized(req.user?.id || null);
    const runId = Number(req.params.id);
    if (!Number.isFinite(runId)) {
      return res.status(400).json({ message: "ID de ejecución inválido." });
    }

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

    if (!result.rows.length) {
      return res.status(404).json({ message: "No encontramos la ejecución solicitada." });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

apiRoutes.get("/automation/runs/:id/results", requireAuth, async (req, res, next) => {
  try {
    const companyName = await getUserCompanyNormalized(req.user?.id || null);
    const runId = Number(req.params.id);
    if (!Number.isFinite(runId)) {
      return res.status(400).json({ message: "ID de ejecución inválido." });
    }

    const runWhereCompany = companyName ? " AND company_name = $2" : "";
    const runParams = companyName ? [runId, companyName] : [runId];
    const runResult = await pool.query(
      `SELECT id, company_name, output_file_url
       FROM automation_runs
       WHERE id = $1${runWhereCompany}
       LIMIT 1`,
      runParams
    );

    if (!runResult.rows.length) {
      return res.status(404).json({ message: "No encontramos resultados para esa ejecución." });
    }

    const run = runResult.rows[0];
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

    return res.json({
      runId: run.id,
      outputFileUrl: run.output_file_url || null,
      rows: taskRows.rows
    });
  } catch (error) {
    next(error);
  }
});
