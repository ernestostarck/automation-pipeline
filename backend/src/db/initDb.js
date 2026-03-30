import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pool from "./pool.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function initDb() {
  const schemaPath = path.resolve(__dirname, "schemas.sql");
  const schema = fs.readFileSync(schemaPath, "utf-8");

  await pool.query(schema);
  console.log("Database schema initialized");
}

async function runAsScript() {
  try {
    await initDb();
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("Failed to initialize database", error);
    await pool.end();
    process.exit(1);
  }
}

const currentFilePath = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentFilePath)) {
  runAsScript();
}
