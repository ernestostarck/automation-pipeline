export function normalizeCompanyName(company) {
  if (!company) return null;
  return company
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function normalizeEmail(email) {
  if (!email) return null;
  return email.trim().toLowerCase();
}
