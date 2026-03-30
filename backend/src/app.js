import express from "express";
import fs from "node:fs/promises";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { config } from "./config.js";
import { pool } from "./db/pool.js";
import { passport } from "./auth/passport.js";
import { authRoutes } from "./auth/auth.routes.js";
import { automationRoutes } from "./automation/automation.routes.js";
import { dashboardRoutes, runsRoutes } from "./runs/runs.routes.js";
import { apiRoutes } from "./routes/apiRoutes.js";
import { toUserFacingError } from "./utils/userErrorMessages.js";

const app = express();
const PgSession = connectPgSimple(session);

await fs.mkdir(config.paths.generatedDir, { recursive: true });
await fs.mkdir(config.paths.uploadsDir, { recursive: true });

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(morgan("dev"));
app.use(express.json());

app.use(
  session({
    store: new PgSession({ pool, createTableIfMissing: true }),
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: config.nodeEnv === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 8
    },
    name: "sid"
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.get("/", (_req, res) => {
  res.json({
    name: config.app.name,
    tagline: config.app.tagline,
    industryProfile: config.app.industryProfile,
    version: "1.0.0",
    docs: "/api/health"
  });
});

app.use("/files", express.static(config.paths.generatedDir, { index: false }));

app.use("/auth", authRoutes);
app.use("/api/automation", automationRoutes);
app.use("/api/runs", runsRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Compatibilidad temporal durante migración por capas.
app.use("/api", apiRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  const userFacing = toUserFacingError(error);
  res.status(userFacing.status).json({
    message: userFacing.message,
    code: userFacing.code
  });
});

export { app };
