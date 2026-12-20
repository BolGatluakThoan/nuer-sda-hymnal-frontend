import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PublicLayout } from "./components/PublicLayout";
import { HomePage } from "./pages/HomePage";
import { SearchPage } from "./pages/SearchPage";
import { HymnDetailPage } from "./pages/HymnDetailPage";
import { FavoritesPage } from "./pages/FavoritesPage";
import { BookmarksPage } from "./pages/BookmarksPage";
import { PlaylistsPage, PlaylistDetailPage } from "./pages/PlaylistsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { WelcomePage } from "./pages/WelcomePage";
import { AboutPage, ContactPage } from "./pages/InfoPages";
import { WorshipPage, ProjectionPage } from "./pages/WorshipPage";
import { AdminApp } from "./pages/AdminApp";
import { usePublicData } from "./hooks/usePublicData";
import { useEffect, useState } from "react";
import { appStartedKey, shouldShowWelcome, welcomeSeenKey } from "./lib/welcome";
import { appConfig } from "./lib/liveConfig";
import { OtaUpdatePrompt } from "./components/OtaUpdatePrompt";
import { notifyOtaAppReady } from "./lib/otaUpdates";

function HomeGate() {
  const { data: config } = usePublicData("/config", "config", appConfig);
  const [firstLaunchThisSession] = useState(() => window.sessionStorage.getItem(appStartedKey) !== "true");
  const welcomeSeen = window.sessionStorage.getItem(welcomeSeenKey) === "true";

  useEffect(() => {
    window.sessionStorage.setItem(appStartedKey, "true");
  }, []);

  if (firstLaunchThisSession && !welcomeSeen && shouldShowWelcome(config)) return <WelcomePage />;
  return <HomePage />;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomeGate />} />
          <Route path="/hymns" element={<HomePage />} />
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/hymn/:songNumber" element={<HymnDetailPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/playlists" element={<PlaylistsPage />} />
          <Route path="/playlists/:playlistId" element={<PlaylistDetailPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/worship/:songNumber" element={<WorshipPage />} />
          <Route path="/projection/:songNumber" element={<ProjectionPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <OtaUpdatePrompt />
    </>
  );
}

export default function App() {
  useEffect(() => {
    notifyOtaAppReady().catch((error) => {
      console.error("Could not confirm that the OTA bundle is ready.", error);
    });
  }, []);

  return <BrowserRouter basename={import.meta.env.BASE_URL}><AppRoutes /></BrowserRouter>;
}
