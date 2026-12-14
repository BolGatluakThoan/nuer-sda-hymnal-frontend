import { useEffect, useState } from "react";

import { getOfflineRecord } from "../lib/offlineDb";
import { getHymnSyncStatus, markHymnSyncOffline, subscribeToHymnSync, syncHymns } from "../lib/hymnSync";
import { usePublicText } from "../lib/publicText";

export function OfflineControls() {
  const t = usePublicText();
  const [online, setOnline] = useState(navigator.onLine);
  const [status, setStatus] = useState(getHymnSyncStatus);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToHymnSync(setStatus);
    const updateOnline = () => {
      setOnline(navigator.onLine);
      if (!navigator.onLine) markHymnSyncOffline();
    };
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const clearInstallPrompt = () => setInstallPrompt(null);
    const reportStorageError = (event) => setStorageError(event.detail || "");

    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", clearInstallPrompt);
    window.addEventListener("offlinestorageerror", reportStorageError);
    getOfflineRecord("syncState", "hymns")
      .then((saved) => {
        if (saved?.lastSyncedAt) setStatus((current) => ({ ...current, lastSyncedAt: saved.lastSyncedAt }));
      })
      .catch((error) => setStorageError(error.message));

    return () => {
      unsubscribe();
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", clearInstallPrompt);
      window.removeEventListener("offlinestorageerror", reportStorageError);
    };
  }, []);

  return null;
}
