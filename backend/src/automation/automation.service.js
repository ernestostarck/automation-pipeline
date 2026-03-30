import { config } from "../config.js";
import { safeUnlink } from "../infra/fs.js";
import { downloadRemoteWorkbook } from "../services/remoteWorkbook.js";
import { processWorkbookInternal } from "../services/pythonBridge.js";
import {
  createAutomationRun,
  getUserCompanyNormalized
} from "./run.repository.js";

export async function runAutomationFromUpload({ userId, uploadedPath, originalName, processType, writeBack }) {
  const startedAt = Date.now();
  const companyName = await getUserCompanyNormalized(userId);

  try {
    const result = await processWorkbookInternal({
      inputFile: uploadedPath,
      processType,
      writeBack
    });

    await createAutomationRun({
      userId,
      companyName,
      sourceKind: "upload",
      sourceName: originalName,
      requestedProcessType: processType,
      detectedProcessType: result.processType,
      detectionConfidence: result.detection?.confidence || null,
      status: "success",
      durationMs: Date.now() - startedAt,
      message: "Procesamiento exitoso desde upload",
      outputFileUrl: result.fileUrl || null
    });

    return {
      ok: true,
      originalName,
      ...result
    };
  } catch (error) {
    await createAutomationRun({
      userId,
      companyName,
      sourceKind: "upload",
      sourceName: originalName || null,
      requestedProcessType: processType || "auto",
      status: "error",
      durationMs: Date.now() - startedAt,
      message: error.message
    });
    throw error;
  } finally {
    await safeUnlink(uploadedPath);
  }
}

export async function runAutomationFromRemote({ userId, sourceUrl, processType, writeBack }) {
  let downloadedPath = null;
  const startedAt = Date.now();
  const companyName = await getUserCompanyNormalized(userId);

  try {
    const remote = await downloadRemoteWorkbook({
      sourceUrl,
      destinationDir: config.paths.uploadsDir
    });

    downloadedPath = remote.localPath;

    const result = await processWorkbookInternal({
      inputFile: remote.localPath,
      processType,
      writeBack
    });

    await createAutomationRun({
      userId,
      companyName,
      sourceKind: "remote",
      sourceName: remote.sourceType,
      sourceUrl: remote.normalizedUrl,
      requestedProcessType: processType,
      detectedProcessType: result.processType,
      detectionConfidence: result.detection?.confidence || null,
      status: "success",
      durationMs: Date.now() - startedAt,
      message: "Procesamiento exitoso desde URL",
      outputFileUrl: result.fileUrl || null
    });

    return {
      ok: true,
      sourceType: remote.sourceType,
      normalizedUrl: remote.normalizedUrl,
      ...result
    };
  } catch (error) {
    await createAutomationRun({
      userId,
      companyName,
      sourceKind: "remote",
      sourceName: null,
      sourceUrl: sourceUrl || null,
      requestedProcessType: processType || "auto",
      status: "error",
      durationMs: Date.now() - startedAt,
      message: error.message
    });
    throw error;
  } finally {
    await safeUnlink(downloadedPath);
  }
}
