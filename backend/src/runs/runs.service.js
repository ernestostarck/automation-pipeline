import { pool } from "../db/pool.js";
import {
  getRunById,
  getRunResults,
  getUserCompanyNormalized,
  listRunsByCompany
} from "../automation/run.repository.js";

export async function listRuns(userId) {
  const companyName = await getUserCompanyNormalized(userId || null);
  return listRunsByCompany(companyName);
}

export async function getRunDetail(userId, runId) {
  const companyName = await getUserCompanyNormalized(userId || null);
  return getRunById({ runId, companyName });
}

export async function getRunResultRows(userId, runId) {
  const companyName = await getUserCompanyNormalized(userId || null);
  return getRunResults({ runId, companyName });
}

export async function getDashboardOverview(userId) {
  const companyName = await getUserCompanyNormalized(userId || null);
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

  const totalTasks = Number(taskAgg.rows[0]?.total_tasks || 0);
  const pendingTasks = Number(taskAgg.rows[0]?.pending_tasks || 0);
  const totalRuns = Number(runAgg.rows[0]?.total_runs || 0);
  const successRuns = Number(runAgg.rows[0]?.success_runs || 0);
  const errorRuns = Number(runAgg.rows[0]?.error_runs || 0);

  return {
    totalTasks,
    pendingTasks,
    totalRuns,
    successRuns,
    errorRuns,
    completionPct: totalTasks ? Math.round(((totalTasks - pendingTasks) / totalTasks) * 100) : 0,
    successRatePct: totalRuns ? Math.round((successRuns / totalRuns) * 100) : 0
  };
}
