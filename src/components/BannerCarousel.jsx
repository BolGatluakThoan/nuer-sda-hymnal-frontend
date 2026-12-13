import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { usePublicText } from "../lib/publicText";

export function BannerCarousel({ banners = [], showBackgroundImage = true, showControls = true }) {
  const [index, setIndex] = useState(0);
  const t = usePublicText();
  if (!banners.length) return null;
  const banner = banners[index % banners.length];
  const content = <><span className="banner-copy"><strong>{banner.title}</strong><span>{banner.description}</span></span></>;
  const target = banner.linkType === "hymn" ? `/hymn/${banner.linkTarget}` : banner.linkType === "category" ? `/?category=${encodeURIComponent(banner.linkTarget)}` : banner.linkType === "external" ? banner.linkTarget : "";
  return (
    <section className="banner-carousel" style={{ backgroundImage: showBackgroundImage && banner.imageUrl ? `linear-gradient(90deg,rgba(8,15,37,.82),rgba(8,15,37,.16)),url("${banner.imageUrl}")` : undefined }}>
      {target && banner.linkType === "external" ? <a className="banner-link" href={target} target="_blank" rel="noreferrer">{content}</a> : target ? <Link className="banner-link" to={target}>{content}</Link> : content}
      {showControls && banners.length > 1 && <div className="banner-controls"><button onClick={() => setIndex((index + banners.length - 1) % banners.length)} aria-label={t("banner.previous")}><ChevronLeft /></button><span>{index + 1} / {banners.length}</span><button onClick={() => setIndex((index + 1) % banners.length)} aria-label={t("banner.next")}><ChevronRight /></button></div>}
    </section>
  );
}
