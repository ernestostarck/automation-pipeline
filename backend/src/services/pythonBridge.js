import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import { runPythonScript } from "../python/python.runner.js";

function timestamp() {
  return new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
}

function buildFileUrl(filePath) {
  const name = path.basename(filePath);
  return `/files/${encodeURIComponent(name)}`;
}

function parseDashboardOutputFile(stdout) {
  const match = stdout.match(/Archivo generado:\s*([^\r\n]+)/i);
  if (!match) {
    return null;
  }

  const raw = match[1].trim();
  return path.isAbsolute(raw) ? raw : path.resolve(config.paths.projectRoot, raw);
}

export async function runLegacyDashboard({ inputFile, noExcel }) {
  const args = [config.python.dashboardScript];
  if (noExcel) {
    args.push("--sin-excel");
  }
  if (inputFile) {
    args.push("--archivo", inputFile);
  }

  return runPythonScript(args, config.paths.projectRoot);
}

export async function runLegacyVentas({ inputFile, outputFile }) {
  const args = [config.python.ventasScript, "--archivo", inputFile];
  if (outputFile) {
    args.push("--salida", outputFile);
  }

  return runPythonScript(args, config.paths.projectRoot);
}

export async function runPipeline({ inputFile, outputFile, thresholdsFile }) {
  const args = [config.python.pipelineScript, "--input", inputFile, "--out", outputFile];
  if (thresholdsFile) {
    args.push("--thresholds", thresholdsFile);
  }
  return runPythonScript(args, config.paths.projectRoot);
}

export async function processUploadedWorkbook({ inputFile, processType = "auto" }) {
  return processWorkbookInternal({ inputFile, processType, writeBack: true });
}

export async function processWorkbookInternal({ inputFile, processType = "auto", writeBack = true }) {
  const normalizedType = (processType || "auto").toLowerCase();
  const ts = timestamp();
  const resolvedType = normalizedType === "auto" ? "pipeline" : normalizedType;

  if (resolvedType === "pipeline") {
    await fs.mkdir(config.paths.generatedDir, { recursive: true });
    const outputPath = path.resolve(config.paths.generatedDir, `Pipeline_Result_${ts}.xlsx`);
    const output = await runPipeline({
      inputFile,
      outputFile: outputPath,
      thresholdsFile: config.python.pipelineThresholdsFile
    });

    return {
      processType: resolvedType,
      output,
      outputPath,
      fileUrl: buildFileUrl(outputPath),
      detection: null
    };
  }

  if (resolvedType === "dashboard") {
    const output = await runLegacyDashboard({ inputFile, noExcel: !writeBack });

    if (!writeBack) {
      return { processType: resolvedType, output, detection: null };
    }

    const generatedPath = parseDashboardOutputFile(output.stdout);
    if (!generatedPath) {
      return { processType: resolvedType, output, detection: null };
    }

    await fs.mkdir(config.paths.generatedDir, { recursive: true });
    const copiedFile = path.resolve(config.paths.generatedDir, `Agenda_Mejorada_${ts}.xlsx`);
    await fs.copyFile(generatedPath, copiedFile);

    return {
      processType: resolvedType,
      output,
      outputPath: copiedFile,
      fileUrl: buildFileUrl(copiedFile),
      detection: null
    };
  }

  if (resolvedType === "ventas") {
    await fs.mkdir(config.paths.generatedDir, { recursive: true });
    const outputPath = path.resolve(config.paths.generatedDir, `Ventas_Mejoradas_${ts}.xlsx`);
    const output = await runLegacyVentas({ inputFile, outputFile: outputPath });
    return {
      processType: resolvedType,
      output,
      outputPath,
      fileUrl: buildFileUrl(outputPath),
      detection: null
    };
  }

  throw new Error("processType invalido. Usa: auto, pipeline, dashboard o ventas");
}

export async function generateSimulatedXlsx() {
  await fs.mkdir(config.paths.sampleDataDir, { recursive: true });
  const args = [config.python.simulatedXlsxScript, "--out", path.resolve(config.paths.sampleDataDir, "RP_Dashboard_Diario_SIMULADO.xlsx")];
  return runPythonScript(args, config.paths.backendRoot);
}
