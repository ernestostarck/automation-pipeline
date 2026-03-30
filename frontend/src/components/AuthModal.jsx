import { useEffect, useState } from "react";

export function AuthModal({
  isOpen,
  onClose,
  onLogin,
  onRegister,
  loginLoading,
  registerLoading,
  message,
  initMode = "login",
  language = "es",
  t
}) {
  const [authMode, setAuthMode] = useState("login");
  const [localEmail, setLocalEmail] = useState("demo@local.dev");
  const [localPassword, setLocalPassword] = useState("demo123");
  const [registerName, setRegisterName] = useState("Usuario Demo");
  const [registerCompany, setRegisterCompany] = useState("SheetFlow Labs");
  const [showPassword, setShowPassword] = useState(false);

  const isLoading = authMode === "login" ? loginLoading : registerLoading;
  const messageNormalized = String(message || "").toLowerCase();
  const isErrorMessage = messageNormalized.startsWith("fallo") || messageNormalized.startsWith("error");
  const translate = t || ((key, fallback) => fallback || key);
  const loadingLabel = authMode === "login"
    ? translate("messages.loginStart", "Iniciando sesión...")
    : translate("messages.registerStart", "Registrando usuario...");

  useEffect(() => {
    if (isOpen) {
      setAuthMode(initMode);
    }
  }, [isOpen, initMode]);

  const handleLoginSubmit = (event) => {
    event.preventDefault();
    onLogin(localEmail, localPassword);
  };

  const handleRegisterSubmit = (event) => {
    event.preventDefault();
    onRegister(registerName, localEmail, registerCompany, localPassword);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="auth-overlay position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ zIndex: 1055 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label={language === "en" ? "Authentication" : "Autenticación"}
    >
      <div className="auth-shell w-100" style={{ maxWidth: "820px" }} onMouseDown={(event) => event.stopPropagation()}>
        <div className="auth-modal modal-content border-0 shadow-lg">
          <div className="modal-header border-bottom-0 pb-0 auth-modal-header">
            <div className="auth-header-copy">
              <span className="auth-badge">Enterprise Access</span>
              <h2 className="auth-title mb-1">{authMode === "register"
                ? (language === "en" ? "Create team account" : "Crear cuenta de equipo")
                : (language === "en" ? "Secure platform access" : "Acceso seguro a la plataforma")}</h2>
              <p className="auth-subtitle mb-0">
                {authMode === "register"
                  ? (language === "en"
                    ? "Set up your account to collaborate with your company in shared automations."
                    : "Configura tu cuenta para colaborar con tu empresa en automatizaciones compartidas.")
                  : (language === "en"
                    ? "Sign in to continue with your automated processes and reports."
                    : "Inicia sesión para continuar con tus procesos y reportes automatizados.")}
              </p>
            </div>
            <button
              type="button"
              className="btn-close auth-close"
              onClick={onClose}
              aria-label={language === "en" ? "Close" : "Cerrar"}
            />
          </div>
          <div className="modal-body px-4 px-md-5 pt-0 pb-4">
            {message ? <div className={`auth-feedback mb-3 ${isErrorMessage ? "is-error" : "is-success"}`}>{message}</div> : null}

            <div className="auth-mode-switch mb-4" role="group" aria-label="Modo autenticación">
              <button
                type="button"
                className={`auth-mode-btn ${authMode === "login" ? "active" : ""}`}
                onClick={() => setAuthMode("login")}
              >
                {translate("header.login", language === "en" ? "Sign in" : "Iniciar sesión")}
              </button>
              <button
                type="button"
                className={`auth-mode-btn ${authMode === "register" ? "active" : ""}`}
                onClick={() => setAuthMode("register")}
              >
                {translate("header.register", language === "en" ? "Sign up" : "Registrarse")}
              </button>
            </div>

            <form
              className="row g-3"
              onSubmit={authMode === "register" ? handleRegisterSubmit : handleLoginSubmit}
            >
              {authMode === "register" ? (
                <div className="col-12">
                  <label className="form-label auth-label">{language === "en" ? "Full name" : "Nombre completo"}</label>
                  <input
                    className="form-control auth-input"
                    type="text"
                    placeholder={language === "en" ? "Ex: Maria Garcia" : "Ej: María García"}
                    value={registerName}
                    onChange={(event) => setRegisterName(event.target.value)}
                  />
                </div>
              ) : null}

              <div className="col-12">
                <label className="form-label auth-label">{language === "en" ? "Email" : "Correo electrónico"}</label>
                <input
                  className="form-control auth-input"
                  type="email"
                  placeholder={language === "en" ? "Ex: you@company.com" : "Ej: tu@empresa.com"}
                  value={localEmail}
                  onChange={(event) => setLocalEmail(event.target.value)}
                />
              </div>

              {authMode === "register" ? (
                <div className="col-12">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <label className="form-label auth-label mb-0">{language === "en" ? "Company or team" : "Empresa o equipo"}</label>
                    <small className="badge auth-team-badge">{language === "en" ? "Shared workspace" : "Workspace compartido"}</small>
                  </div>
                  <input
                    className="form-control auth-input"
                    type="text"
                    placeholder={language === "en"
                      ? "Ex: Acme Inc. (same company name shares tasks)"
                      : "Ej: Acme Inc. (otros del mismo nombre verán tus tareas)"}
                    value={registerCompany}
                    onChange={(event) => setRegisterCompany(event.target.value)}
                  />
                  <small className="text-muted d-block mt-2 auth-help">
                    {language === "en"
                      ? "Users who type the same company name can view and collaborate on the same automations."
                      : "Los usuarios que escriban el mismo nombre de empresa podrán ver y colaborar en las mismas automatizaciones."}
                  </small>
                </div>
              ) : null}

              <div className="col-12">
                <label className="form-label auth-label">{language === "en" ? "Password" : "Contraseña"}</label>
                <div className="input-group auth-password-group">
                  <input
                    className="form-control auth-input"
                    type={showPassword ? "text" : "password"}
                    placeholder={language === "en" ? "At least 6 characters" : "Mínimo 6 caracteres"}
                    value={localPassword}
                    onChange={(event) => setLocalPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    className="btn auth-password-toggle"
                    aria-label={showPassword
                      ? (language === "en" ? "Hide password" : "Ocultar contraseña")
                      : (language === "en" ? "Show password" : "Mostrar contraseña")}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M3 3L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        <path d="M10.6 10.6A2 2 0 0013.4 13.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        <path d="M9.36 5.37A11.91 11.91 0 0112 5c5.23 0 8.62 3.77 9.8 6.08a1.92 1.92 0 010 1.83 15.55 15.55 0 01-3.17 4.17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        <path d="M6.21 6.22A15.5 15.5 0 002.2 11.08a1.92 1.92 0 000 1.83C3.38 15.22 6.77 19 12 19c1.64 0 3.1-.37 4.37-.95" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M2.25 12s3.5-7 9.75-7 9.75 7 9.75 7-3.5 7-9.75 7-9.75-7-9.75-7z" stroke="currentColor" strokeWidth="1.8" />
                        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="col-12">
                <button className="btn btn-primary w-100 auth-submit-btn" type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <span className="auth-loading-copy">
                      <span>{loadingLabel}</span>
                      <span className="auth-loading-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span>
                    </span>
                  ) : authMode === "register"
                    ? (language === "en" ? "Create account" : "Crear cuenta")
                    : (language === "en" ? "Sign in" : "Entrar")}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
