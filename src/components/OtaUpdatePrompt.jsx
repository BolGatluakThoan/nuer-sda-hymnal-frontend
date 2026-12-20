import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import {
  activateOtaUpdate,
  checkForOtaUpdate,
  downloadOtaUpdate,
} from "../lib/otaUpdates";

const DISMISSED_UPDATE_KEY = "nuerSdaHymnal.ota.dismissedVersion";
const MIN_CHECK_INTERVAL_MS = 30_000;
const NORMAL_CHECK_INTERVAL_MS = 10 * 60 * 1000;
let lastCheckStartedAt = 0;

export function OtaUpdatePrompt() {
  const [update, setUpdate] = useState(null);
  const [downloadedBundle, setDownloadedBundle] = useState(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (Capacitor.getPlatform() !== "android") return undefined;
    let active = true;
    let checking = false;

    const check = async (force = false) => {
      if (!navigator.onLine || checking) return;
      const now = Date.now();
      if (now - lastCheckStartedAt < MIN_CHECK_INTERVAL_MS) return;
      if (!force && now - lastCheckStartedAt < NORMAL_CHECK_INTERVAL_MS) return;
      lastCheckStartedAt = now;
      checking = true;
      setError("");
      try {
        const latest = await checkForOtaUpdate();
        if (!active) return;
        const dismissedVersion = window.localStorage.getItem(DISMISSED_UPDATE_KEY);
        setUpdate(latest?.bundleVersion === dismissedVersion ? null : latest);
        setDownloadedBundle(null);
      } catch (checkError) {
        if (!active) return;
        console.error("Could not check for an OTA update.", checkError);
        setError("Could not check for updates. Please try again when you are online.");
      } finally {
        checking = false;
      }
    };

    const checkWhenVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    void check();
    const checkOnReconnect = () => { void check(true); };
    window.addEventListener("online", checkOnReconnect);
    document.addEventListener("visibilitychange", checkWhenVisible);
    return () => {
      active = false;
      window.removeEventListener("online", checkOnReconnect);
      document.removeEventListener("visibilitychange", checkWhenVisible);
    };
  }, []);

  const dismiss = () => {
    try {
      if (update) window.localStorage.setItem(DISMISSED_UPDATE_KEY, update.bundleVersion);
      setUpdate(null);
      setError("");
    } catch (storageError) {
      console.error("Could not save the OTA prompt preference.", storageError);
      setError("The update reminder could not be saved.");
    }
  };

  const download = async () => {
    if (!update) return;
    setWorking(true);
    setError("");
    try {
      const bundle = await downloadOtaUpdate(update);
      setDownloadedBundle(bundle);
    } catch (downloadError) {
      console.error("Could not download the OTA update.", downloadError);
      setError("The update could not be verified or downloaded. Your current app is unchanged.");
    } finally {
      setWorking(false);
    }
  };

  const restart = async () => {
    if (!downloadedBundle) return;
    setWorking(true);
    setError("");
    try {
      await activateOtaUpdate(downloadedBundle.id);
    } catch (activationError) {
      console.error("Could not activate the OTA update.", activationError);
      setError(`The update could not be safely activated: ${activationError.message}`);
      setWorking(false);
    }
  };

  if (!update && !error) return null;

  return (
    <aside className="ota-update-card" aria-live="polite">
      {update && <>
        <h2>App update available</h2>
        <p className="ota-update-version">Version {update.bundleVersion}</p>
        <p className="ota-update-notes">{update.releaseNotes}</p>
      </>}
      {error && <p className="ota-update-error" role="alert">{error}</p>}
      <div className="ota-update-actions">
        {downloadedBundle
          ? <button className="primary-button" type="button" onClick={restart} disabled={working}>Restart to update</button>
          : update && <button className="primary-button" type="button" onClick={download} disabled={working}>{working ? "Downloading…" : "Download update"}</button>}
        {update && !downloadedBundle && <button className="secondary-button" type="button" onClick={dismiss} disabled={working}>Later</button>}
        {!update && error && <button className="secondary-button" type="button" onClick={() => setError("")}>Close</button>}
      </div>
    </aside>
  );
}
