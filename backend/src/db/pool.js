import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || process.env.PGHOST || "localhost",
  port: Number(process.env.DB_PORT || process.env.PGPORT || 5432),
  user: process.env.DB_USER || process.env.PGUSER || "postgres",
  password: process.env.DB_PASSWORD || process.env.PGPASSWORD || "postgres",
  database: process.env.DB_NAME || process.env.PGDATABASE || "sheetflow_automation",
  ssl: String(process.env.DB_SSL || "false").toLowerCase() === "true"
    ? { rejectUnauthorized: false }
    : false
});

pool.on("connect", () => {
  console.log("PostgreSQL connected");
});

pool.on("error", (err) => {
  console.error("Unexpected PG error", err);
  process.exit(1);
});

export const query = (text, params) => pool.query(text, params);
export { pool };
export default pool;
