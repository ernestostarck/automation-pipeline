import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pool from "./pool.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seedDb() {
  let exitCode = 0;
  try {
    const seedPath = path.resolve(__dirname, "seed.sql");
    const seed = fs.readFileSync(seedPath, "utf-8");

    await pool.query(seed);
    console.log("Database seeded");
  } catch (error) {
    console.error("Seed failed", error);
    exitCode = 1;
  } finally {
    await pool.end();
    process.exit(exitCode);
  }
}

seedDb();
