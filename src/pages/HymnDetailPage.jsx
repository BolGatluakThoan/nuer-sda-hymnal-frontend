import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Download, Heart, ListMusic, Maximize2, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HymnSection } from "../components/HymnSection";
import { Status } from "../components/Status";
import { usePublicData } from "../hooks/usePublicData";
import { usePreferences } from "../hooks/usePreferences";
import { getPreferences, recordOpened, toggleBookmark, toggleFavorite, updatePlaylist } from "../lib/preferences";
import { downloadAudio, getAudioDownload, removeAudioDownload } from "../lib/mediaDownloads";
import { usePublicText } from "../lib/publicText";
import { appConfig } from "../lib/liveConfig";

export function HymnDetailPage() {
  const t = usePublicText();
  const { songNumber } = useParams();
  const number = Number(songNumber);
  const { data: hymns, loading, error, reload } = usePublicData("/hymns", "hymns", []);
  const preferences = usePreferences();
  const navigate = useNavigate();
  const [playlistId, setPlaylistId] = useState("");
  const [notice, setNotice] = useState("");
  const [audioDownload, setAudioDownload] = useState(null);
  const [audioProgress, setAudioProgress] = useState(null);
  const [audioDownloadError, setAudioDownloadError] = useState("");
  const [audioDownloading, setAudioDownloading] = useState(false);
  const hymn = hymns.find((item) => item.songNumber === number);
  const sorted = useMemo(() => [...hymns].sort((a, b) => a.songNumber - b.songNumber), [hymns]);
  const currentIndex = sorted.findIndex((item) => item.songNumber === number);
  const config = usePublicData("/config", "config", appConfig).data;

  useEffect(() => { if (hymn) recordOpened(hymn.songNumber); }, [hymn?.songNumber]);
  useEffect(() => {
    let active = true;
    setAudioDownload(null);
    setAudioDownloadError("");
    if (hymn?.audio?.url) {
      getAudioDownload(hymn.audio.url)
        .then((download) => { if (active) setAudioDownload(download); })
        .catch((error) => { if (active) setAudioDownloadError(error.message); });
    }
    return () => { active = false; };
  }, [hymn?._id, hymn?.audio?.url]);
  useEffect(() => {
    const listener = (event) => {
      if (event.key === "ArrowLeft" && currentIndex > 0) navigate(`/hymn/${sorted[currentIndex - 1].songNumber}`);
      if (event.key === "ArrowRight" && currentIndex >= 0 && currentIndex < sorted.length - 1) navigate(`/hymn/${sorted[currentIndex + 1].songNumber}`);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [currentIndex, navigate, sorted]);

  if (loading) return <div className="page-container"><Status loading /></div>;
  if (error && !hymn) return <div className="page-container"><Status error={error} onRetry={reload} /></div>;
  if (!hymn) return <div className="page-container empty-state"><h1>{t("hymn.notFound")}</h1><Link to="/">{t("hymn.back")}</Link></div>;
  const favorite = preferences.favoriteIds.includes(String(hymn._id))
    || preferences.favorites.includes(number);
  const bookmarked = preferences.bookmarkIds.includes(String(hymn._id))
    || preferences.bookmarks.includes(number);
  const features = config?.featureToggles || {};
  const addToPlaylist = () => {
    if (!playlistId) return setNotice(t("hymn.createPlaylistFirst"));
    const selected = preferences.playlists.find((item) => item.id === playlistId);
    if (!selected) return setNotice(t("hymn.playlistUnavailable"));
    updatePlaylist(playlistId, (playlist) => ({
      ...playlist,
      hymnNumbers: playlist.hymnNumbers.includes(number) ? playlist.hymnNumbers : [...playlist.hymnNumbers, number],
      hymnIds: [...new Set([...(playlist.hymnIds || []), String(hymn._id)])],
      hymnIdsInitialized: true,
    }));
    setNotice(t("hymn.addedToPlaylist", { name: selected.name }));
  };
  const saveAudioOffline = async () => {
    setAudioDownloading(true);
    setAudioProgress({ loaded: 0, total: null });
    setAudioDownloadError("");
    try {
      const saved = await downloadAudio(hymn, setAudioProgress);
      setAudioDownload(saved);
    } catch (error) {
      setAudioDownloadError(error.message);
    } finally {
      setAudioDownloading(false);
    }
  };
  const deleteAudioOffline = async () => {
    try {
      await removeAudioDownload(hymn.audio.url);
      setAudioDownload(null);
      setAudioDownloadError("");
    } catch (error) {
      setAudioDownloadError(error.message);
    }
  };

  return (
    <article className="page-container hymn-detail">
      <Link to="/" className="back-link"><ArrowLeft size={17} /> {t("hymn.back")}</Link>
      <header className="hymn-detail-heading">
        <div><span className="hymn-detail-number">{t("hymn.label")} {hymn.songNumber}</span><h1>{hymn.title}</h1>{hymn.subtitle && <p className="hymn-subtitle">{hymn.subtitle}</p>}<p className="hymn-byline">{[hymn.composer, hymn.category, ...(hymn.tags || [])].filter(Boolean).join(" · ")}</p></div>
        <div className="detail-actions">
          <button className={`secondary-button ${favorite ? "is-favorite" : ""}`} onClick={() => toggleFavorite(number, hymn._id)}><Heart size={17} fill={favorite ? "currentColor" : "none"} />{favorite ? t("hymn.saved") : t("hymn.favorite")}</button>
          <button className={`secondary-button ${bookmarked ? "is-bookmarked" : ""}`} onClick={() => toggleBookmark(number, hymn._id)}><Bookmark size={17} fill={bookmarked ? "currentColor" : "none"} />{bookmarked ? t("hymn.bookmarked") : t("hymn.bookmark")}</button>
          {features.playlistsEnabled !== false && <div className="playlist-add"><select id="hymn-playlist" name="playlistId" value={playlistId} onChange={(event) => setPlaylistId(event.target.value)} aria-label={t("hymn.selectPlaylist")}><option value="">{t("hymn.addToPlaylist")}</option>{preferences.playlists.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select><button className="secondary-button" onClick={addToPlaylist}><ListMusic size={17} />{t("hymn.add")}</button></div>}
          {features.worshipModeEnabled !== false && <Link className="secondary-button" to={`/worship/${number}`}><Maximize2 size={17} />{t("hymn.worshipMode")}</Link>}
        </div>
      </header>
      {notice && <p className="inline-notice" role="status">{notice}</p>}
      {features.audioEnabled !== false && hymn.audio?.url && <div className="audio-panel">
        <div><strong>{t("hymn.audioTitle")}</strong><small>{t("hymn.audioHelp")}</small>{audioDownload && <small>{t("hymn.audioDownloaded")}</small>}</div>
        <audio controls preload="none" src={hymn.audio.url}>{t("hymn.audioUnsupported")}</audio>
        {audioDownload
          ? <button className="secondary-button" type="button" onClick={deleteAudioOffline}><Trash2 size={16} />{t("hymn.removeAudioDownload")}</button>
          : <button className="secondary-button" type="button" onClick={saveAudioOffline} disabled={audioDownloading}><Download size={16} />{audioDownloading ? t("hymn.audioDownloading") : t("hymn.downloadAudio")}</button>}
        {audioDownloading && <progress className="audio-download-progress" value={audioProgress?.total ? audioProgress.loaded : undefined} max={audioProgress?.total || undefined} aria-label={t("hymn.audioDownloading")} />}
        {audioDownloadError && <p className="inline-error" role="alert">{t("hymn.audioDownloadError", { error: audioDownloadError })}</p>}
      </div>}
      <div className="lyrics-list">{hymn.sections?.length ? hymn.sections.slice().sort((a, b) => a.order - b.order).map((section) => <HymnSection key={section.id} section={section} fontSize={preferences.settings.fontSize} />) : <p className="empty-note">{t("hymn.noLyrics")}</p>}</div>
      <nav className="hymn-pagination" aria-label={t("hymn.pagination")}>
        {currentIndex > 0 ? <Link to={`/hymn/${sorted[currentIndex - 1].songNumber}`}><ArrowLeft size={17} /><span><small>{t("hymn.previous")}</small>{sorted[currentIndex - 1].songNumber}. {sorted[currentIndex - 1].title}</span></Link> : <span />}
        <Link to={`/projection/${number}`} className="projection-link"><Maximize2 size={16} />{t("hymn.project")}</Link>
        {currentIndex < sorted.length - 1 ? <Link to={`/hymn/${sorted[currentIndex + 1].songNumber}`} className="next-hymn"><span><small>{t("hymn.next")}</small>{sorted[currentIndex + 1].songNumber}. {sorted[currentIndex + 1].title}</span><ArrowRight size={17} /></Link> : <span />}
      </nav>
    </article>
  );
}
