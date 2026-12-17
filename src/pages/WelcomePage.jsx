import { ArrowRight, BookOpen, Music2 } from "lucide-react";
import { Link } from "react-router-dom";
import { usePublicData } from "../hooks/usePublicData";
import { usePreferences } from "../hooks/usePreferences";
import { DEFAULT_WELCOME_FOOTER_TEXT, markWelcomeSeen } from "../lib/welcome";
import { usePublicText } from "../lib/publicText";
import { DEFAULT_COPYRIGHT_TEXT, formatCopyrightText } from "../lib/copyright";
import { appConfig } from "../lib/liveConfig";

export function WelcomePage() {
  const t = usePublicText();
  const { data: config, loading } = usePublicData("/config", "config", appConfig);
  const preferences = usePreferences();
  if (loading && !config) {
    return <section className="welcome-screen" aria-live="polite"><div className="welcome-loading">{t("status.loading")}</div></section>;
  }
  const resumeHymnNumber = preferences.recentlyOpened?.[0]?.songNumber;
  const welcome = config?.welcomePage || {};
  const style = welcome.animationStyle || "fade";
  const footerText = welcome.footerText ?? DEFAULT_WELCOME_FOOTER_TEXT;
  const copyrightText = formatCopyrightText(config?.copyrightText ?? DEFAULT_COPYRIGHT_TEXT);
  const backgroundImageUrl = welcome.backgroundImageUrl;
  const logoImageUrl = welcome.logoImageUrl;
  const bibleVerseReference = typeof welcome.bibleVerseReference === "string" ? welcome.bibleVerseReference.trim() : "";
  const bibleVerseText = typeof welcome.bibleVerseText === "string" ? welcome.bibleVerseText.trim() : "";
  const hasBibleVerse = Boolean(bibleVerseReference || bibleVerseText);
  return (
    <section className={`welcome-screen animate-${style}${backgroundImageUrl ? " welcome-has-background" : ""}`}>
      {backgroundImageUrl && <>
        <img className="welcome-background-fill" src={backgroundImageUrl} alt="" aria-hidden="true" />
        <img className="welcome-background-image" src={backgroundImageUrl} alt="" aria-hidden="true" />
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
        <Link className="primary-button" to="/" onClick={() => markWelcomeSeen()}>{welcome.buttonLabel || t("welcome.openHymnal")}<ArrowRight size={18} /></Link>
        {welcome.showResumeHymnLink && resumeHymnNumber && <Link className="welcome-resume-hymn" to={`/hymn/${resumeHymnNumber}`} onClick={() => markWelcomeSeen()}><BookOpen size={16} />{t("nav.returnToHymn", { number: resumeHymnNumber })}</Link>}
      </div>
      {(footerText || copyrightText) && <div className="welcome-footer">{footerText && <div>{footerText}</div>}<div>{copyrightText}</div></div>}
    </section>
  );
}
