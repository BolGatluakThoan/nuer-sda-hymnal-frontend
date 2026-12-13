import { Bookmark, Heart, Music2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toggleBookmark, toggleFavorite } from "../lib/preferences";
import { usePreferences } from "../hooks/usePreferences";
import { usePublicText } from "../lib/publicText";

export function HymnCard({ hymn, onPreferenceChange }) {
  const preferences = usePreferences();
  const t = usePublicText();
  const favorite = preferences.favoriteIds.includes(String(hymn._id))
    || preferences.favorites.includes(hymn.songNumber);
  const bookmarked = preferences.bookmarkIds.includes(String(hymn._id))
    || preferences.bookmarks.includes(hymn.songNumber);
  return (
    <article className="hymn-card">
      <Link to={`/hymn/${hymn.songNumber}`} className="hymn-card-main">
        <span className="hymn-number">{hymn.songNumber}</span>
        <span className="hymn-info">
          <strong>{hymn.title}</strong>
          <small>{[hymn.subtitle, hymn.composer, hymn.category].filter(Boolean).join(" · ")}</small>
        </span>
      </Link>
      <span className="hymn-card-meta">{hymn.audio?.url && <Music2 size={16} aria-label={t("hymn.audioAvailable")} />}{t("hymn.sectionsCount", { count: hymn.sections?.length || 0 })}</span>
      <button className={`icon-button ${favorite ? "is-favorite" : ""}`} onClick={() => { toggleFavorite(hymn.songNumber, hymn._id); onPreferenceChange?.(); }} aria-label={favorite ? t("hymn.removeFavorite") : t("hymn.addFavorite")}>
        <Heart size={19} fill={favorite ? "currentColor" : "none"} />
      </button>
      <button className={`icon-button ${bookmarked ? "is-bookmarked" : ""}`} onClick={() => toggleBookmark(hymn.songNumber, hymn._id)} aria-label={bookmarked ? t("hymn.removeBookmark") : t("hymn.addBookmark")}>
        <Bookmark size={18} fill={bookmarked ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
