import { spawn } from "node:child_process";
import { pythonConfig } from "./python.config.js";

export function runPythonScript(args, cwd = pythonConfig.cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(pythonConfig.cmd, args, { cwd });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => reject(error));
    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr, code });
      } else {
        reject(new Error(stderr || `Python finalizo con codigo ${code}`));
      }
    });
  });
}
