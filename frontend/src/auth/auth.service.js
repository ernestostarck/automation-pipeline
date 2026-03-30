import { api } from "../shared/api";

export async function getAuthStatusService() {
  const { data } = await api.get("auth/status");
  return data;
}

export async function loginService(email, password) {
  const { data } = await api.post("auth/local-login", { email, password });
  return data;
}

export async function registerService(fullName, email, company, password) {
  const { data } = await api.post("auth/local-register", { fullName, email, company, password });
  return data;
}

export async function logoutService() {
  await api.post("auth/logout");
}
