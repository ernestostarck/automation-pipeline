import { Router } from "express";
import { requireAuth } from "../auth/auth.service.js";
import {
  getOverviewController,
  getRunByIdController,
  getRunResultsController,
  listRunsController
} from "./runs.controller.js";

export const runsRoutes = Router();

runsRoutes.get("/", requireAuth, listRunsController);
runsRoutes.get("/:id", requireAuth, getRunByIdController);
runsRoutes.get("/:id/results", requireAuth, getRunResultsController);

export const dashboardRoutes = Router();
dashboardRoutes.get("/overview", requireAuth, getOverviewController);
