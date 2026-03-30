import { Router } from "express";
import { requireAuth } from "../auth/auth.service.js";
import { xlsxUpload } from "../infra/uploads/upload.middleware.js";
import { runAutomation } from "./automation.controller.js";

export const automationRoutes = Router();

automationRoutes.post("/run", requireAuth, xlsxUpload.single("file"), runAutomation);
