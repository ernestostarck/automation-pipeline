import { passport, oauthEnabled } from "./passport.js";
import {
  getAuthStatus,
  getLocalAuthEnabled,
  loginLocal,
  registerLocal
} from "./auth.service.js";

export function status(req, res) {
  res.json(getAuthStatus(req.user));
}

export function loginOAuth(req, res, next) {
  if (getLocalAuthEnabled()) {
    return res.status(400).json({
      message: "OAuth2 deshabilitado. Usa /auth/local-login con correo y clave."
    });
  }

  if (!oauthEnabled) {
    return res.status(501).json({
      message: "OAuth2 no configurado. Completa .env con credenciales del proveedor."
    });
  }

  return passport.authenticate("provider")(req, res, next);
}

export async function loginLocalController(req, res, next) {
  try {
    const result = await loginLocal({
      email: req.body?.email,
      password: req.body?.password
    });

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    req.login(result.user, (error) => {
      if (error) {
        return next(error);
      }
      return res.json({ ok: true, user: result.user });
    });
  } catch (error) {
    next(error);
  }
}

export async function registerLocalController(req, res, next) {
  try {
    const result = await registerLocal({
      fullName: req.body?.fullName,
      email: req.body?.email,
      company: req.body?.company,
      password: req.body?.password
    });

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    req.login(result.user, (error) => {
      if (error) {
        return next(error);
      }
      return res.status(result.status).json({ ok: true, user: result.user });
    });
  } catch (error) {
    if (error?.code === "23505") {
      return res.status(409).json({ message: "El usuario ya existe" });
    }
    next(error);
  }
}

export function oauthCallback(req, res, next) {
  if (!oauthEnabled) {
    return res.redirect("/");
  }
  return passport.authenticate("provider", {
    failureRedirect: "/auth/failed"
  })(req, res, next);
}

export function oauthCallbackDone(_req, res) {
  res.redirect(process.env.FRONTEND_URL || "http://localhost:5173");
}

export function oauthFailed(_req, res) {
  res.status(401).json({ message: "No se pudo completar el login OAuth2" });
}

export function logoutController(req, res, next) {
  req.logout((error) => {
    if (error) {
      return next(error);
    }
    req.session.destroy(() => {
      res.clearCookie("sid");
      res.status(204).end();
    });
  });
}
