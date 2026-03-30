import {
  runAutomationFromRemote,
  runAutomationFromUpload
} from "./automation.service.js";
import { safeUnlink } from "../infra/fs.js";

export async function runFromUpload(req, res, next) {
  const uploadedPath = req.file?.path;
  try {
    if (!uploadedPath) {
      return res.status(400).json({ message: "Debes subir un archivo .xlsx en el campo 'file'" });
    }

    const processType = req.body?.processType || "auto";
    const writeBack = String(req.body?.writeBack ?? "true").toLowerCase() !== "false";

    const result = await runAutomationFromUpload({
      userId: req.user?.id || null,
      uploadedPath,
      originalName: req.file.originalname,
      processType,
      writeBack
    });

    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

export async function runFromRemote(req, res, next) {
  try {
    const sourceUrl = req.body?.sourceUrl;
    if (!sourceUrl) {
      return res.status(400).json({ message: "Debes ingresar una URL valida para procesar el archivo online." });
    }

    const processType = req.body?.processType || "auto";
    const writeBack = Boolean(req.body?.writeBack ?? true);

    const result = await runAutomationFromRemote({
      userId: req.user?.id || null,
      sourceUrl,
      processType,
      writeBack
    });

    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

export async function runAutomation(req, res, next) {
  // Endpoint canonical de orquestación.
  // Si llega archivo multipart -> upload; si llega sourceUrl -> remote.
  if (req.file?.path) {
    return runFromUpload(req, res, next);
  }
  if (!req.body?.sourceUrl) {
    return res.status(400).json({ message: "Debes subir un archivo .xlsx o enviar sourceUrl para ejecutar la automatizacion." });
  }
  return runFromRemote(req, res, next);
}
