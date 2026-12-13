import { useMemo, useState } from "react";
import { HymnCard } from "../components/HymnCard";
import { SearchField } from "../components/SearchField";
import { Status } from "../components/Status";
import { usePublicData } from "../hooks/usePublicData";
import { usePublicText } from "../lib/publicText";

export function SearchPage() {
  const t = usePublicText();
  const [query, setQuery] = useState("");
  const { data: hymns, loading, error, reload } = usePublicData("/hymns", "hymns", []);
  const results = useMemo(() => {
    const q = query.trim().normalize("NFC").toLocaleLowerCase();
    if (!q) return [];
    return hymns.filter((hymn) => [hymn.songNumber, hymn.title, hymn.subtitle, hymn.composer, hymn.category, ...(hymn.tags || []), ...(hymn.sections || []).map((s) => s.content?.plainText)].join(" ").normalize("NFC").toLocaleLowerCase().includes(q));
  }, [hymns, query]);
  return (
    <div className="page-container narrow-container">
      <div className="page-title"><span className="eyebrow">{t("search.pageEyebrow")}</span><h1>{t("search.pageTitle")}</h1><p>{t("search.description")}</p></div>
      <SearchField value={query} onChange={setQuery} />
      <Status loading={loading} error={error} onRetry={reload} />
      {query.trim() && <div className="section-heading search-count"><h2>{t("search.results")}</h2><span>{t("search.count", { count: results.length })}</span></div>}
      {!query.trim() ? <div className="empty-state"><span className="empty-icon">⌕</span><p>{t("search.startTyping")}</p></div> : results.length ? <div className="hymn-list">{results.map((hymn) => <HymnCard key={hymn.songNumber} hymn={hymn} />)}</div> : !loading && <div className="empty-state"><p>{t("search.noResults", { query })}</p></div>}
    </div>
  );
}
