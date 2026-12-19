import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ArrowLeft, Bookmark, BookOpen, Heart, Home, ListMusic, Search, Settings } from "lucide-react";
import { usePublicData } from "../hooks/usePublicData";
import { usePreferences } from "../hooks/usePreferences";
import { NotificationCenter } from "./NotificationCenter";
import { PublicTextProvider, usePublicText } from "../lib/publicText";
import { OfflineControls } from "./OfflineControls";
import { getHymnSyncStatus, syncHymns } from "../lib/hymnSync";
import { initializeBundledHymnDatabase } from "../lib/bundledHymns";
import { DEFAULT_COPYRIGHT_TEXT, formatCopyrightText } from "../lib/copyright";
import { requestPublicDataRefresh } from "../lib/publicDataRefresh";
import { appConfig } from "../lib/liveConfig";
import { welcomeSeenKey } from "../lib/welcome";

const AUTO_SYNC_INTERVAL_MS = 60 * 1000;

export function PublicLayout() {
  const { pathname } = useLocation();
  const { data: config } = usePublicData("/config", "config", appConfig);
  const isStartupWelcome = pathname === "/"
    && window.sessionStorage.getItem(welcomeSeenKey) !== "true"
    && config?.welcomePage?.showWelcomePage === true;
  return <PublicTextProvider translations={config?.publicText}><PublicLayoutContent pathname={pathname} config={config} isWelcomePage={pathname === "/welcome" || isStartupWelcome} /></PublicTextProvider>;
}

function PublicLayoutContent({ pathname, config, isWelcomePage }) {
  const t = usePublicText();
  const preferences = usePreferences();
  const theme = preferences.settings.theme;
  const resumeHymnNumber = preferences.recentlyOpened?.[0]?.songNumber;
  const resumeHymnLabel = resumeHymnNumber ? t("nav.returnToHymn", { number: resumeHymnNumber }) : "";
  const showResumeHymn = resumeHymnNumber
    && pathname !== "/"
    && pathname !== "/hymns"
    && pathname !== `/hymn/${resumeHymnNumber}`;

  useEffect(() => {
    const isDark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const root = document.documentElement;
    root.dataset.theme = isDark ? "dark" : "light";
    if (config?.theme) {
      const configuredPrimary = config.theme.primaryColor || "#1a237e";
      root.style.setProperty("--primary", isDark ? "#a5b4fc" : configuredPrimary);
      root.style.setProperty("--primary-strong", isDark ? "#3949ab" : configuredPrimary);
      root.style.setProperty("--accent", config.theme.accentColor || "#ffd700");
      root.style.setProperty("--page-bg", isDark ? "#121826" : config.theme.backgroundColor || "#faf9f6");
      root.style.setProperty("--text", isDark ? "#f5f6fb" : config.theme.textColor || "#1a1a1a");
      root.style.fontFamily = `${config.theme.fontFamily || "Charis"}, Georgia, serif`;
      root.style.setProperty("--card-radius", `${config.theme.borderRadius || 12}px`);
    }
  }, [config, theme]);

  useEffect(() => {
    initializeBundledHymnDatabase().catch((error) => {
      console.error("Could not initialize the bundled hymn database.", error);
      window.dispatchEvent(new CustomEvent("offlinestorageerror", { detail: error.message }));
    });
  }, []);

  useEffect(() => {
    if (!preferences.settings.keepScreenAwake || !("wakeLock" in navigator)) return undefined;
    let lock;
    let active = true;
    navigator.wakeLock.request("screen").then((value) => {
      lock = value;
      if (!active) value.release();
    }).catch(() => {});
    return () => { active = false; lock?.release(); };
  }, [preferences.settings.keepScreenAwake]);

  useEffect(() => {
    const requestSync = () => {
      if (!navigator.onLine) return;
      requestPublicDataRefresh();
      if (getHymnSyncStatus().error !== "network") syncHymns().catch(() => {});
    };
    const requestSyncOnReconnect = () => {
      requestPublicDataRefresh();
      syncHymns({ force: true }).catch(() => {});
    };
    const requestSyncWhenVisible = () => {
      if (document.visibilityState === "visible") requestSync();
    };
    const interval = window.setInterval(requestSyncWhenVisible, AUTO_SYNC_INTERVAL_MS);

    requestSync();
    window.addEventListener("online", requestSyncOnReconnect);
    document.addEventListener("visibilitychange", requestSyncWhenVisible);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("online", requestSyncOnReconnect);
      document.removeEventListener("visibilitychange", requestSyncWhenVisible);
    };
  }, []);

  const title = config?.welcomePage?.title || "Nuer SDA Hymnal";
  const copyrightText = formatCopyrightText(config?.copyrightText ?? DEFAULT_COPYRIGHT_TEXT);
  return (
    <div className={`app-shell${isWelcomePage ? " welcome-shell" : ""}`}>
      {!isWelcomePage && <header className="site-header">
        <Link className="brand" to="/hymns"><span className="brand-mark">♪</span><span>{title}<small>{t("nav.appSubtitle")}</small></span></Link>
        <nav className="desktop-nav" aria-label={t("nav.mainAria")}>
          <NavLink to="/hymns" aria-label={t("nav.home")} title={t("nav.home")}><Home size={17} /><span className="nav-label">{t("nav.home")}</span></NavLink>
          <NavLink to="/search" aria-label={t("nav.search")} title={t("nav.search")}><Search size={17} /><span className="nav-label">{t("nav.search")}</span></NavLink>
          <NavLink to="/favorites" aria-label={t("nav.favorites")} title={t("nav.favorites")}><Heart size={17} /><span className="nav-label">{t("nav.favorites")}</span></NavLink>
          <NavLink to="/bookmarks" aria-label={t("nav.bookmarks")} title={t("nav.bookmarks")}><Bookmark size={17} /><span className="nav-label">{t("nav.bookmarks")}</span></NavLink>
          <NavLink to="/playlists" aria-label={t("nav.playlists")} title={t("nav.playlists")}><ListMusic size={17} /><span className="nav-label">{t("nav.playlists")}</span></NavLink>
          <NavLink to="/settings" aria-label={t("nav.settings")} title={t("nav.settings")}><Settings size={17} /><span className="nav-label">{t("nav.settings")}</span></NavLink>
          {config?.welcomePage?.showWelcomePage !== false && <NavLink to="/welcome" aria-label={t("nav.welcome")} title={t("nav.welcome")}><BookOpen size={17} /><span className="nav-label">{t("nav.welcome")}</span></NavLink>}
        </nav>
        <div className="header-end"><OfflineControls /><NotificationCenter /><Link className="admin-link" to="/admin/login" aria-label={t("nav.portalAria")}>{t("nav.portal")}</Link><Link className="mobile-search" to="/search" aria-label={t("nav.searchAria")}><Search /></Link></div>
      </header>}
      <main className={`page-main${isWelcomePage ? " welcome-page-main" : ""}`}>
        {showResumeHymn && !isWelcomePage && <Link className="back-link" to={`/hymn/${resumeHymnNumber}`}><ArrowLeft size={17} />{resumeHymnLabel}</Link>}
        <Outlet />
      </main>
      {!isWelcomePage && <footer className="site-footer">{title} <span>·</span> {t("nav.footerSuffix")}{copyrightText && <> <span>·</span> {copyrightText}</>}<nav className="footer-pages" aria-label="Information"><Link to="/about">{t("nav.about")}</Link><Link to="/contact">{t("nav.contact")}</Link></nav></footer>}
      {!isWelcomePage && <div className="mobile-bottom-nav">
        <NavLink to="/hymns"><Home size={18} /><small>{t("nav.home")}</small></NavLink>
        <NavLink to="/search"><Search size={18} /><small>{t("nav.search")}</small></NavLink>
        <NavLink to="/favorites"><Heart size={18} /><small>{t("nav.saved")}</small></NavLink>
        <NavLink to="/playlists"><ListMusic size={18} /><small>{t("nav.playlists")}</small></NavLink>
        <NavLink to="/settings"><Settings size={18} /><small>{t("nav.settings")}</small></NavLink>
        {config?.welcomePage?.showWelcomePage !== false && <NavLink to="/welcome"><BookOpen size={18} /><small>{t("nav.welcome")}</small></NavLink>}
        <NavLink to="/admin/login" aria-label={t("nav.portalAria")}><small>{t("nav.portal")}</small></NavLink>
      </div>}
    </div>
  );
}
