import { useMemo, useState } from "react";
import { ArrowLeft, ListMusic, Plus, Trash2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { HymnCard } from "../components/HymnCard";
import { NuerTextControl } from "../components/NuerTextControl";
import { usePublicData } from "../hooks/usePublicData";
import { usePreferences } from "../hooks/usePreferences";
import { createPlaylist, deletePlaylist, updatePlaylist } from "../lib/preferences";
import { usePublicText } from "../lib/publicText";
import { appConfig } from "../lib/liveConfig";

export function PlaylistsPage() {
  const t = usePublicText();
  const preferences = usePreferences();
  const { data: config } = usePublicData("/config", "config", appConfig);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const submit = (event) => {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) return setError(t("playlist.enterName"));
    if (preferences.playlists.some((item) => item.name.toLocaleLowerCase() === clean.toLocaleLowerCase())) return setError(t("playlist.duplicate"));
    createPlaylist(clean);
    setName("");
    setError("");
  };
  return (
    <div className="page-container narrow-container">
      <div className="page-title"><span className="eyebrow">{t("collection.eyebrow")}</span><h1>{t("playlist.title")}</h1><p>{t("playlist.description")}</p></div>
      {config?.featureToggles?.playlistsEnabled === false ? <div className="empty-state"><p>{t("playlist.disabled")}</p></div> : <>
      <form className="create-playlist-form" onSubmit={submit}><NuerTextControl keyboardDocked id="new-playlist-name" name="name" autoComplete="off" value={name} onChange={setName} placeholder={t("playlist.namePlaceholder")} aria-label={t("playlist.nameAria")} maxLength={100} /><button className="primary-button"><Plus size={18} />{t("playlist.create")}</button></form>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {preferences.playlists.length ? <div className="playlist-grid">{preferences.playlists.map((playlist) => <article className="playlist-card" key={playlist.id}><Link to={`/playlists/${playlist.id}`}><span className="playlist-icon"><ListMusic /></span><strong>{playlist.name}</strong><small>{t("playlist.count", { count: playlist.hymnNumbers.length })}</small></Link><button className="icon-button danger-icon" aria-label={t("playlist.deleteAria", { name: playlist.name })} onClick={() => { if (window.confirm(t("playlist.deleteConfirm", { name: playlist.name }))) deletePlaylist(playlist.id); }}><Trash2 size={17} /></button></article>)}</div> : <div className="empty-state"><ListMusic size={36} /><p>{t("playlist.empty")}</p></div>}
      </>}
    </div>
  );
}

export function PlaylistDetailPage() {
  const t = usePublicText();
  const { playlistId } = useParams();
  const preferences = usePreferences();
  const { data: hymns } = usePublicData("/hymns", "hymns", []);
  const { data: config } = usePublicData("/config", "config", appConfig);
  const playlist = preferences.playlists.find((item) => item.id === playlistId);
  const playlistHymns = useMemo(() => {
    if (!playlist) return [];
    const byId = new Map(hymns.map((hymn) => [String(hymn._id), hymn]));
    const savedById = (playlist.hymnIds || []).map((id) => byId.get(String(id))).filter(Boolean);
    const savedIds = new Set(savedById.map((hymn) => String(hymn._id)));
    const legacy = playlist.hymnNumbers
      .map((number) => hymns.find((hymn) => hymn.songNumber === number))
      .filter((hymn) => hymn && !savedIds.has(String(hymn._id)));
    return [...savedById, ...legacy];
  }, [playlist, hymns]);
  if (config?.featureToggles?.playlistsEnabled === false) return <div className="page-container empty-state"><p>{t("playlist.disabled")}</p><Link to="/">{t("playlist.backToHymnal")}</Link></div>;
  if (!playlist) return <div className="page-container empty-state"><h1>{t("playlist.notFound")}</h1><Link to="/playlists">{t("playlist.backToPlaylists")}</Link></div>;
  return (
    <div className="page-container narrow-container">
      <Link to="/playlists" className="back-link"><ArrowLeft size={17} /> {t("playlist.all")}</Link>
      <div className="page-title"><span className="eyebrow">{t("playlist.eyebrow")}</span><h1>{playlist.name}</h1><p>{t("playlist.savedOnDevice", { count: playlistHymns.length })}</p></div>
      {playlistHymns.length ? <div className="hymn-list">{playlistHymns.map((hymn) => <div className="playlist-hymn-row" key={hymn._id}><HymnCard hymn={hymn} /><button className="icon-button danger-icon" aria-label={t("playlist.removeAria", { title: hymn.title })} onClick={() => updatePlaylist(playlist.id, (value) => ({ ...value, hymnNumbers: value.hymnNumbers.filter((number) => number !== hymn.songNumber), hymnIds: (value.hymnIds || []).filter((id) => id !== String(hymn._id)) }))}><Trash2 size={17} /></button></div>)}</div> : <div className="empty-state"><p>{t("playlist.detailEmpty")}</p><Link className="primary-button" to="/">{t("playlist.browse")}</Link></div>}
    </div>
  );
}
