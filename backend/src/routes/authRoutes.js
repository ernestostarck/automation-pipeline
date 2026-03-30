import { Router } from "express";
import bcrypt from "bcryptjs";
import { config } from "../config.js";
import { pool } from "../db/pool.js";
import { passport, oauthEnabled } from "../auth/passport.js";
import { normalizeCompanyName, normalizeEmail } from "../utils/normalize.js";

export const authRoutes = Router();

const localAuthEnabled = !oauthEnabled && config.localAuth.enabled;

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim().toLowerCase());
}

function validateLoginCredentials(email, password) {
  const mail = String(email || "").trim().toLowerCase();
  const pass = String(password || "");

  if (!isValidEmail(mail)) {
    return { ok: false, message: "Correo electronico invalido" };
  }

  if (pass.length < 6 || pass.length > 200) {
    return { ok: false, message: "Clave invalida (6-200 caracteres)" };
  }

  return { ok: true, email: mail, password: pass };
}

function validateRegistration({ fullName, email, company, password }) {
  const name = String(fullName || "").trim();
  const mail = String(email || "").trim().toLowerCase();
  const comp = String(company || "").trim();
  const pass = String(password || "");

  if (name.length < 2 || name.length > 150) {
    return { ok: false, message: "Nombre invalido (2-150 caracteres)" };
  }

  if (!isValidEmail(mail)) {
    return { ok: false, message: "Correo electronico invalido" };
  }

  if (comp.length < 2 || comp.length > 150) {
    return { ok: false, message: "Empresa invalida (2-150 caracteres)" };
  }

  if (pass.length < 6 || pass.length > 200) {
    return { ok: false, message: "Clave invalida (6-200 caracteres)" };
  }

  return {
    ok: true,
    fullName: name,
    email: mail,
    company: comp,
    password: pass
  };
}

authRoutes.get("/status", (req, res) => {
  res.json({
    authenticated: Boolean(req.user),
    oauthEnabled,
    localAuthEnabled,
    user: req.user || null
  });
});

authRoutes.get("/login", (req, res, next) => {
  if (localAuthEnabled) {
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
});

authRoutes.post("/local-login", async (req, res, next) => {
  try {
    if (!localAuthEnabled) {
      return res.status(403).json({ message: "Login local deshabilitado" });
    }

    const validation = validateLoginCredentials(req.body?.email, req.body?.password);
    if (!validation.ok) {
      return res.status(400).json({ message: validation.message });
    }

    const lookup = await pool.query(
      `SELECT lu.id, lu.password_hash, lu.email, lu.full_name, lu.company,
              ou.id AS oauth_id, ou.provider, ou.provider_user_id, ou.display_name, ou.email
       FROM local_users lu
       JOIN oauth_users ou ON ou.id = lu.oauth_user_id
       WHERE lower(lu.email) = $1 AND ou.provider = 'local-dev'
       LIMIT 1`,
      [validation.email]
    );

    let authUser = lookup.rows[0] || null;
    let validPass = false;

    if (authUser) {
      validPass = await bcrypt.compare(validation.password, authUser.password_hash);
    }

    const validFallback =
      validation.email === String(config.localAuth.email || "").toLowerCase() &&
      validation.password === config.localAuth.password;

    if (!authUser && validFallback) {
      const passwordHash = await bcrypt.hash(validation.password, 10);
      const fallbackName = config.localAuth.fullName || "Usuario Demo";
      const fallbackCompany = config.localAuth.company || "SheetFlow Labs";

      const createdOauth = await pool.query(
        `INSERT INTO oauth_users (provider, provider_user_id, display_name, email)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (provider, provider_user_id)
         DO UPDATE SET display_name = EXCLUDED.display_name
         RETURNING id, provider, provider_user_id, display_name, email`,
        ["local-dev", validation.email, fallbackName, validation.email]
      );

      await pool.query(
        `INSERT INTO local_users (oauth_user_id, username, full_name, email, company, company_normalized, password_hash)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (email)
         DO UPDATE SET password_hash = EXCLUDED.password_hash,
                       full_name = EXCLUDED.full_name,
                       company = EXCLUDED.company,
                       company_normalized = EXCLUDED.company_normalized`,
        [createdOauth.rows[0].id, config.localAuth.username || "demo", fallbackName, validation.email, fallbackCompany, normalizeCompanyName(fallbackCompany), passwordHash]
      );

      authUser = {
        oauth_id: createdOauth.rows[0].id,
        provider: createdOauth.rows[0].provider,
        provider_user_id: createdOauth.rows[0].provider_user_id,
        display_name: createdOauth.rows[0].display_name,
        email: createdOauth.rows[0].email
      };
      validPass = true;
    }

    if (!authUser || !validPass) {
      return res.status(401).json({ message: "Credenciales invalidas" });
    }

    const dbUser = {
      id: authUser.oauth_id,
      provider: authUser.provider,
      provider_user_id: authUser.provider_user_id,
      display_name: authUser.display_name,
      email: authUser.email,
      company: authUser.company || null
    };

    req.login(dbUser, (error) => {
      if (error) {
        return next(error);
      }
      return res.json({ ok: true, user: dbUser });
    });
  } catch (error) {
    next(error);
  }
});

authRoutes.post("/local-register", async (req, res, next) => {
  try {
    if (!localAuthEnabled) {
      return res.status(403).json({ message: "Registro local deshabilitado" });
    }

    const validation = validateRegistration({
      fullName: req.body?.fullName,
      email: req.body?.email,
      company: req.body?.company,
      password: req.body?.password
    });
    if (!validation.ok) {
      return res.status(400).json({ message: validation.message });
    }

    const exists = await pool.query("SELECT 1 FROM local_users WHERE lower(email) = $1 LIMIT 1", [validation.email]);
    if (exists.rowCount) {
      return res.status(409).json({ message: "El correo ya esta registrado" });
    }

    const passwordHash = await bcrypt.hash(validation.password, 10);

    const createdOauth = await pool.query(
      `INSERT INTO oauth_users (provider, provider_user_id, display_name, email)
       VALUES ($1,$2,$3,$4)
       RETURNING id, provider, provider_user_id, display_name, email`,
      ["local-dev", validation.email, validation.fullName, validation.email]
    );

    await pool.query(
      `INSERT INTO local_users (oauth_user_id, username, full_name, email, company, company_normalized, password_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        createdOauth.rows[0].id,
        validation.email.split("@")[0],
        validation.fullName,
        validation.email,
        validation.company,
        normalizeCompanyName(validation.company),
        passwordHash
      ]
    );

    // TODO(phase-2-auth): agregar flujo de verificacion por correo con token expirable
    // antes de permitir el primer login, enviando enlace de activacion al usuario.
    req.login(createdOauth.rows[0], (error) => {
      if (error) {
        return next(error);
      }
      return res.status(201).json({ ok: true, user: createdOauth.rows[0] });
    });
  } catch (error) {
    if (error?.code === "23505") {
      return res.status(409).json({ message: "El usuario ya existe" });
    }
    next(error);
  }
});

authRoutes.get("/callback", (req, res, next) => {
  if (!oauthEnabled) {
    return res.redirect("/");
  }
  return passport.authenticate("provider", {
    failureRedirect: "/auth/failed"
  })(req, res, next);
}, (req, res) => {
  res.redirect(process.env.FRONTEND_URL || "http://localhost:5173");
});

authRoutes.get("/failed", (_req, res) => {
  res.status(401).json({ message: "No se pudo completar el login OAuth2" });
});

authRoutes.post("/logout", (req, res, next) => {
  req.logout((error) => {
    if (error) {
      return next(error);
    }
    req.session.destroy(() => {
      res.clearCookie("sid");
      res.status(204).end();
    });
  });
});
