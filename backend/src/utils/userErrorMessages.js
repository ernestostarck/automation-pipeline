import { config } from "../config.js";

export function toUserFacingError(error) {
  const raw = String(error?.message || "");
  const normalized = raw.toLowerCase();

  if (error?.code === "LIMIT_FILE_SIZE" || normalized.includes("file too large")) {
    return {
      status: 400,
      code: "FILE_TOO_LARGE",
      message: `El archivo supera el límite permitido (${config.uploads.maxFileSizeMb} MB).`
    };
  }

  if (normalized.includes("solo se permiten archivos .xlsx")) {
    return {
      status: 400,
      code: "INVALID_FILE_TYPE",
      message: "El archivo no es compatible. Sube un archivo Excel con extensión .xlsx."
    };
  }

  if (normalized.includes("sourceurl es obligatorio")) {
    return {
      status: 400,
      code: "MISSING_URL",
      message: "Debes ingresar una URL válida para procesar el archivo online."
    };
  }

  if (normalized.includes("can't open file") || normalized.includes("no such file or directory")) {
    return {
      status: 500,
      code: "AUTOMATION_ENGINE_NOT_AVAILABLE",
      message: "No pudimos iniciar el motor de automatización en este momento. Intenta nuevamente en unos segundos."
    };
  }

  if (normalized.includes("keyerror") || normalized.includes("cuadrante")) {
    return {
      status: 400,
      code: "MISSING_REQUIRED_COLUMNS",
      message: "El archivo no tiene la estructura esperada para este modo. Usa Auto-detectar o revisa que incluya columnas clave."
    };
  }

  if (normalized.includes("not a zip file") || normalized.includes("invalid zip")) {
    return {
      status: 400,
      code: "INVALID_XLSX_CONTENT",
      message: "El archivo parece dañado o no tiene formato Excel válido (.xlsx)."
    };
  }

  if (normalized.includes("timed out") || normalized.includes("timeout")) {
    return {
      status: 504,
      code: "AUTOMATION_TIMEOUT",
      message: "La automatización tardó demasiado y fue cancelada. Prueba con un archivo más pequeño."
    };
  }

  if (normalized.includes("econnrefused") || normalized.includes("network") || normalized.includes("enotfound")) {
    return {
      status: 503,
      code: "NETWORK_ERROR",
      message: "No pudimos completar la operación por un problema de conexión. Intenta nuevamente."
    };
  }

  return {
    status: 500,
    code: "INTERNAL_ERROR",
    message: "No pudimos completar la automatización. Revisa el archivo o intenta nuevamente."
  };
}
