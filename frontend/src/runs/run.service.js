import { api } from "../shared/api";

export async function getRunsService() {
  const { data } = await api.get("api/runs");
  return data;
}

export async function getRunResultsService(runId) {
  const { data } = await api.get(`api/runs/${runId}/results`);
  return data;
}

export async function getOverviewService() {
  const { data } = await api.get("api/dashboard/overview");
  return data;
}

export async function getTasksService() {
  const { data } = await api.get("api/tasks");
  return data;
}
