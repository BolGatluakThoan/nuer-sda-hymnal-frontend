import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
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
import { useEffect } from "react";
import { usePreferences } from "./hooks/usePreferences";
import { shouldShowWelcome } from "./lib/welcome";

function HomeGate() {
  const { data: config, loading } = usePublicData("/config", "config", null);
  const preferences = usePreferences();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && shouldShowWelcome(config)) navigate("/welcome", { replace: true });
  }, [config, loading, navigate]);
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
    </>
  );
}

export default function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}><AppRoutes /></BrowserRouter>;
}
