import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Music2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { usePublicData } from "../hooks/usePublicData";
import { usePreferences } from "../hooks/usePreferences";
import { DEFAULT_WELCOME_FOOTER_TEXT, markWelcomeSeen, welcomeSeenKey } from "../lib/welcome";
import { usePublicText } from "../lib/publicText";
import { DEFAULT_COPYRIGHT_TEXT, formatCopyrightText } from "../lib/copyright";
import { appConfig } from "../lib/liveConfig";

export function WelcomePage() {
  const t = usePublicText();
  const { data: config } = usePublicData("/config", "config", appConfig);
  const preferences = usePreferences();
  const resumeHymnNumber = preferences.recentlyOpened?.[0]?.songNumber;
  const welcome = config?.welcomePage || {};
  const isAndroid = Capacitor.getPlatform() === "android";
  const welcomeWasSeen = isAndroid && window.sessionStorage.getItem(welcomeSeenKey) === "true";
  const style = welcomeWasSeen ? "none" : welcome.animationStyle || "fade";
  const footerText = welcome.footerText ?? DEFAULT_WELCOME_FOOTER_TEXT;
  const copyrightText = formatCopyrightText(config?.copyrightText ?? DEFAULT_COPYRIGHT_TEXT);
  const backgroundImageUrl = welcome.backgroundImageUrl;
  const packagedBackgroundUrl = isAndroid
    ? appConfig?.welcomePage?.backgroundImageUrl
    : "";
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [displayBackgroundUrl, setDisplayBackgroundUrl] = useState(
    () => packagedBackgroundUrl || backgroundImageUrl || "",
  );
  const [loadedBackgroundUrl, setLoadedBackgroundUrl] = useState(() => packagedBackgroundUrl);
  const requestedBackgroundUrl = isAndroid
    ? packagedBackgroundUrl
    : !isOnline && packagedBackgroundUrl
      ? packagedBackgroundUrl
      : backgroundImageUrl;
  const backgroundReady = !displayBackgroundUrl || loadedBackgroundUrl === displayBackgroundUrl;
  const logoImageUrl = isAndroid ? appConfig?.welcomePage?.logoImageUrl : welcome.logoImageUrl;
  const bibleVerseReference = typeof welcome.bibleVerseReference === "string" ? welcome.bibleVerseReference.trim() : "";
  const bibleVerseText = typeof welcome.bibleVerseText === "string" ? welcome.bibleVerseText.trim() : "";
  const hasBibleVerse = Boolean(bibleVerseReference || bibleVerseText);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const showBackground = (url) => {
      if (cancelled) return;
      setDisplayBackgroundUrl(url);
      setLoadedBackgroundUrl(url);
    };
    const loadBackground = (url) => {
      if (!url) {
        showBackground("");
        return;
      }
      if (url === packagedBackgroundUrl) {
        showBackground(url);
        return;
      }
      const image = new Image();
      image.onload = () => showBackground(url);
      image.onerror = () => {
        if (packagedBackgroundUrl && url !== packagedBackgroundUrl) {
          loadBackground(packagedBackgroundUrl);
        } else {
          showBackground("");
        }
      };
      image.src = url;
    };

    loadBackground(requestedBackgroundUrl);
    return () => {
      cancelled = true;
    };
  }, [packagedBackgroundUrl, requestedBackgroundUrl]);

  return (
    <section className={`welcome-screen animate-${style}${displayBackgroundUrl ? " welcome-has-background" : ""}${backgroundReady ? "" : " welcome-background-pending"}`}>
      {displayBackgroundUrl && <>
        <img className="welcome-background-fill" src={displayBackgroundUrl} alt="" aria-hidden="true" />
        <img className="welcome-background-image" src={displayBackgroundUrl} alt="" aria-hidden="true" fetchPriority={displayBackgroundUrl === packagedBackgroundUrl ? "high" : "auto"} />
        <div className="welcome-background-overlay" aria-hidden="true" />
      </>}
      <header className={`welcome-header${logoImageUrl ? " has-logo" : ""}`}>
        {logoImageUrl && <img className="welcome-brand-logo" src={logoImageUrl} alt={welcome.title || "Nuer SDA Hymnal"} />}
        <div className="welcome-top-message">{welcome.welcomeMessage || "Welcome! Let every voice rise in praise."}</div>
      </header>
      <div className={`welcome-content${hasBibleVerse ? " has-scripture" : ""}`}>
        <span className="welcome-logo"><Music2 size={26} /></span>
        <span className="eyebrow">{t("welcome.eyebrow")}</span>
        <h1>{welcome.title || "Nuer SDA Hymnal"}</h1>
        <p>{welcome.subtitle || "Worship in your language"}</p>
        {hasBibleVerse && <figure className={`welcome-scripture${bibleVerseText ? "" : " reference-only"}`}>
          {bibleVerseText && <blockquote>{bibleVerseText}</blockquote>}
          {bibleVerseReference && <figcaption>{bibleVerseReference}</figcaption>}
        </figure>}
        <Link className="primary-button" to="/hymns" onClick={() => markWelcomeSeen()}>{welcome.buttonLabel || t("welcome.openHymnal")}<ArrowRight size={18} /></Link>
        {welcome.showResumeHymnLink && resumeHymnNumber && <Link className="welcome-resume-hymn" to={`/hymn/${resumeHymnNumber}`} onClick={() => markWelcomeSeen()}><BookOpen size={16} />{t("nav.returnToHymn", { number: resumeHymnNumber })}</Link>}
      </div>
      {(footerText || copyrightText) && <div className="welcome-footer">{footerText && <div>{footerText}</div>}<div>{copyrightText}</div></div>}
    </section>
  );
}
