import { usePublicText } from "../lib/publicText";

export function HymnSection({ section, fontSize = 20 }) {
  const t = usePublicText();
  const type = (section.type || "verse").toLowerCase();
  const title = type === "chorus" ? t("lyrics.chorus", { number: section.number }) : type === "verse" ? t("lyrics.verse", { number: section.number }) : type;
  return (
    <section className={`lyric-section lyric-${type}`}>
      <span className="lyric-label">{title}</span>
      <p style={{ fontSize }}>{section.content?.plainText || ""}</p>
    </section>
  );
}
