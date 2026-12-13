import { Bookmark, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { HymnCard } from "../components/HymnCard";
import { Status } from "../components/Status";
import { usePublicData } from "../hooks/usePublicData";
import { usePreferences } from "../hooks/usePreferences";
import { usePublicText } from "../lib/publicText";

export function FavoritesPage() {
  const t = usePublicText();
  const { data: hymns, loading, error, reload } = usePublicData("/hymns", "hymns", []);
  const preferences = usePreferences();
  const saved = hymns.filter((hymn) =>
    preferences.favoriteIds.includes(String(hymn._id)) || preferences.favorites.includes(hymn.songNumber));
  return (
    <div className="page-container narrow-container">
      <div className="page-title"><span className="eyebrow">{t("collection.eyebrow")}</span><h1>{t("favorites.title")}</h1><p>{t("favorites.description")}</p><Link className="secondary-button" to="/bookmarks"><Bookmark size={16} />{t("bookmarks.title")}</Link></div>
      <Status loading={loading} error={error} onRetry={reload} />
      {saved.length ? <div className="hymn-list">{saved.map((hymn) => <HymnCard key={hymn._id} hymn={hymn} />)}</div> : !loading && <div className="empty-state"><Heart size={36} /><p>{t("favorites.empty")}</p></div>}
    </div>
  );
}
