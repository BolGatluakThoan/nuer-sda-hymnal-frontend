import { useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import { usePreferences } from "../hooks/usePreferences";
import { updatePreferences } from "../lib/preferences";
import { usePublicData } from "../hooks/usePublicData";
import { usePublicText } from "../lib/publicText";
import { appConfig } from "../lib/liveConfig";

export function SettingsPage() {
  const t = usePublicText();
  const prefs = usePreferences();
  const { data: config } = usePublicData("/config", "config", appConfig);
  const [notice, setNotice] = useState("");
  const updateSetting = (key, value) => {
    updatePreferences((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
    setNotice(t("settings.saved"));
  };
  const setFont = (delta) => updateSetting("fontSize", Math.min(32, Math.max(14, prefs.settings.fontSize + delta)));
  return (
    <div className="page-container narrow-container">
      <div className="page-title"><span className="eyebrow">{t("settings.eyebrow")}</span><h1>{t("settings.title")}</h1><p>{t("settings.description")}</p></div>
      {notice && <p className="inline-notice" role="status">{notice}</p>}
      <section className="settings-group"><h2>{t("settings.appearance")}</h2><div className="theme-options">
        {[["system", t("settings.system"), Monitor], ["light", t("settings.light"), Sun], ["dark", t("settings.dark"), Moon]].map(([value, label, Icon]) => <button key={value} className={`theme-option ${prefs.settings.theme === value ? "selected" : ""}`} onClick={() => updateSetting("theme", value)}><Icon size={20} />{label}</button>)}
      </div>
      <div className="setting-row"><div><strong>{t("settings.lyricsSize")}</strong><small>{t("settings.adjustReading")}</small></div><div className="font-stepper"><button aria-label={t("settings.decreaseFont")} onClick={() => setFont(-2)} disabled={prefs.settings.fontSize <= 14}>−</button><span>{prefs.settings.fontSize} pt</span><button aria-label={t("settings.increaseFont")} onClick={() => setFont(2)} disabled={prefs.settings.fontSize >= 32}>+</button></div></div></section>
      <section className="settings-group"><h2>{t("settings.reading")}</h2>
        <label className="setting-row"><span><strong>{t("settings.keepAwake")}</strong><small>{t("settings.viewingLyrics")}</small></span><input id="setting-keep-screen-awake" name="keepScreenAwake" type="checkbox" checked={prefs.settings.keepScreenAwake} onChange={(event) => updateSetting("keepScreenAwake", event.target.checked)} /></label>
        <label className="setting-row"><span><strong>{t("settings.nuerKeyboard")}</strong><small>{t("settings.nuerKeyboardHelp")}</small></span><input id="setting-nuer-keyboard" name="useNuerKeyboard" type="checkbox" checked={prefs.settings.useNuerKeyboard} onChange={(event) => updateSetting("useNuerKeyboard", event.target.checked)} /></label>
        {config?.featureToggles?.autoScrollEnabled !== false && <>
          <label className="setting-row"><span><strong>{t("settings.autoScroll")}</strong><small>{t("settings.autoScrollHelp")}</small></span><input id="setting-auto-scroll" name="autoScrollEnabled" type="checkbox" checked={prefs.settings.autoScrollEnabled} onChange={(event) => updateSetting("autoScrollEnabled", event.target.checked)} /></label>
          {prefs.settings.autoScrollEnabled && <label className="setting-row"><span><strong>{t("settings.scrollSpeed")}</strong><small>{prefs.settings.autoScrollSpeed < 40 ? t("settings.slow") : prefs.settings.autoScrollSpeed < 80 ? t("settings.medium") : prefs.settings.autoScrollSpeed < 100 ? t("settings.fast") : t("settings.veryFast")}</small></span><input id="setting-scroll-speed" name="autoScrollSpeed" type="range" min="20" max="120" step="10" value={prefs.settings.autoScrollSpeed} onChange={(event) => updateSetting("autoScrollSpeed", Number(event.target.value))} />{prefs.settings.autoScrollSpeed}</label>}
        </>}
      </section>
      <section className="settings-group"><h2>{t("settings.about")}</h2><div className="setting-row"><span><strong>{t("settings.application")}</strong><small>{config?.welcomePage?.title || "Nuer SDA Hymnal"}</small></span><span className="setting-color" style={{ background: config?.theme?.primaryColor || "#1a237e" }} /></div>
        {config?.welcomePage?.showWelcomePage !== false && <Link className="secondary-button welcome-view-button" to="/welcome">{t("settings.viewWelcome")}</Link>}
        <p className="privacy-note">{t("settings.privacy")}</p>
      </section>
    </div>
  );
}
