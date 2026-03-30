import { Router } from "express";
import {
  loginLocalController,
  loginOAuth,
  logoutController,
  oauthCallback,
  oauthCallbackDone,
  oauthFailed,
  registerLocalController,
  status
} from "./auth.controller.js";

export const authRoutes = Router();

authRoutes.get("/status", status);
authRoutes.get("/login", loginOAuth);
authRoutes.post("/local-login", loginLocalController);
authRoutes.post("/local-register", registerLocalController);
authRoutes.get("/callback", oauthCallback, oauthCallbackDone);
authRoutes.get("/failed", oauthFailed);
authRoutes.post("/logout", logoutController);
