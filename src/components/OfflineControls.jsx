import { useEffect, useState } from "react";
import { Download, RefreshCw, Wifi, WifiOff } from "lucide-react";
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

  const connectionAvailable = online && status.error !== "network";
  const syncText = !connectionAvailable
    ? t("offline.offline")
    : status.phase === "snapshot"
      ? t("offline.downloading", { count: status.loaded })
      : ["checking", "changes"].includes(status.phase)
        ? t("offline.syncing")
        : t("offline.online");
  const Icon = connectionAvailable ? Wifi : WifiOff;
  const lastSynced = status.lastSyncedAt
    ? t("offline.lastSynced", { time: new Date(status.lastSyncedAt).toLocaleTimeString() })
    : "";
  const syncError = connectionAvailable
    ? status.error === "network" ? t("offline.syncError") : status.error
    : "";

  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className={`offline-controls${connectionAvailable ? " is-online" : " is-offline"}`} aria-live="polite" aria-label={syncText}>
      <span className="offline-status" title={syncText}><Icon size={15} /><span>{syncText}</span></span>
      <button
        className="offline-action"
        type="button"
        onClick={() => syncHymns({ force: true }).catch(() => {})}
        disabled={!connectionAvailable || ["checking", "snapshot", "changes"].includes(status.phase)}
        aria-label={t("offline.syncNow")}
        title={t("offline.syncNow")}
      >
        <RefreshCw size={15} />
      </button>
      {installPrompt && <button className="offline-action install-action" type="button" onClick={install}><Download size={15} /><span>{t("offline.install")}</span></button>}
      {lastSynced && <small className="offline-last-synced" title={new Date(status.lastSyncedAt).toLocaleString()}>{lastSynced}</small>}
      {(syncError || storageError) && <small className="offline-error" role="status">{syncError || t("offline.storageError", { error: storageError })}</small>}
    </div>
  );
}
