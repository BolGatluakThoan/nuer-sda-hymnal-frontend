import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize, Minus, Pause, Play, Plus, Projector, Repeat, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HymnSection } from "../components/HymnSection";
import { Status } from "../components/Status";
import { usePublicData } from "../hooks/usePublicData";
import { usePreferences } from "../hooks/usePreferences";
import { usePublicText } from "../lib/publicText";
import { appConfig } from "../lib/liveConfig";

function useHymn(songNumber) {
  const { data: hymns, loading, error, reload } = usePublicData("/hymns", "hymns", []);
  return { hymn: hymns.find((item) => item.songNumber === Number(songNumber)), hymns, loading, error, reload };
}

export function WorshipPage() {
  const t = usePublicText();
  const { songNumber } = useParams();
  const { hymn, hymns, loading, error, reload } = useHymn(songNumber);
  const prefs = usePreferences();
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [auto, setAuto] = useState(false);
  const [font, setFont] = useState(prefs.settings.fontSize + 8);
  const [controls, setControls] = useState(true);
  const sorted = useMemo(() => [...hymns].sort((a, b) => a.songNumber - b.songNumber), [hymns]);
  const { data: config } = usePublicData("/config", "config", appConfig);
  const scrollEnabled = config?.featureToggles?.autoScrollEnabled !== false;
  const worshipEnabled = config?.featureToggles?.worshipModeEnabled !== false;

  useEffect(() => { setAuto(scrollEnabled && prefs.settings.autoScrollEnabled); }, [prefs.settings.autoScrollEnabled, scrollEnabled]);
  useEffect(() => {
    if (!auto) return undefined;
    const speed = Math.max(20, Math.min(120, prefs.settings.autoScrollSpeed));
    const interval = window.setInterval(() => {
      const element = scrollRef.current;
      if (!element) return;
      if (element.scrollTop + element.clientHeight >= element.scrollHeight - 2) setAuto(false);
      else element.scrollTop += speed / 60;
    }, 16);
    return () => window.clearInterval(interval);
  }, [auto, prefs.settings.autoScrollSpeed]);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") navigate(`/hymn/${songNumber}`);
      if (event.code === "Space") { event.preventDefault(); setAuto((value) => !value); }
      if (event.key === "+" || event.key === "=") setFont((value) => Math.min(56, value + 2));
      if (event.key === "-") setFont((value) => Math.max(16, value - 2));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, songNumber]);

  if (loading || error || !hymn) return <div className="page-container"><Status loading={loading} error={error || (!loading ? t("hymn.notFound") : "")} onRetry={reload} /></div>;
  if (!hymn.sections?.length) return <div className="page-container empty-state"><h1>{t("worship.noLyrics")}</h1><Link to={`/hymn/${hymn.songNumber}`}>{t("worship.backToHymn")}</Link></div>;
  if (!worshipEnabled) return <div className="page-container empty-state"><p>{t("worship.disabled")}</p><Link to={`/hymn/${hymn.songNumber}`}>{t("worship.backToHymn")}</Link></div>;
  const index = sorted.findIndex((item) => item.songNumber === hymn.songNumber);
  return (
    <section className="worship-screen" onClick={() => setControls((visible) => !visible)}>
      <div ref={scrollRef} className="worship-lyrics">{hymn.sections.slice().sort((a, b) => a.order - b.order).map((section) => <HymnSection key={section.id} section={section} fontSize={font} />)}</div>
      {controls && <div className="worship-top"><Link to={`/hymn/${hymn.songNumber}`} onClick={(event) => event.stopPropagation()} aria-label={t("worship.backToHymn")}><X size={20} /></Link><div><strong>{hymn.songNumber}. {hymn.title}</strong><small>{t("worship.controlsHelp")}</small></div><Link to={`/projection/${hymn.songNumber}`} onClick={(event) => event.stopPropagation()} aria-label={t("worship.projectAria")}><Projector size={20} /></Link></div>}
      {controls && <div className="worship-controls" onClick={(event) => event.stopPropagation()}>
        {scrollEnabled && <button onClick={() => setAuto(!auto)}>{auto ? <Pause /> : <Play />}{auto ? t("worship.pause") : t("worship.autoScroll")}</button>}
        <div className="worship-font-controls"><button aria-label={t("worship.decreaseText")} onClick={() => setFont(Math.max(16, font - 2))}><Minus /></button><span>{font} pt</span><button aria-label={t("worship.increaseText")} onClick={() => setFont(Math.min(56, font + 2))}><Plus /></button></div>
        {index > 0 && <button aria-label={t("worship.previous")} onClick={() => navigate(`/worship/${sorted[index - 1].songNumber}`)}><ArrowLeft /></button>}
        {index < sorted.length - 1 && <button aria-label={t("worship.next")} onClick={() => navigate(`/worship/${sorted[index + 1].songNumber}`)}><ArrowRight /></button>}
      </div>}
    </section>
  );
}

export function ProjectionPage() {
  const t = usePublicText();
  const { songNumber } = useParams();
  const { hymn, loading, error, reload } = useHymn(songNumber);
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const { data: config } = usePublicData("/config", "config", appConfig);
  useEffect(() => {
    setIndex(0);
  }, [songNumber]);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "ArrowRight") setIndex((value) => Math.min(value + 1, (hymn?.sections.length || 1) - 1));
      if (event.key === "ArrowLeft") setIndex((value) => Math.max(value - 1, 0));
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hymn]);
  if (loading || error || !hymn) return <div className="page-container"><Status loading={loading} error={error || (!loading ? t("hymn.notFound") : "")} onRetry={reload} /></div>;
  if (config?.featureToggles?.worshipModeEnabled === false) return <div className="page-container empty-state"><p>{t("worship.disabled")}</p><Link to={`/hymn/${hymn.songNumber}`}>{t("worship.backToHymn")}</Link></div>;
  const sections = hymn.sections.slice().sort((a, b) => a.order - b.order);
  if (!sections.length) return <div className="page-container empty-state"><h1>{t("worship.noLyrics")}</h1><Link to={`/hymn/${hymn.songNumber}`}>{t("worship.backToHymn")}</Link></div>;
  const activeIndex = Math.min(index, sections.length - 1);
  const currentSection = sections[activeIndex];
  const firstChorusIndex = sections.findIndex((section) => (section.type || "verse").toLowerCase() === "chorus");
  const nextChorusIndex = sections.findIndex((section, sectionIndex) => (
    sectionIndex > activeIndex && (section.type || "verse").toLowerCase() === "chorus"
  ));
  const verseTargets = sections.flatMap((section, sectionIndex) => (
    (section.type || "verse").toLowerCase() === "verse"
      ? [{ section, sectionIndex }]
      : []
  ));
  const chorusIndex = nextChorusIndex >= 0 ? nextChorusIndex : firstChorusIndex;
  const canJumpToChorus = (currentSection.type || "verse").toLowerCase() === "verse" && chorusIndex >= 0;
  const canChooseVerse = (currentSection.type || "verse").toLowerCase() === "chorus" && verseTargets.length > 0;
  const enterFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.();
      setFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setFullscreen(false);
    }
  };
  return (
    <main className={`projection-screen ${fullscreen ? "fullscreen" : ""}`}>
      <Link className="projection-exit" to={`/hymn/${hymn.songNumber}`} aria-label={t("projection.exit")}><X /></Link>
      <button className="projection-fullscreen" onClick={enterFullscreen} aria-label={t("projection.fullscreen")}><Maximize /></button>
      <header>{hymn.songNumber}. {hymn.title}</header>
      <div className="projection-lyric"><HymnSection key={activeIndex} section={currentSection} fontSize={36} /></div>
      <footer><button disabled={activeIndex === 0} aria-label={t("projection.previousSection")} onClick={() => setIndex(activeIndex - 1)}><ArrowLeft /></button><span>{activeIndex + 1} / {sections.length}</span>{canJumpToChorus && <button className="projection-text-shortcut" aria-label={t("projection.goToChorus")} onClick={() => setIndex(chorusIndex)}><Repeat size={17} /><span>{t("projection.goToChorus")}</span></button>}{canChooseVerse && <select aria-label={t("projection.selectVerse")} value="" onChange={(event) => { if (event.target.value !== "") setIndex(Number(event.target.value)); }}><option value="">{t("projection.selectVerse")}</option>{verseTargets.map(({ section, sectionIndex }) => <option value={sectionIndex} key={`${section.id}-${sectionIndex}`}>{t("lyrics.verse", { number: section.number })}</option>)}</select>}<button disabled={activeIndex === sections.length - 1} aria-label={t("projection.nextSection")} onClick={() => setIndex(activeIndex + 1)}><ArrowRight /></button></footer>
    </main>
  );
}
