export function ProfilePanel({ t, auth }) {
  return (
    <section className="card border-0 shadow-sm">
      <div className="card-body">
        <h2 className="h5 mb-2">{t("dashboard.profileTitle")}</h2>
        <p className="text-muted mb-3">{t("dashboard.profileDesc")}</p>

        <div className="row g-3">
          <div className="col-md-6">
            <div className="profile-item card border-0">
              <div className="card-body">
                <small className="text-muted d-block">{t("dashboard.profileName")}</small>
                <strong>{auth.user?.display_name || auth.user?.full_name || "-"}</strong>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="profile-item card border-0">
              <div className="card-body">
                <small className="text-muted d-block">{t("dashboard.profileEmail")}</small>
                <strong>{auth.user?.email || "-"}</strong>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="profile-item card border-0">
              <div className="card-body">
                <small className="text-muted d-block">{t("dashboard.profileCompany")}</small>
                <strong>{auth.user?.company || "-"}</strong>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="profile-item card border-0">
              <div className="card-body">
                <small className="text-muted d-block">{t("dashboard.profileProvider")}</small>
                <strong>{auth.user?.provider || "local-dev"}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
