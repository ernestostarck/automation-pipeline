import { useEffect, useState } from "react";
import { getAuthStatusService, loginService, logoutService, registerService } from "./auth/auth.service";
import { triggerRemoteAutomation, triggerUploadAutomation } from "./automation/automation.service";
import { Header } from "./components/Header";
import { AuthModal } from "./components/AuthModal";
import { LandingMain } from "./components/LandingMain";
import { RunHistoryTable } from "./components/RunHistoryTable";
import { TaskTable } from "./components/TaskTable";
import { AutomationPanel } from "./components/dashboard/AutomationPanel";
import { OverviewPanel } from "./components/dashboard/OverviewPanel";
import { ProfilePanel } from "./components/dashboard/ProfilePanel";
import { ResultsViewer } from "./components/dashboard/ResultsViewer";
import { TEXTS } from "./i18n/texts";
import { MainLayout } from "./layout/MainLayout";
import { Sidebar } from "./layout/Sidebar";
import { getOverviewService, getRunResultsService, getRunsService, getTasksService } from "./runs/run.service";
import { usePolling } from "./shared/usePolling";

export function App() {
  const MAX_UPLOAD_MB = Number(import.meta.env.VITE_MAX_UPLOAD_MB || 15);
  const [language, setLanguage] = useState(() => localStorage.getItem("sf-language") || "es");
  const [theme, setTheme] = useState(() => localStorage.getItem("sf-theme") || "light");
  const [auth, setAuth] = useState({ authenticated: false, oauthEnabled: false });
  const [tasks, setTasks] = useState([]);
  const [runs, setRuns] = useState([]);
  const [overview, setOverview] = useState({
    totalTasks: 0,
    pendingTasks: 0,
    totalRuns: 0,
    successRuns: 0,
    errorRuns: 0
  });
  const [message, setMessage] = useState("Cargando...");
  const [loading, setLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login");
  const [remoteUrl, setRemoteUrl] = useState("");
  const [writeBack, setWriteBack] = useState(true);
  const [showCharts, setShowCharts] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [activePanel, setActivePanel] = useState("overview");
  const [selectedRunId, setSelectedRunId] = useState(null);
  const [runResults, setRunResults] = useState(null);
  const [loadingRunResults, setLoadingRunResults] = useState(false);

  const texts = TEXTS[language] || TEXTS.es;
  const t = (key, params = {}) => {
    const value = key.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), texts) || key;
    return String(value).replace(/\{(\w+)\}/g, (_, token) => params[token] ?? "");
  };

  const features = [
    { icon: "📊", title: t("features.f1Title"), text: t("features.f1Text") },
    { icon: "☁️", title: t("features.f2Title"), text: t("features.f2Text") },
    { icon: "📈", title: t("features.f3Title"), text: t("features.f3Text") },
  ];
  const failPrefix = language === "en" ? "Error" : "Fallo";

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("sf-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("sf-language", language);
  }, [language]);

  const sidebarOptions = [
    { id: "overview", label: t("sidebar.overview"), hint: t("sidebar.overviewHint") },
    { id: "automation", label: t("sidebar.automation"), hint: t("sidebar.automationHint") },
    { id: "tasks", label: t("sidebar.tasks"), hint: t("sidebar.tasksHint") },
    { id: "history", label: t("sidebar.history"), hint: t("sidebar.historyHint") },
    { id: "profile", label: t("sidebar.profile"), hint: t("sidebar.profileHint") },
  ];

  function getFriendlyErrorMessage(error, fallback) {
    const responseMessage = error?.response?.data?.message;
    if (responseMessage) {
      return responseMessage;
    }
    if (error?.code === "ECONNABORTED") {
      return t("messages.timeout");
    }
    return fallback;
  }

  async function refreshAuthAndData() {
    try {
      const authStatus = await getAuthStatusService();
      setAuth(authStatus);

      if (authStatus.authenticated) {
        const [dbTasks, history, aggregated] = await Promise.all([getTasksService(), getRunsService(), getOverviewService()]);
        setTasks(dbTasks);
        setRuns(history);
        setOverview(aggregated);
        setMessage(t("messages.authLoaded", { count: dbTasks.length }));
      } else {
        setTasks([]);
        setRuns([]);
        setOverview({ totalTasks: 0, pendingTasks: 0, totalRuns: 0, successRuns: 0, errorRuns: 0 });
        setMessage(authStatus.localAuthEnabled
          ? t("messages.promptLogin")
          : authStatus.oauthEnabled
            ? t("messages.promptOAuth")
            : t("messages.promptConfig"));
      }
    } catch (error) {
      setMessage(`Error: ${getFriendlyErrorMessage(error, t("messages.loadError"))}`);
    }
  }

  async function refreshOperationalData() {
    if (!auth.authenticated) {
      return;
    }
    try {
      const [dbTasks, history, aggregated] = await Promise.all([getTasksService(), getRunsService(), getOverviewService()]);
      setTasks(dbTasks);
      setRuns(history);
      setOverview(aggregated);
    } catch {
      // Se mantiene el último estado observable para evitar ruido visual.
    }
  }

  usePolling(refreshOperationalData, 5000, auth.authenticated);

  useEffect(() => {
    async function fetchRunResults() {
      if (!selectedRunId) {
        setRunResults(null);
        return;
      }
      setLoadingRunResults(true);
      try {
        const result = await getRunResultsService(selectedRunId);
        setRunResults(result);
      } catch {
        setRunResults(null);
      } finally {
        setLoadingRunResults(false);
      }
    }

    fetchRunResults();
  }, [selectedRunId]);

  useEffect(() => {
    refreshAuthAndData();
  }, []);

  async function handleLocalLogin(email, password) {
    setAuthMessage(t("messages.loginStart"));
    setLoginLoading(true);
    try {
      await loginService(email, password);
      setAuthMessage(t("messages.loginSuccess"));
      await wait(450);
      setAuthModalOpen(false);
      setAuthMessage("");
      await refreshAuthAndData();
    } catch (error) {
      setAuthMessage(`${failPrefix}: ${getFriendlyErrorMessage(error, t("messages.loginError"))}`);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLocalRegister(name, email, company, password) {
    setAuthMessage(t("messages.registerStart"));
    setRegisterLoading(true);
    try {
      await registerService(name, email, company, password);
      setAuthMessage(t("messages.registerSuccess"));
      await wait(700);
      setAuthModalOpen(false);
      setAuthMessage("");
      await refreshAuthAndData();
    } catch (error) {
      setAuthMessage(`${failPrefix}: ${getFriendlyErrorMessage(error, t("messages.registerError"))}`);
    } finally {
      setRegisterLoading(false);
    }
  }

  async function handleLogout() {
    await logoutService();
    await refreshAuthAndData();
  }

  async function handleProcessUpload(file) {
    if (!file) {
      setMessage(t("messages.uploadSelect"));
      return;
    }

    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      setMessage(t("messages.uploadTooLarge", { max: MAX_UPLOAD_MB }));
      return;
    }

    setLoading(true);
    setDownloadUrl("");
    try {
      const result = await triggerUploadAutomation(file, writeBack);
      const outputPath = result.outputPath ? ` | Salida: ${result.outputPath}` : "";
      const detection = result.detection
        ? ` | Detectado: ${result.detection.processType} (${result.detection.confidence})`
        : "";
      const adaptive = result.adaptive
        ? ` | Adaptado desde hoja: ${result.adaptive.analyzedSheet} | Dominio: ${result.adaptive.domain} | Columnas: ${result.adaptive.columnsDetected.length}`
        : "";
      setMessage(t("messages.uploadDone", {
        type: result.processType,
        name: result.originalName,
        extra: `${detection}${adaptive}${outputPath}`
      }));
      setDownloadUrl(result.fileUrl || "");
      await refreshAuthAndData();
    } catch (error) {
      setMessage(`${failPrefix}: ${getFriendlyErrorMessage(error, t("messages.uploadError"))}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleProcessRemote(event) {
    event.preventDefault();
    if (!remoteUrl.trim()) {
      setMessage(t("messages.urlMissing"));
      return;
    }

    setLoading(true);
    setDownloadUrl("");
    try {
      const result = await triggerRemoteAutomation(remoteUrl.trim(), writeBack);
      const outputPath = result.outputPath ? ` | Salida: ${result.outputPath}` : "";
      const detection = result.detection
        ? ` | Detectado: ${result.detection.processType} (${result.detection.confidence})`
        : "";
      const adaptive = result.adaptive
        ? ` | Adaptado desde hoja: ${result.adaptive.analyzedSheet} | Dominio: ${result.adaptive.domain} | Columnas: ${result.adaptive.columnsDetected.length}`
        : "";
      setMessage(t("messages.urlDone", {
        type: result.processType,
        extra: `${detection}${adaptive}${outputPath}`
      }));
      setDownloadUrl(result.fileUrl || "");
      await refreshAuthAndData();
    } catch (error) {
      setMessage(`${failPrefix}: ${getFriendlyErrorMessage(error, t("messages.urlError"))}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <Header
        authenticated={auth.authenticated}
        onLogout={handleLogout}
        onShowProfile={() => setActivePanel("profile")}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        language={language}
        onToggleLanguage={() => setLanguage((prev) => (prev === "es" ? "en" : "es"))}
        t={t}
        onShowLogin={() => {
          setAuthModalMode("login");
          setAuthModalOpen(true);
        }}
        onShowRegister={() => {
          setAuthModalMode("register");
          setAuthModalOpen(true);
        }}
      />

      {!auth.authenticated ? (
        <LandingMain
          t={t}
          features={features}
          onShowLogin={() => {
            setAuthModalMode("login");
            setAuthModalOpen(true);
          }}
          onShowRegister={() => {
            setAuthModalMode("register");
            setAuthModalOpen(true);
          }}
        />
      ) : (
        <MainLayout
          sidebar={(
            <Sidebar
              t={t}
              options={sidebarOptions}
              activePanel={activePanel}
              onSelectPanel={setActivePanel}
            />
          )}
        >
          {activePanel === "overview" ? (
            <OverviewPanel
              t={t}
              overview={overview}
              message={message}
              showCharts={showCharts}
              language={language}
            />
          ) : null}

          {activePanel === "automation" ? (
            <AutomationPanel
              t={t}
              language={language}
              auth={auth}
              loading={loading}
              remoteUrl={remoteUrl}
              setRemoteUrl={setRemoteUrl}
              writeBack={writeBack}
              setWriteBack={setWriteBack}
              showCharts={showCharts}
              setShowCharts={setShowCharts}
              downloadUrl={downloadUrl}
              latestRun={runs[0] || null}
              maxUploadMb={MAX_UPLOAD_MB}
              onProcessUpload={handleProcessUpload}
              onProcessRemote={handleProcessRemote}
            />
          ) : null}

          {activePanel === "tasks" ? (
            <section className="card border-0 shadow-sm">
              <div className="card-body">
                <h2 className="h5 mb-3">{t("dashboard.tasksTitle")}</h2>
                <TaskTable tasks={tasks} language={language} />
              </div>
            </section>
          ) : null}

          {activePanel === "history" ? (
            <>
              <section className="card border-0 shadow-sm">
                <div className="card-body">
                  <h2 className="h5 mb-3">{t("dashboard.historyTitle")}</h2>
                  <RunHistoryTable runs={runs} language={language} />
                </div>
              </section>
              <ResultsViewer
                language={language}
                t={t}
                selectedRunId={selectedRunId}
                runResults={runResults}
                loadingRunResults={loadingRunResults}
                onSelectRun={setSelectedRunId}
                runs={runs}
              />
            </>
          ) : null}

          {activePanel === "profile" ? <ProfilePanel t={t} auth={auth} /> : null}
        </MainLayout>
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthMessage("");
        }}
        onLogin={handleLocalLogin}
        onRegister={handleLocalRegister}
        language={language}
        t={t}
        loginLoading={loginLoading}
        registerLoading={registerLoading}
        message={authMessage}
        initMode={authModalMode}
      />
    </div>
  );
}
