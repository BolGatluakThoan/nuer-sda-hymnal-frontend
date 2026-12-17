import { Mail, MapPin, Phone, Globe } from "lucide-react";
import { usePublicData } from "../hooks/usePublicData";
import { Status } from "../components/Status";
import { appConfig } from "../lib/liveConfig";

function InfoPageStatus({ loading, error }) {
  return <Status loading={loading} error={error} />;
}

export function AboutPage() {
  const { data: config, loading, error } = usePublicData("/config", "config", appConfig);
  const about = config?.aboutPage || {};
  return (
    <div className="page-container narrow-container">
      <div className="page-title"><span className="eyebrow">ABOUT</span><h1>{about.title || "About the Nuer SDA Hymnal"}</h1></div>
      <InfoPageStatus loading={loading} error={error} />
      <section className="settings-group info-copy"><p>{about.description || "A simple place to browse, read, and save Nuer hymns for worship."}</p></section>
    </div>
  );
}

function getWebsiteHref(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

export function ContactPage() {
  const { data: config, loading, error } = usePublicData("/config", "config", appConfig);
  const contact = config?.contactPage || {};
  const phoneHref = (contact.phone || "").replace(/[^\d+]/g, "");
  const websiteHref = getWebsiteHref(contact.website);
  return (
    <div className="page-container narrow-container">
      <div className="page-title"><span className="eyebrow">GET IN TOUCH</span><h1>{contact.title || "Contact us"}</h1><p className="info-description">{contact.description || "For questions or feedback about the hymnal, please use the details below."}</p></div>
      <InfoPageStatus loading={loading} error={error} />
      <section className="settings-group contact-details" aria-label="Contact details">
        {contact.email && <a href={`mailto:${contact.email}`}><Mail size={18} /><span>{contact.email}</span></a>}
        {contact.phone && <a href={phoneHref ? `tel:${phoneHref}` : undefined}><Phone size={18} /><span>{contact.phone}</span></a>}
        {contact.website && (websiteHref
          ? <a href={websiteHref} target="_blank" rel="noreferrer"><Globe size={18} /><span>{contact.website}</span></a>
          : <p><Globe size={18} /><span>{contact.website}</span></p>)}
        {contact.address && <p><MapPin size={18} /><span>{contact.address}</span></p>}
        {!contact.email && !contact.phone && !contact.website && !contact.address && <p className="privacy-note">Contact information has not been added yet.</p>}
      </section>
    </div>
  );
}
