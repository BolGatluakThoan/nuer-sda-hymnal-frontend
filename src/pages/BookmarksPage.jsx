import { Bookmark } from "lucide-react";
import { Link } from "react-router-dom";
import { HymnCard } from "../components/HymnCard";
import { Status } from "../components/Status";
import { usePublicData } from "../hooks/usePublicData";
import { usePreferences } from "../hooks/usePreferences";
import { usePublicText } from "../lib/publicText";

export function BookmarksPage() {
  const t = usePublicText();
  const { data: hymns, loading, error, reload } = usePublicData("/hymns", "hymns", []);
  const preferences = usePreferences();
  const saved = hymns.filter((hymn) =>
    preferences.bookmarkIds.includes(String(hymn._id)) || preferences.bookmarks.includes(hymn.songNumber));
  return (
    <div className="page-container narrow-container">
      <div className="page-title">
        <span className="eyebrow">{t("collection.eyebrow")}</span>
        <h1>{t("bookmarks.title")}</h1>
        <p>{t("bookmarks.description")}</p>
        <Link className="secondary-button" to="/favorites">{t("favorites.title")}</Link>
      </div>
      <Status loading={loading} error={error} onRetry={reload} />
      {saved.length
        ? <div className="hymn-list">{saved.map((hymn) => <HymnCard key={hymn._id} hymn={hymn} />)}</div>
        : !loading && <div className="empty-state"><Bookmark size={36} /><p>{t("bookmarks.empty")}</p></div>}
    </div>
  );
}
