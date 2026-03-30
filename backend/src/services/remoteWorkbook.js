import fs from "node:fs/promises";
import path from "node:path";

const ALLOWED_HOSTS = [
  "onedrive.live.com",
  "1drv.ms",
  "docs.google.com",
  "drive.google.com"
];

function isAllowedHost(hostname) {
  const host = hostname.toLowerCase();
  if (ALLOWED_HOSTS.includes(host)) {
    return true;
  }
  return host.endsWith(".sharepoint.com");
}

function ensureAllowedUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("URL invalida");
  }

  if (parsed.protocol !== "https:") {
    throw new Error("Solo se aceptan URLs https");
  }

  if (!isAllowedHost(parsed.hostname)) {
    throw new Error("Host no permitido. Usa OneDrive, SharePoint o Google Sheets publico");
  }

  return parsed;
}

function normalizeGoogleUrl(url) {
  const host = url.hostname.toLowerCase();

  if (host === "docs.google.com" && url.pathname.includes("/spreadsheets/d/")) {
    const match = url.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!match) {
      throw new Error("No se pudo detectar el ID del Google Sheet");
    }
    const gid = url.searchParams.get("gid");
    const exportUrl = new URL(`https://docs.google.com/spreadsheets/d/${match[1]}/export?format=xlsx`);
    if (gid) {
      exportUrl.searchParams.set("gid", gid);
    }
    return exportUrl;
  }

  if (host === "drive.google.com" && url.pathname.includes("/file/d/")) {
    const match = url.pathname.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
    if (!match) {
      throw new Error("No se pudo detectar el ID del archivo en Google Drive");
    }
    return new URL(`https://drive.google.com/uc?export=download&id=${match[1]}`);
  }

  return url;
}

function normalizeOneDriveUrl(url) {
  const host = url.hostname.toLowerCase();
  if (host === "onedrive.live.com") {
    if (!url.searchParams.get("download")) {
      url.searchParams.set("download", "1");
    }
  }
  return url;
}

function buildTempFilename(sourceType) {
  const ts = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
  return `${sourceType}_${ts}.xlsx`;
}

export async function downloadRemoteWorkbook({ sourceUrl, destinationDir }) {
  const validated = ensureAllowedUrl(sourceUrl);
  let normalized = normalizeGoogleUrl(validated);
  normalized = normalizeOneDriveUrl(normalized);

  const host = normalized.hostname.toLowerCase();
  const sourceType = host.includes("google") ? "google" : "onedrive";
  const filename = buildTempFilename(sourceType);
  const localPath = path.resolve(destinationDir, filename);

  await fs.mkdir(destinationDir, { recursive: true });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  let response;
  try {
    response = await fetch(normalized.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error(`No se pudo descargar el archivo remoto (${response.status})`);
  }

  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  const looksLikeExcel =
    contentType.includes("spreadsheetml") ||
    contentType.includes("application/octet-stream") ||
    normalized.toString().toLowerCase().includes("xlsx");

  if (!looksLikeExcel) {
    throw new Error("La URL no devolvio un archivo Excel .xlsx");
  }

  const data = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(localPath, data);

  return {
    localPath,
    sourceType,
    normalizedUrl: normalized.toString()
  };
}
