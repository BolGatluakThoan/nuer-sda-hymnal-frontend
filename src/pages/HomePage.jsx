import { useEffect, useMemo, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { ArrowRight, Bell, Hash, RefreshCw, Search as SearchIcon, X } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { HymnCard } from "../components/HymnCard";
import { SearchField } from "../components/SearchField";
import { Status } from "../components/Status";
import { usePublicData } from "../hooks/usePublicData";
import { usePreferences } from "../hooks/usePreferences";
import { getPreferences, MAX_RECENTLY_OPENED_HYMNS } from "../lib/preferences";
import { usePublicText } from "../lib/publicText";
import { appConfig, banners as liveBanners, announcements as liveAnnouncements } from "../lib/liveConfig";

let lastKnownHeroBackground = "";
let lastLoadedHeroBackground = "";
let lastKnownHomepageConfig = null;
const HERO_BACKGROUND_INTERVAL_MS = 6000;
const INITIAL_HYMN_RENDER_COUNT = 40;
const HYMN_RENDER_BATCH_SIZE = 40;
const HYMN_RENDER_BATCH_DELAY_MS = 32;

export function HomePage() {
  const t = usePublicText();
  const hymns = usePublicData("/hymns", "hymns", []);
  const config = usePublicData("/config", "config", appConfig);
  const banners = usePublicData("/banners", "banners", liveBanners);
  const announcements = usePublicData("/announcements", "announcements", liveAnnouncements);
  const preferences = usePreferences();
  const [query, setQuery] = useState("");
  const [number, setNumber] = useState("");
  const [backgroundSlideIndex, setBackgroundSlideIndex] = useState(0);
  const navigate = useNavigate();
  const numberInputRef = useRef(null);
  const [loadedBackground, setLoadedBackground] = useState(lastLoadedHeroBackground);
  const [params] = useSearchParams();
  const category = params.get("category") || "";
  const isAndroid = Capacitor.getPlatform() === "android";
  const homepageConfig = config.data || lastKnownHomepageConfig;
  const homepage = homepageConfig?.homepage || {};
  const backgroundMode = homepage.bannerBackgroundMode === "slideshow" ? "slideshow" : "static";
  const backgroundBanners = useMemo(() => banners.data
    .map((banner, index) => ({
      ...banner,
      imageUrl: isAndroid ? liveBanners[index]?.imageUrl || banner.imageUrl : banner.imageUrl,
    }))
    .filter((banner) => banner.imageUrl), [banners.data, isAndroid]);
  const currentBackgroundIndex = backgroundBanners.length ? backgroundSlideIndex % backgroundBanners.length : 0;
  const backgroundBanner = backgroundMode === "slideshow"
    ? backgroundBanners[currentBackgroundIndex]
    : backgroundBanners[0];
  const bannerBackgroundImage = backgroundBanner?.imageUrl || "";
  const latestHeroBackground = bannerBackgroundImage;
  const backgroundDataLoading = config.loading || banners.loading;
  const heroBackgroundImage = latestHeroBackground;
  const bundledHeroBackground = heroBackgroundImage.startsWith("/offline/media/");
  useEffect(() => {
    if (backgroundMode !== "slideshow" || backgroundBanners.length < 2) {
      setBackgroundSlideIndex(0);
      return undefined;
    }
    const intervalId = window.setInterval(() => {
      setBackgroundSlideIndex((index) => (index + 1) % backgroundBanners.length);
    }, HERO_BACKGROUND_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [backgroundMode, backgroundBanners.length]);
  useEffect(() => {
    if (config.data) lastKnownHomepageConfig = config.data;
  }, [config.data]);
  const backgroundPending = !heroBackgroundImage && backgroundDataLoading;

  const matching = useMemo(() => {
    const q = query.trim().normalize("NFC").toLocaleLowerCase();
    return hymns.data.filter((hymn) => {
      if (category && hymn.category !== category) return false;
      if (!q) return true;
      const text = [hymn.songNumber, hymn.title, hymn.subtitle, hymn.composer, hymn.category, ...(hymn.tags || []), ...(hymn.sections || []).map((s) => s.content?.plainText)].join(" ").normalize("NFC").toLocaleLowerCase();
      return text.includes(q);
    });
  }, [hymns.data, query, category]);
  const [hymnRenderState, setHymnRenderState] = useState({ matching: null, count: 0 });
  const visibleHymnCount = hymnRenderState.matching === matching
    ? hymnRenderState.count
    : Math.min(INITIAL_HYMN_RENDER_COUNT, matching.length);
  const visibleMatching = matching.slice(0, visibleHymnCount);
  useEffect(() => {
    if (hymnRenderState.matching !== matching) {
      setHymnRenderState({
        matching,
        count: Math.min(INITIAL_HYMN_RENDER_COUNT, matching.length),
      });
      return undefined;
    }
    if (hymnRenderState.count >= matching.length) return undefined;

    const timeoutId = window.setTimeout(() => {
      setHymnRenderState((current) => current.matching === matching
        ? { matching, count: Math.min(current.count + HYMN_RENDER_BATCH_SIZE, matching.length) }
        : current);
    }, HYMN_RENDER_BATCH_DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, [hymnRenderState, matching]);
  const hymnMap = useMemo(() => new Map(hymns.data.map((hymn) => [hymn.songNumber, hymn])), [hymns.data]);
  const featured = (homepage.featuredHymns || []).map((id) => hymnMap.get(id)).filter(Boolean);
  const favoriteIds = new Set(preferences.favoriteIds);
  const favorites = hymns.data.filter((hymn) =>
    favoriteIds.has(String(hymn._id)) || preferences.favorites.includes(hymn.songNumber));
  const configuredRecentLimit = Number(homepage.recentHymnLimit);
  const recentHymnLimit = Number.isInteger(configuredRecentLimit)
    ? Math.min(MAX_RECENTLY_OPENED_HYMNS, Math.max(1, configuredRecentLimit))
    : 10;
  const recent = preferences.recentlyOpened.slice(0, recentHymnLimit).map((entry) => hymnMap.get(entry.songNumber)).filter(Boolean);
  const categories = [...new Set(hymns.data.map((hymn) => hymn.category).filter(Boolean))].sort();
  const [status, setStatus] = useState("");

  const goToNumber = () => {
    if (!Number.isInteger(Number(number)) || Number(number) < 1) return setStatus(t("home.invalidNumber"));
    if (!hymnMap.has(Number(number))) return setStatus(t("home.numberNotFound"));
    navigate(`/hymn/${Number(number)}`);
  };
  const clearNumber = () => {
    setNumber("");
    setStatus("");
    numberInputRef.current?.focus();
  };
  const renderSection = (title, items, enabled = true) => enabled && items.length > 0 && (
    <section className="content-section">
      <div className="section-heading"><h2>{title}</h2><span>{items.length}</span></div>
      <div className="hymn-list">{items.slice(0, 8).map((hymn) => <HymnCard key={hymn.songNumber} hymn={hymn} />)}</div>
    </section>
  );

  if (config.loading && !homepageConfig) {
    return <div className="home-page"><Status loading /></div>;
  }

  return (
    <div className="home-page">
      <section
        className={`hero${heroBackgroundImage ? " hero-fullscreen" : backgroundPending ? " hero-background-pending" : ""}`}
      >
        {heroBackgroundImage && <>
          <img className="hero-background-fill" src={heroBackgroundImage} alt="" aria-hidden="true" />
          <img className={`hero-background-image${loadedBackground === heroBackgroundImage ? " is-loaded" : ""}${bundledHeroBackground ? " is-bundled" : ""}`} src={heroBackgroundImage} alt="" aria-hidden="true" fetchPriority={bundledHeroBackground ? "high" : "auto"} onLoad={() => { lastLoadedHeroBackground = heroBackgroundImage; setLoadedBackground(heroBackgroundImage); }} />
          <div className="hero-background-overlay" aria-hidden="true" />
        </>}
        {homepage.showAnnouncements !== false && announcements.data.length > 0 && <section className="announcement-strip hero-announcement" aria-label={t("home.announcementsAria")}><Bell size={18} /><div><strong>{announcements.data[0].title}</strong><span>{announcements.data[0].body}</span></div></section>}
        <div className="hero-copy"><span className="eyebrow">{t("home.heroEyebrow")}</span><h1>{t("home.heroTitle")}<br /><em>{t("home.heroEmphasis")}</em></h1><p>{t("home.heroDescription")}</p></div>
        <div className="hero-search">
          <SearchField value={query} onChange={setQuery}>
            {query.trim() && <div className="search-suggestions" aria-live="polite" aria-label={t("home.suggestionsAria")}>
              {hymns.loading
                ? <p className="search-suggestions-message">{t("home.loadingHymns")}</p>
                : matching.length
                  ? <>{matching.slice(0, 6).map((hymn) => <Link className="search-suggestion" to={`/hymn/${hymn.songNumber}`} key={hymn.songNumber} onClick={() => setQuery("")}><span className="search-suggestion-number">{hymn.songNumber}</span><span className="search-suggestion-copy"><strong>{hymn.title}</strong><small>{hymn.subtitle || hymn.composer || hymn.category}</small></span></Link>)}{matching.length > 6 && <p className="search-suggestions-message">{t("home.suggestionCount", { count: matching.length })}</p>}</>
                  : <p className="search-suggestions-message">{t("home.noMatches")}</p>}
            </div>}
          </SearchField>
          <div className="quick-number"><Hash size={18} /><input id="hymn-number" name="songNumber" ref={numberInputRef} value={number} onChange={(e) => setNumber(e.target.value)} onKeyDown={(e) => e.key === "Enter" && goToNumber()} inputMode="numeric" placeholder={t("home.numberPlaceholder")} aria-label={t("home.numberAria")} />{number && <button type="button" className="number-clear" onClick={clearNumber} aria-label={t("home.clearNumber")} title={t("home.clearNumber")}><X size={16} /></button>}<button type="button" onClick={goToNumber} aria-label={t("home.goToHymn")}><ArrowRight size={18} /></button></div>
          {status && <small className="inline-error">{status}</small>}
        </div>
      </section>
      <Status loading={hymns.loading} error={hymns.error} onRetry={hymns.reload} />
      {category && <div className="filter-banner">{t("home.showingCategory")} <strong>{category}</strong><Link to="/">{t("home.clearFilter")}</Link></div>}
      {query.trim() ? <section className="content-section"><div className="section-heading"><h2>{t("home.searchResults")}</h2><span>{t("home.hymnCount", { count: matching.length })}</span></div>{matching.length ? <div className="hymn-list">{visibleMatching.map((hymn) => <HymnCard key={hymn.songNumber} hymn={hymn} />)}</div> : <p className="empty-note">{t("home.noHymns")}</p>}</section> : <>
        {renderSection(t("home.featured"), featured, homepage.showFeatured !== false)}
        {renderSection(t("home.recent"), recent, homepage.showRecentHymns !== false)}
        {renderSection(t("home.favorites"), favorites, homepage.showFavorites !== false)}
        {homepage.showCategories !== false && categories.length > 0 && <section className="content-section"><div className="section-heading"><h2>{t("home.categories")}</h2></div><div className="category-chips">{categories.map((item) => <Link to={`/?category=${encodeURIComponent(item)}`} key={item}>{item}<ArrowRight size={14} /></Link>)}</div></section>}
        <section className="content-section"><div className="section-heading"><h2>{category || t("home.allHymns")}</h2><span>{hymns.loading ? t("status.loading") : t("home.hymnCount", { count: matching.length })}</span><button className="icon-button" onClick={hymns.reload} title={t("home.sync")}><RefreshCw size={17} /></button></div>{hymns.loading ? null : <div className="hymn-list">{visibleMatching.map((hymn) => <HymnCard key={hymn.songNumber} hymn={hymn} />)}</div>}</section>
      </>}
    </div>
  );
}
