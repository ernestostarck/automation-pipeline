import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, "..");
const projectRoot = path.resolve(backendRoot, "..", "..");

export const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  sessionSecret: process.env.SESSION_SECRET || "unsafe-dev-secret-change-me",
  app: {
    name: process.env.APP_NAME || "SheetFlow Automation Hub",
    tagline: process.env.APP_TAGLINE || "Automatizacion inteligente desde archivos y fuentes online",
    industryProfile: process.env.INDUSTRY_PROFILE || "multi-rubro"
  },
  localAuth: {
    enabled: String(process.env.LOCAL_AUTH_ENABLED ?? "true").toLowerCase() === "true",
    username: process.env.LOCAL_AUTH_USERNAME || "demo",
    email: process.env.LOCAL_AUTH_EMAIL || "demo@local.dev",
    fullName: process.env.LOCAL_AUTH_FULL_NAME || "Usuario Demo",
    company: process.env.LOCAL_AUTH_COMPANY || "SheetFlow Labs",
    password: process.env.LOCAL_AUTH_PASSWORD || "demo123"
  },
  oauth2: {
    authorizationURL: process.env.OAUTH2_AUTHORIZATION_URL || "",
    tokenURL: process.env.OAUTH2_TOKEN_URL || "",
    clientID: process.env.OAUTH2_CLIENT_ID || "",
    clientSecret: process.env.OAUTH2_CLIENT_SECRET || "",
    callbackURL: process.env.OAUTH2_CALLBACK_URL || "",
    scope: (process.env.OAUTH2_SCOPE || "openid profile email").split(" ").filter(Boolean)
  },
  python: {
    cmd: process.env.PYTHON_CMD || "python",
    dashboardScript: path.resolve(projectRoot, process.env.PYTHON_DASHBOARD_SCRIPT || "run_dashboard.py"),
    ventasScript: path.resolve(projectRoot, process.env.PYTHON_VENTAS_SCRIPT || "procesar_ventas.py"),
    pipelineScript: path.resolve(projectRoot, process.env.PYTHON_PIPELINE_SCRIPT || "pipeline/main.py"),
    pipelineThresholdsFile: path.resolve(projectRoot, process.env.PYTHON_PIPELINE_THRESHOLDS_FILE || "pipeline/business_thresholds.json"),
    simulatedXlsxScript: path.resolve(backendRoot, process.env.PYTHON_SIMULATED_XLSX_SCRIPT || "python/generate_simulated_xlsx.py")
  },
  uploads: {
    maxFileSizeMb: Number(process.env.MAX_UPLOAD_MB || 15),
    get maxFileBytes() {
      return this.maxFileSizeMb * 1024 * 1024;
    }
  },
  paths: {
    backendRoot,
    projectRoot,
    sampleDataDir: path.resolve(projectRoot, "sample_data"),
    uploadsDir: path.resolve(backendRoot, "uploads"),
    generatedDir: path.resolve(backendRoot, "generated")
  }
};
