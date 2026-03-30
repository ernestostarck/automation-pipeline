import { BRANDING } from "../branding";

export function LandingMain({ t, features, onShowLogin, onShowRegister }) {
  return (
    <main className="landing-main">
      <section className="hero-section">
        <div className="hero-container">
          <span className="hero-kicker">{t("landing.kicker")}</span>
          <h1 className="hero-title">{t("landing.title")}</h1>
          <p className="hero-description">
            {t("landing.description", { appName: BRANDING.appName })}
          </p>
          <button type="button" className="btn btn-primary btn-lg" onClick={onShowLogin}>
            {t("landing.startNow")}
          </button>
        </div>
      </section>

      <section className="features-section">
        <div className="container-xl">
          <div className="section-header">
            <h2>{t("landing.featuresTitle")}</h2>
            <p>{t("landing.featuresSubtitle")}</p>
          </div>
          <div className="features-grid">
            {features.map((feature) => (
              <div key={feature.title} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="value-section">
        <div className="container-xl">
          <div className="value-grid">
            <article className="value-item">
              <h3>📊 Auto-detección por estructura</h3>
              <p>
                Nuestro motor identifica automáticamente si tu archivo contiene datos de ventas, operaciones,
                agendas o formatos mixtos. Luego ofrece procesamiento inteligente adaptado a tu necesidad.
              </p>
            </article>
            <article className="value-item">
              <h3>☁️ Soporta fuentes online</h3>
              <p>
                Integración directa con OneDrive, SharePoint y Google Sheets. Procesa archivos sin descargarlos,
                mantén sincronización automática entre sistemas.
              </p>
            </article>
            <article className="value-item">
              <h3>📈 Trazabilidad y auditoría</h3>
              <p>
                Cada automatización queda registrada en PostgreSQL con timestamps, usuario, parámetros y resultados.
                Perfecto para compliance y análisis de rendimiento.
              </p>
            </article>
            <article className="value-item">
              <h3>🔧 API REST moderna</h3>
              <p>
                Backend Node.js con sesiones persistentes. Endpoints listos para integración con herramientas
                externas, Zapier, Make.com u otros orquestadores.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container-xl">
          <div className="cta-card">
            <h2>{t("landing.ctaTitle")}</h2>
            <p>{t("landing.ctaText")}</p>
            <button type="button" className="btn btn-primary btn-lg" onClick={onShowRegister}>
              {t("landing.ctaButton")}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
