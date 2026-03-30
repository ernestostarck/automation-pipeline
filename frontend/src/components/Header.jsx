import { BRANDING } from "../branding";

export function Header({
  authenticated,
  onLogout,
  onShowLogin,
  onShowRegister,
  onShowProfile,
  theme = "light",
  onToggleTheme,
  language = "es",
  onToggleLanguage,
  t
}) {
  const translate = t || ((key, fallback) => fallback || key);

  return (
    <header className="p-3 mb-4 border-bottom bg-white">
      <div className="container d-flex flex-wrap align-items-center justify-content-between">
        <div>
          <h1 className="h4 mb-0">{BRANDING.appName}</h1>
        </div>
        <div>
          {authenticated ? (
            <div className="d-flex gap-2 align-items-center header-actions-auth">
              <button className="btn btn-outline-primary header-profile-btn" onClick={() => onShowProfile?.()}>
                <span className="header-btn-icon" aria-hidden="true">👤</span>
                <span>{translate("header.profile", "Perfil")}</span>
              </button>

              <button
                className="btn btn-outline-secondary header-theme-btn"
                onClick={() => onToggleTheme?.()}
                aria-label={theme === "dark"
                  ? translate("header.lightMode", "Modo claro")
                  : translate("header.darkMode", "Modo oscuro")}
                title={theme === "dark"
                  ? translate("header.lightMode", "Modo claro")
                  : translate("header.darkMode", "Modo oscuro")}
              >
                {theme === "dark" ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M12 2V5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M12 19V22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M2 12H5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M19 12H22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M4.93 4.93L7.05 7.05" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M16.95 16.95L19.07 19.07" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M16.95 7.05L19.07 4.93" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M4.93 19.07L7.05 16.95" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M20.15 14.2A8.5 8.5 0 119.8 3.85a7 7 0 0010.35 10.35z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>

              <button className="btn btn-outline-secondary header-lang-pill" onClick={() => onToggleLanguage?.()}>
                <span aria-hidden="true">{language === "es" ? "🇪🇸" : "🇺🇸"}</span>
                <span>{language === "es" ? "ES" : "EN"}</span>
              </button>

              <button className="btn btn-outline-danger" onClick={onLogout}>{translate("header.logout", "Cerrar sesión")}</button>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <button className="btn btn-outline-primary" onClick={() => onShowLogin?.()}>{translate("header.login", "Iniciar sesión")}</button>
              <button className="btn btn-primary" onClick={() => onShowRegister?.()}>{translate("header.register", "Registrarse")}</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
