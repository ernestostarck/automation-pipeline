import {
  getDashboardOverview,
  getRunDetail,
  getRunResultRows,
  listRuns
} from "./runs.service.js";

export async function listRunsController(req, res, next) {
  try {
    const rows = await listRuns(req.user?.id || null);
    res.json(rows);
  } catch (error) {
    next(error);
  }
}

export async function getRunByIdController(req, res, next) {
  try {
    const runId = Number(req.params.id);
    if (!Number.isFinite(runId)) {
      return res.status(400).json({ message: "ID de ejecución inválido." });
    }

    const run = await getRunDetail(req.user?.id || null, runId);
    if (!run) {
      return res.status(404).json({ message: "No encontramos la ejecución solicitada." });
    }

    return res.json(run);
  } catch (error) {
    next(error);
  }
}

export async function getRunResultsController(req, res, next) {
  try {
    const runId = Number(req.params.id);
    if (!Number.isFinite(runId)) {
      return res.status(400).json({ message: "ID de ejecución inválido." });
    }

    const runResults = await getRunResultRows(req.user?.id || null, runId);
    if (!runResults) {
      return res.status(404).json({ message: "No encontramos resultados para esa ejecución." });
    }

    return res.json(runResults);
  } catch (error) {
    next(error);
  }
}

export async function getOverviewController(req, res, next) {
  try {
    const overview = await getDashboardOverview(req.user?.id || null);
    res.json(overview);
  } catch (error) {
    next(error);
  }
}
