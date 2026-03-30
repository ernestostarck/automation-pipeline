export function MainLayout({ sidebar, children }) {
  return (
    <main className="saas-dashboard container-xl py-4 py-lg-5">
      <div className="dashboard-layout">
        {sidebar}
        <section className="dashboard-content">{children}</section>
      </div>
    </main>
  );
}
