import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Activity, Bell, BookOpen, Boxes, ChevronDown, ChevronRight, CircleUserRound, Eye, EyeOff, Image, Languages, LayoutDashboard, LogOut, Menu, Palette, Settings, Shield, SlidersHorizontal, Users, WifiOff, X } from "lucide-react";
import { api, isApiUnavailable, jsonBody, signAndUpload, rememberAdminSessionToken, forgetAdminSessionToken } from "../lib/api";
import { cacheWrite } from "../lib/offlineDb";
import { DEFAULT_WELCOME_FOOTER_TEXT } from "../lib/welcome";
import { getPublicText, PUBLIC_TEXT_FIELDS } from "../lib/publicText";
import { usePublicData } from "../hooks/usePublicData";
import { appConfig as bundledAppConfig } from "../lib/liveConfig";
import { NuerTextControl } from "../components/NuerTextControl";
import { correctNuerText } from "../lib/unicode";
import { MAX_RECENTLY_OPENED_HYMNS } from "../lib/preferences";

const roles = {
  super_admin: "Super Admin",
  content_admin: "Content Admin",
  branding_admin: "Branding Admin",
  media_admin: "Media Admin",
  moderator: "Moderator",
};
const permission = {
  dashboard: () => true,
  hymns: (role) => ["super_admin", "content_admin"].includes(role),
  categories: (role) => ["super_admin", "content_admin"].includes(role),
  homepage: (role) => ["super_admin", "branding_admin"].includes(role),
  pages: (role) => ["super_admin", "branding_admin"].includes(role),
  announcements: (role) => ["super_admin", "moderator"].includes(role),
  banners: (role) => ["super_admin", "branding_admin"].includes(role),
  branding: (role) => ["super_admin", "branding_admin"].includes(role),
  features: (role) => ["super_admin", "branding_admin"].includes(role),
  keyboard: (role) => ["super_admin", "branding_admin"].includes(role),
  language: (role) => ["super_admin", "branding_admin"].includes(role),
  users: (role) => role === "super_admin",
  audit: (role) => role === "super_admin",
  profile: () => true,
};
const navItems = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["hymns", "Hymns", BookOpen],
  ["categories", "Categories", Boxes],
  ["homepage", "Homepage", Settings],
  ["pages", "About & Contact", BookOpen],
  ["announcements", "Announcements", Bell],
  ["banners", "Banners", Image],
  ["branding", "Branding", Palette],
  ["features", "Features", SlidersHorizontal],
  ["keyboard", "Keyboard", Settings],
  ["language", "Language & labels", Languages],
  ["users", "Admin users", Users],
  ["audit", "Audit log", Activity],
  ["profile", "My profile", CircleUserRound],
];

function PasswordInput({ id, name, value, onChange, autoComplete = "current-password", required = false, placeholder = "", minLength, defaultValue }) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="password-field">
      <input
        type={visible ? "text" : "password"}
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        inputMode="text"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        required={required}
        placeholder={placeholder}
        minLength={minLength}
        defaultValue={defaultValue}
      />
      <button type="button" className="password-toggle" onClick={() => setVisible((current) => !current)} aria-label={visible ? "Hide password" : "Show password"} title={visible ? "Hide password" : "Show password"}>
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </span>
  );
}

function AdminImagePreview({ src, alt, emptyMessage, fit = "cover" }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  return (
    <div className={`admin-image-preview wide-field${fit === "contain" ? " contain-preview" : ""}`}>
      {src ? failed
        ? <p role="status">Image preview could not load. Check the image URL.</p>
        : <img src={src} alt={alt} onError={() => setFailed(true)} />
        : <p>{emptyMessage}</p>}
    </div>
  );
}

function AdminLogin({ onLogin, error, busy, appConfig }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const text = (key) => getPublicText(appConfig?.publicText, key);
  return (
    <div className="admin-login-screen">
      <form className="admin-login-card" onSubmit={(event) => { event.preventDefault(); onLogin(email, password); }}>
        <span className="admin-brand-icon">♪</span><p className="eyebrow">NUER SDA HYMNAL</p><h1>{text("admin.loginTitle")}</h1><p className="admin-muted">{text("admin.loginSubtitle")}</p><p className="admin-muted" role="status">{text(navigator.onLine ? "admin.loginOnlineStatus" : "admin.loginOfflineStatus")}</p>
        <label>{text("admin.loginEmail")}<input id="admin-email" type="email" name="email" autoComplete="username" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>{text("admin.loginPassword")}<PasswordInput id="admin-password" name="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <div className="admin-error" role="alert">{error}</div>}
        <button className="admin-primary-button" disabled={busy}>{busy ? "Signing in…" : text("admin.loginSignIn")}</button>
        <Link className="admin-back-link" to="/hymns">← {text("offline.adminBackButton")}</Link>
      </form>
    </div>
  );
}

export function AdminApp() {
  const { data: appConfig, setData: setAppConfig } = usePublicData("/config", "config", bundledAppConfig);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine);
  const [sessionUnavailable, setSessionUnavailable] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    const handleConfigUpdate = (event) => setAppConfig(event.detail);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("appconfigchange", handleConfigUpdate);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("appconfigchange", handleConfigUpdate);
    };
  }, [setAppConfig]);

  useEffect(() => {
    if (!online) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);
    setLoading(true);
    setError("");
    setSessionUnavailable(false);
    api("/admin/auth/me", { signal: controller.signal })
      .then((result) => { if (active) setUser(result.user); })
      .catch((requestError) => {
        if (!active) return;
        setUser(null);
        if (!navigator.onLine || isApiUnavailable(requestError)) {
          setSessionUnavailable(true);
          setError("");
        } else if (requestError.status !== 401) {
          setError(`Could not check admin session. ${requestError.message}`);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [online]);

  const login = async (email, password) => {
    setBusy(true);
    setError("");
    try {
      const result = await api("/admin/auth/login", { method: "POST", body: jsonBody({ email, password }) });
      rememberAdminSessionToken(result.token);
      setUser(result.user);
      navigate("/admin/dashboard", { replace: true });
    } catch (requestError) {
      if (!navigator.onLine || isApiUnavailable(requestError)) {
        setUser(null);
        setSessionUnavailable(true);
        setError("");
      } else {
        setError(requestError.message);
      }
    } finally {
      setBusy(false);
    }
  };
  const logout = async () => {
    try { await api("/admin/auth/logout", { method: "POST" }); }
    finally {
      forgetAdminSessionToken();
      setUser(null);
      navigate("/admin/login", { replace: true });
    }
  };

  if ((!online && !user) || sessionUnavailable) {
    return (
      <div className="admin-login-screen">
        <section className="admin-login-card admin-offline-card" role="status">
          <span className="admin-brand-icon" aria-hidden="true"><WifiOff size={25} /></span>
          <p className="eyebrow">NUER SDA HYMNAL</p>
          <h1>{getPublicText(appConfig?.publicText, "offline.adminTitle")}</h1>
          <p className="admin-muted">{getPublicText(appConfig?.publicText, "offline.adminSessionMessage")}</p>
          <button className="admin-primary-button" type="button" onClick={() => navigate("/hymns")}>{getPublicText(appConfig?.publicText, "offline.adminBackButton")}</button>
        </section>
      </div>
    );
  }
  if (loading && location.pathname !== "/admin/login") return <div className="admin-loading">Loading admin session…</div>;
  if (!user && location.pathname === "/admin/login") {
    return <AdminLogin onLogin={login} error={error} busy={busy} appConfig={appConfig} />;
  }
  if (!user) {
    if (location.pathname !== "/admin/login") return <Navigate to="/admin/login" replace />;
    return <AdminLogin onLogin={login} error={error} busy={busy} appConfig={appConfig} />;
  }
  if (location.pathname === "/admin/login") return <Navigate to="/admin/dashboard" replace />;
  const allowed = navItems.filter(([key]) => permission[key](user.role));

  return (
    <div className="admin-app">
      <aside className={`admin-sidebar ${drawer ? "drawer-open" : ""}`}>
        <div className="admin-sidebar-brand"><span className="admin-brand-icon" aria-hidden="true">♪</span><div><strong>Nuer SDA Hymnal</strong><small>Admin console</small></div><button className="admin-mobile-close" onClick={() => setDrawer(false)} aria-label="Close menu"><X /></button></div>
        <nav className="admin-nav">{allowed.map(([key, label, Icon]) => <NavLink key={key} to={`/admin/${key}`} onClick={() => setDrawer(false)}><Icon size={18} /><span>{label}</span><ChevronRight size={15} /></NavLink>)}</nav>
        <div className="admin-user-foot"><span className="admin-avatar">{user.displayName?.slice(0, 1)?.toUpperCase() || "A"}</span><span className="admin-user-info"><strong>{user.displayName}</strong><small>{roles[user.role] || user.role}</small></span><button onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button></div>
      </aside>
      {drawer && <button className="admin-scrim" onClick={() => setDrawer(false)} aria-label="Close menu" />}
      <main className="admin-main">
        <header className="admin-topbar"><button className="admin-menu-button" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu /></button><div><small>NUER SDA HYMNAL / ADMIN</small><strong>{allowed.find(([key]) => location.pathname.endsWith(`/${key}`))?.[1] || "Dashboard"}</strong></div><Link to="/hymns" className="admin-view-public">View public app <ChevronDown size={15} /></Link></header>
        <Routes>
          <Route path="/" element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard user={user} />} />
          <Route path="hymns" element={permission.hymns(user.role) ? <HymnManager /> : <Forbidden />} />
          <Route path="categories" element={permission.categories(user.role) ? <CategoryManager /> : <Forbidden />} />
          <Route path="homepage" element={permission.homepage(user.role) ? <ConfigManager section="homepage" /> : <Forbidden />} />
          <Route path="pages" element={permission.pages(user.role) ? <ConfigManager section="pages" /> : <Forbidden />} />
          <Route path="features" element={permission.features(user.role) ? <ConfigManager section="features" /> : <Forbidden />} />
          <Route path="branding" element={permission.branding(user.role) ? <ConfigManager section="branding" /> : <Forbidden />} />
          <Route path="keyboard" element={permission.keyboard(user.role) ? <KeyboardManager /> : <Forbidden />} />
          <Route path="language" element={permission.language(user.role) ? <LanguageManager /> : <Forbidden />} />
          <Route path="announcements" element={permission.announcements(user.role) ? <AnnouncementManager /> : <Forbidden />} />
          <Route path="banners" element={permission.banners(user.role) ? <BannerManager /> : <Forbidden />} />
          <Route path="users" element={permission.users(user.role) ? <AdminUsersManager currentUser={user} /> : <Forbidden />} />
          <Route path="audit" element={permission.audit(user.role) ? <AuditManager /> : <Forbidden />} />
          <Route path="profile" element={<ProfileManager user={user} onUpdated={setUser} />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function AdminPage({ title, description, children, actions }) {
  return <section className="admin-page"><div className="admin-page-heading"><div><p className="admin-eyebrow">CONTENT MANAGEMENT</p><h1>{title}</h1><p>{description}</p></div>{actions}</div>{children}</section>;
}

function AdminDashboard({ user }) {
  const { data: hymns, loading, error } = usePublicData("/hymns", "hymns", []);
  const [logs, setLogs] = useState([]);
  const [logsError, setLogsError] = useState("");
  useEffect(() => {
    if (user.role === "super_admin") api("/admin/audit-log").then((data) => setLogs(data.logs)).catch((requestError) => setLogsError(requestError.message));
  }, [user.role]);
  const stats = [
    ["Hymns", hymns.length, "Across the catalog"],
    ["Categories", new Set(hymns.map((hymn) => hymn.category).filter(Boolean)).size, "Organizing the hymnal"],
    ["With audio", hymns.filter((hymn) => hymn.audio?.url).length, "Audio recordings"],
    ["Audit entries", logs.length, "Recorded actions"],
  ];
  return <AdminPage title={`Welcome, ${user.displayName || "Admin"}`} description={`${roles[user.role] || user.role} · Control hymnal content and application settings.`}>
    {(error || logsError) && <div className="admin-error">{error || logsError}</div>}
    <div className="admin-stat-grid">{stats.map(([label, value, note]) => <div className="admin-stat" key={label}><span>{label}</span><strong>{loading && label === "Hymns" ? "…" : value}</strong><small>{note}</small></div>)}</div>
    <div className="admin-panel"><div className="admin-panel-heading"><div><h2>Recent activity</h2><p>Changes made by administrators.</p></div><button className="admin-quiet-button" onClick={() => api("/admin/audit-log").then((data) => setLogs(data.logs))}>Refresh</button></div>
      {logs.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Activity</th><th>Administrator</th><th>Resource</th><th>Time</th></tr></thead><tbody>{logs.slice(0, 8).map((log) => <tr key={log._id}><td>{log.description}</td><td>{log.adminEmail}</td><td>{log.resourceType}</td><td>{new Date(log.timestamp).toLocaleString()}</td></tr>)}</tbody></table></div> : <p className="admin-empty">{user.role === "super_admin" ? "No recorded activity yet." : "Activity overview is available to super admins."}</p>}
    </div>
  </AdminPage>;
}

function HymnManager() {
  const [hymns, setHymns] = useState([]);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const load = useCallback(() => api("/admin/hymns")
    .then((result) => {
      setHymns(result.hymns);
      setError("");
      return result.hymns;
    })
    .catch((e) => {
      setError(e.message);
      return null;
    }), []);
  useEffect(() => { load(); }, [load]);
  const visible = hymns.filter((hymn) => [hymn.songNumber, hymn.title, hymn.composer, hymn.category].join(" ").toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const startEdit = (hymn = null) => setEditing(hymn ? { ...structuredClone(hymn), sections: structuredClone(hymn.sections || []) } : {
    songNumber: hymns.filter((item) => !item.isArchived).length + 1,
    title: "", subtitle: "", composer: "", category: "", tags: [],
    sections: [{ id: crypto.randomUUID(), type: "verse", number: 1, order: 0, content: { plainText: "", html: "" } }],
    audio: null,
  });
  const archive = async (hymn) => {
    if (!window.confirm(`Archive hymn #${hymn.songNumber}: ${hymn.title}? Active hymns will be renumbered consecutively and archived hymns moved after them. Existing links and saved references may change.`)) return;
    try { await api(`/admin/hymns/${hymn.songNumber}`, { method: "DELETE" }); setMessage(""); await load(); } catch (e) { setError(e.message); }
  };
  const deletePermanently = async (hymn) => {
    if (!window.confirm(`Permanently delete hymn #${hymn.songNumber}: ${hymn.title}? Active hymns will be renumbered consecutively and archived hymns moved after them. Existing links and saved references may change. This cannot be undone.`)) return;
    try { await api(`/admin/hymns/${hymn.songNumber}/permanent`, { method: "DELETE" }); setMessage(""); await load(); } catch (e) { setError(e.message); }
  };
  const renumber = async () => {
    if (!window.confirm("Renumber active hymns consecutively from 1 and move archived hymns after them? Hymn links and saved references that use numbers may change.")) return;
    setError("");
    try {
     const result = await api("/admin/hymns/renumber", { method: "POST" });
     setMessage(result.renumberedCount ? `Renumbered ${result.renumberedCount} hymn numbers.` : "Hymn numbers are already in order.");
     await load();
    } catch (e) { setError(e.message); setMessage(""); }
  };
  return <AdminPage title="Hymns" description={`${hymns.length} hymns · Edit song text, metadata and audio links.`} actions={<div className="admin-hymn-actions"><button className="admin-quiet-button" onClick={renumber}>Renumber</button><button className="admin-primary-button compact" onClick={() => startEdit()}>＋ Add hymn</button></div>}>
    {error && <div className="admin-error">{error}</div>}
    {message && <div className="admin-success" role="status">{message}</div>}
    {editing && <HymnEditor hymn={editing} onCancel={() => setEditing(null)} onSaved={async (result) => {
      setEditing(null);
      const savedHymns = await load();
      const action = (result.created ?? !editing._id) ? "Added" : "Updated";
      if (!savedHymns) {
        setMessage(`${action} hymn #${result.hymn.songNumber}.`);
        return;
      }
      const activeHymns = savedHymns.filter((item) => !item.isArchived).length;
      setMessage(`${action} hymn #${result.hymn.songNumber}. Total catalog: ${savedHymns.length} hymns (${activeHymns} active, ${savedHymns.length - activeHymns} archived).`);
    }} />}
    <div className="admin-toolbar"><NuerTextControl id="admin-hymn-filter" name="q" value={query} onChange={setQuery} placeholder="Search number, title, composer, category…" /><span>{visible.length} records</span></div>
    <div className="admin-panel admin-table-wrap"><table className="admin-table"><thead><tr><th>#</th><th>Hymn</th><th>Category</th><th>Sections</th><th>Audio</th><th></th></tr></thead><tbody>{visible.map((hymn) => <tr key={hymn.songNumber}><td>{hymn.songNumber}</td><td><strong>{hymn.title}</strong><small>{hymn.composer ? `${hymn.composer} · ` : ""}{hymn.isArchived ? "Archived" : "Active"}</small></td><td>{hymn.category || "—"}</td><td>{hymn.sections?.length || 0}</td><td>{hymn.audio?.url ? "Available" : "—"}</td><td className="table-actions"><button onClick={() => startEdit(hymn)}>Edit</button>{!hymn.isArchived && <button className="danger-text" onClick={() => archive(hymn)}>Archive</button>}<button className="danger-text" onClick={() => deletePermanently(hymn)}>Delete</button></td></tr>)}</tbody></table>{!visible.length && <p className="admin-empty">No hymns match this search.</p>}</div>
  </AdminPage>;
}

function HymnEditor({ hymn, onCancel, onSaved }) {
  const [draft, setDraft] = useState(hymn);
  const [busy, setBusy] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [audioUploadNotice, setAudioUploadNotice] = useState("");
  const [error, setError] = useState("");
  const [correctionPreview, setCorrectionPreview] = useState(null);
  const [correctionUndo, setCorrectionUndo] = useState(null);
  const update = (key, value) => {
    setCorrectionUndo(null);
    setCorrectionPreview(null);
    setDraft((old) => ({ ...old, [key]: value }));
  };
  const updateSection = (index, key, value) => {
    setCorrectionUndo(null);
    setCorrectionPreview(null);
    setDraft((old) => ({ ...old, sections: old.sections.map((section, i) => i === index ? { ...section, [key]: value } : section) }));
  };
  const updateSectionText = (index, text) => {
    setCorrectionUndo(null);
    setCorrectionPreview(null);
    setDraft((old) => ({ ...old, sections: old.sections.map((section, i) => i === index ? { ...section, content: { ...section.content, plainText: text } } : section) }));
  };
  const correctLetters = (profile) => {
    const corrected = {
      ...draft,
      title: correctNuerText(draft.title || "", profile),
      subtitle: correctNuerText(draft.subtitle || "", profile),
      composer: correctNuerText(draft.composer || "", profile),
      category: correctNuerText(draft.category || "", profile),
      tags: Array.isArray(draft.tags) ? draft.tags.map((tag) => correctNuerText(tag, profile)) : typeof draft.tags === "string" ? draft.tags.split(",").map((tag) => correctNuerText(tag.trim(), profile)).filter(Boolean) : draft.tags,
      sections: draft.sections.map((section) => {
        const plainText = correctNuerText(section.content?.plainText || "", profile);
        const html = `<p>${plainText.split(/\r?\n/).map((line) => line
          .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"))
          .join("<br>")}</p>`;
        return { ...section, content: { plainText, html } };
      }),
    };
    const changes = [
      ["Title", draft.title, corrected.title],
      ["Subtitle", draft.subtitle || "", corrected.subtitle],
      ["Composer", draft.composer || "", corrected.composer],
      ["Category", draft.category || "", corrected.category],
      ...(JSON.stringify(draft.tags || []) === JSON.stringify(corrected.tags || []) ? [] : [["Tags", Array.isArray(draft.tags) ? draft.tags.join(", ") : draft.tags || "", Array.isArray(corrected.tags) ? corrected.tags.join(", ") : corrected.tags || ""]]),
      ...draft.sections.flatMap((section, index) => {
        const before = section.content?.plainText || "";
        const after = corrected.sections[index].content.plainText;
        return before === after ? [] : [[`Section ${index + 1}`, before, after]];
      }),
    ].filter(([, before, after]) => before !== after);
    setCorrectionPreview({ profile, draft: corrected, changes });
    setError("");
  };
  const applyCorrections = () => {
    if (!correctionPreview?.changes.length) return;
    setCorrectionUndo(draft);
    setDraft(correctionPreview.draft);
    setCorrectionPreview(null);
  };
  const moveSection = (index, direction) => {
    setCorrectionUndo(null);
    setCorrectionPreview(null);
    setDraft((old) => {
      const sections = [...old.sections];
      const target = index + direction;
      if (target < 0 || target >= sections.length) return old;
      [sections[index], sections[target]] = [sections[target], sections[index]];
      return { ...old, sections: sections.map((section, order) => ({ ...section, order })) };
    });
  };
  const uploadAudio = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    setAudioUploadNotice("");
    setError("");
    try {
      const url = await signAndUpload(file, "audio");
      update("audio", { sourceType: "upload", url });
      setAudioUploadNotice(`Uploaded ${file.name}. Save hymn to publish it.`);
    }
    catch (e) { setError(e.message); }
    finally { setUploadingAudio(false); }
  };
  const save = async (event) => {
    event.preventDefault();
    const escapeHtml = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const data = {
      ...draft,
      songNumber: Number(draft.songNumber),
      tags: typeof draft.tags === "string" ? draft.tags.split(",").map((tag) => tag.trim()).filter(Boolean) : draft.tags,
      sections: draft.sections.map((section, order) => {
        const plainText = section.content.plainText.trim();
        const html = `<p>${plainText.split(/\r?\n/).map(escapeHtml).join("<br>")}</p>`;
        return { ...section, number: Number(section.number), order, content: { plainText, html } };
      }),
      title: draft.title.trim(),
      subtitle: (draft.subtitle || "").trim(),
      composer: (draft.composer || "").trim(),
      category: (draft.category || "").trim(),
    };
    if (!Number.isInteger(data.songNumber) || data.songNumber < 1 || !data.title.trim()) return setError("A valid hymn number and title are required.");
    if (!data.sections.length || data.sections.some((section) => !section.content.plainText)) return setError("Add at least one section and complete every section.");
    if (data.sections.some((section) => section.content.plainText.length > 5000)) return setError("Each hymn section must be no more than 5,000 characters.");
    setBusy(true); setError("");
    try {
      const path = hymn._id ? "/admin/hymns" : "/admin/hymns/insert";
      const result = await api(path, { method: "POST", body: jsonBody(data) });
      await onSaved(result);
    }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  return <div className="admin-panel admin-editor">
    <div className="admin-panel-heading"><h2>{hymn._id ? `Edit hymn ${hymn.songNumber}` : "Add hymn"}</h2><div className="row-actions">{correctionUndo && <button type="button" className="admin-quiet-button" onClick={() => { setDraft(correctionUndo); setCorrectionUndo(null); }}>Undo corrections</button>}<button type="button" className="admin-quiet-button" onClick={() => correctLetters("old")}>Preview old PDF corrections</button><button type="button" className="admin-quiet-button" onClick={() => correctLetters("new")}>Preview new PDF corrections</button><button type="button" className="admin-quiet-button" onClick={onCancel}>← Back to Hymns</button></div></div>
    {correctionPreview && <div className="admin-correction-preview" role="region" aria-label="Nuer correction preview">
      <div className="admin-panel-heading"><div><h2>Review proposed {correctionPreview.profile} PDF corrections</h2><p>Recognized PDF glyphs are corrected using nearby letters; uncertain symbols are left unchanged. Review the changes before applying them. Nothing is saved until you choose Save hymn.</p></div></div>
      {correctionPreview.changes.length ? <div className="admin-correction-changes">{correctionPreview.changes.map(([label, before, after]) => <div className="admin-correction-change" key={label}>
        <strong>{label}</strong><div className="admin-correction-values"><div><small>Before</small><pre>{before}</pre></div><div><small>After</small><pre>{after}</pre></div></div>
      </div>)}</div> : <p className="admin-correction-empty">No known corrections found.</p>}
      <div className="admin-correction-actions"><button type="button" className="admin-quiet-button" onClick={() => setCorrectionPreview(null)}>Keep original</button><button type="button" className="admin-primary-button compact" disabled={!correctionPreview.changes.length} onClick={applyCorrections}>Apply corrections</button></div>
    </div>}
    <form className="admin-form-grid" onSubmit={save}>
      <label>Hymn number<input id="hymn-song-number" name="songNumber" type="number" min="1" value={draft.songNumber} onChange={(event) => update("songNumber", event.target.value)} required /></label>
      <label>Title<NuerTextControl id="hymn-title" name="title" value={draft.title} onChange={(value) => update("title", value)} required maxLength="240" /></label>
      <label>Subtitle<NuerTextControl id="hymn-subtitle" name="subtitle" value={draft.subtitle || ""} onChange={(value) => update("subtitle", value)} /></label>
      <label>Composer<NuerTextControl id="hymn-composer" name="composer" value={draft.composer || ""} onChange={(value) => update("composer", value)} /></label>
      <label>Category<NuerTextControl id="hymn-category" name="category" value={draft.category || ""} onChange={(value) => update("category", value)} /></label>
      <label>Tags (comma-separated)<NuerTextControl id="hymn-tags" name="tags" value={(draft.tags || []).join?.(", ") ?? draft.tags} onChange={(value) => update("tags", value)} /></label>
      <label className="wide-field">Audio URL<input id="hymn-audio-url" name="audioUrl" type="url" value={draft.audio?.url || ""} onChange={(event) => { setAudioUploadNotice(""); update("audio", event.target.value ? { sourceType: draft.audio?.sourceType || "url", url: event.target.value } : null); }} placeholder="https://…" /></label>
      <label className="wide-field">Upload audio file<input id="hymn-audio-file" name="audioFile" type="file" accept="audio/*" onChange={uploadAudio} disabled={uploadingAudio} /><small role={audioUploadNotice ? "status" : undefined}>{uploadingAudio ? "Uploading audio to Cloudinary…" : audioUploadNotice || "Choose an audio file to upload. After it uploads, review the Audio URL and click Save hymn. This requires Cloudinary credentials on the server."}</small></label>
      <div className="wide-field admin-section-editor">
        <div className="admin-panel-heading"><h2>Lyrics sections ({draft.sections.length}/20)</h2><button type="button" className="admin-quiet-button" disabled={draft.sections.length >= 20} onClick={() => update("sections", [...draft.sections, { id: crypto.randomUUID(), type: "verse", number: draft.sections.filter((section) => section.type === "verse").length + 1, order: draft.sections.length, content: { plainText: "", html: "" } }])}>＋ Add section</button></div>
        {draft.sections.map((section, index) => <div className="admin-section-item" key={section.id}>
          <div className="admin-section-heading"><strong>Section {index + 1}</strong><div><button type="button" onClick={() => moveSection(index, -1)} disabled={index === 0} aria-label="Move section up">↑</button><button type="button" onClick={() => moveSection(index, 1)} disabled={index === draft.sections.length - 1} aria-label="Move section down">↓</button><button type="button" className="danger-text" onClick={() => update("sections", draft.sections.filter((_, i) => i !== index))} aria-label="Remove section">Remove</button></div></div>
          <div className="admin-form-grid"><label>Type<select id={`section-type-${section.id}`} name={`sectionType-${section.id}`} value={section.type} onChange={(event) => updateSection(index, "type", event.target.value)}>{["verse", "chorus", "bridge", "intro", "ending"].map((type) => <option value={type} key={type}>{type}</option>)}</select></label><label>Number<input id={`section-number-${section.id}`} name={`sectionNumber-${section.id}`} type="number" min="0" value={section.number} onChange={(event) => updateSection(index, "number", Number(event.target.value))} /></label></div>
          <label className="wide-field">Text<NuerTextControl id={`section-text-${section.id}`} name={`sectionText-${section.id}`} multiline rows="4" value={section.content?.plainText || ""} onChange={(text) => updateSectionText(index, text)} maxLength="5000" /></label>
        </div>)}
      </div>
      {error && <div className="wide-field admin-error">{error}</div>}
      <div className="wide-field admin-form-footer"><button type="button" className="admin-quiet-button" onClick={onCancel}>← Back to Hymns</button><button className="admin-primary-button" disabled={busy || uploadingAudio}>{busy ? "Saving…" : "Save hymn"}</button></div>
    </form>
  </div>;
}

function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState("");
  const { data: hymns } = usePublicData("/hymns", "hymns", []);
  const load = useCallback(() => api("/categories").then((result) => setCategories(result.categories)).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const save = async (next) => {
    try { const result = await api("/admin/categories", { method: "PUT", body: jsonBody({ categories: next }) }); setCategories(result.categories); }
    catch (e) { setError(e.message); }
  };
  return <AdminPage title="Categories" description="Organize hymns into collections and browse groups.">
    {error && <div className="admin-error">{error}</div>}
    <form className="admin-inline-form" onSubmit={(event) => { event.preventDefault(); const value = newCategory.trim(); if (value && !categories.includes(value)) save([...categories, value].sort()); setNewCategory(""); }}>
      <input id="new-category-name" name="category" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="New category name" maxLength="120" /><button className="admin-primary-button compact">Add category</button>
    </form>
    <div className="admin-panel"><div className="admin-list">{categories.map((category) => <div className="admin-list-row" key={category}><div><strong>{category}</strong><small>{hymns.filter((hymn) => hymn.category === category).length} hymns</small></div><button className="danger-text" onClick={() => { if (window.confirm(`Remove "${category}" from categories? Hymn records will not be changed.`)) save(categories.filter((item) => item !== category)); }}>Remove</button></div>)}</div></div>
  </AdminPage>;
}

function ConfigManager({ section }) {
  const { data: fetchedConfig, loading, error: fetchError } = usePublicData("/config", "config", null);
  const [config, setConfig] = useState(null);
  const [featuredHymnNumbers, setFeaturedHymnNumbers] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [uploadingBrandingImage, setUploadingBrandingImage] = useState(false);
  useEffect(() => {
    if (!fetchedConfig) return;
    setFeaturedHymnNumbers(Array.isArray(fetchedConfig.homepage?.featuredHymns)
      ? fetchedConfig.homepage.featuredHymns.join(", ")
      : "");
    setConfig({
      ...fetchedConfig,
      welcomePage: {
        ...(fetchedConfig.welcomePage || {}),
        footerText: fetchedConfig.welcomePage?.footerText ?? DEFAULT_WELCOME_FOOTER_TEXT,
      },
    });
  }, [fetchedConfig]);
  const isHomepage = section === "homepage";
  const isFeatures = section === "features";
  const isPages = section === "pages";
  const heading = isHomepage ? "Homepage configuration" : isFeatures ? "Feature toggles" : isPages ? "About & Contact pages" : "Branding & theme";
  const change = (path, value) => setConfig((old) => {
    const next = structuredClone(old);
    let node = next;
    for (const key of path.slice(0, -1)) node = node[key];
    node[path[path.length - 1]] = value;
    return next;
  });
  const save = async () => {
    setError(""); setNotice("");
    try {
      const configToSave = structuredClone(config);
      const recentHymnLimit = Number(configToSave.homepage.recentHymnLimit);
      configToSave.homepage.recentHymnLimit = Number.isInteger(recentHymnLimit)
        ? Math.min(MAX_RECENTLY_OPENED_HYMNS, Math.max(1, recentHymnLimit))
        : 10;
      configToSave.homepage.featuredHymns = featuredHymnNumbers
        .split(",")
        .map((value) => Number(value.trim()))
        .filter((value) => Number.isInteger(value) && value > 0);
      const result = await api("/admin/config", { method: "PUT", body: jsonBody({ config: configToSave }) });
      setConfig(result.config);
      setFeaturedHymnNumbers((result.config.homepage.featuredHymns || []).join(", "));
      let offlineCopyError = "";
      try {
        await cacheWrite("/config", result.config);
      } catch (cacheError) {
        offlineCopyError = cacheError.message;
      }
      window.dispatchEvent(new CustomEvent("appconfigchange", { detail: result.config }));
      setNotice(offlineCopyError
        ? `Saved online, but could not update this device's offline copy: ${offlineCopyError}`
        : "Configuration saved and applied.");
      if (result.cleanupWarning) setError(result.cleanupWarning);
    }
    catch (e) { setError(e.message); }
  };
  const uploadBrandingImage = async (event, path, imageName) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    const inputElement = event.currentTarget;
    setError(""); setNotice(""); setUploadingBrandingImage(true);
    try {
      const url = await signAndUpload(file, "branding");
      change(path, url);
      setNotice(`${imageName} uploaded. Save changes to apply it.`);
    } catch (e) { setError(e.message); }
    finally { setUploadingBrandingImage(false); inputElement.value = ""; }
  };
  const input = (label, path, type = "text") => {
    const name = path.join(".");
    const id = `config-${name.replace(/\./g, "-")}`;
    const value = path.reduce((current, key) => current?.[key], config) ?? "";
    const onValueChange = (nextValue) => change(path, type === "number" ? Number(nextValue) : nextValue);
    return <label>{label}{type === "text"
      ? <NuerTextControl id={id} name={name} type={type} value={String(value)} onChange={onValueChange} />
      : <input id={id} name={name} type={type} value={value} onChange={(event) => change(path, type === "checkbox" ? event.target.checked : type === "number" ? Number(event.target.value) : event.target.value)} />}</label>;
  };
  const textarea = (label, path, rows = 5) => {
    const name = path.join(".");
    const id = `config-${name.replace(/\./g, "-")}`;
    const value = path.reduce((current, key) => current?.[key], config) ?? "";
    return <label className="wide-field">{label}<NuerTextControl id={id} name={name} multiline rows={rows} value={String(value)} onChange={(nextValue) => change(path, nextValue)} /></label>;
  };
  const toggle = (label, path, description = "") => {
    const name = path.join(".");
    const id = `config-${name.replace(/\./g, "-")}`;
    return <label className="admin-toggle-row"><span><strong>{label}</strong>{description && <small>{description}</small>}</span><input id={id} name={name} type="checkbox" checked={Boolean(path.reduce((value, key) => value?.[key], config))} onChange={(event) => change(path, event.target.checked)} /></label>;
  };
  if (loading) return <AdminPage title={heading} description="Loading settings…"><div className="admin-panel admin-empty">Loading configuration…</div></AdminPage>;
  return <AdminPage title={heading} description={isHomepage ? "Choose which content sections appear on the public homepage." : isFeatures ? "Enable or disable capabilities across the public hymnal." : isPages ? "Edit the public About and Contact pages. Changes are saved with the app configuration and cached on this device." : "Update the identity, colors and welcome screen shown to visitors."} actions={<button className="admin-primary-button compact" onClick={save} disabled={uploadingBrandingImage}>{uploadingBrandingImage ? "Uploading…" : "Save changes"}</button>}>
    {fetchError && <div className="admin-error">{fetchError}</div>}{error && <div className="admin-error">{error}</div>}{notice && <div className="admin-success">{notice}</div>}
    {!config ? <div className="admin-panel admin-empty">Configuration is unavailable.</div> : <div className="admin-panel admin-config-form">
      {isHomepage && <><h2>Homepage sections</h2>{toggle("Recently opened", ["homepage", "showRecentHymns"])}<label>Number of recent hymns<input id="config-recent-hymn-limit" name="homepage.recentHymnLimit" type="number" min="1" max={MAX_RECENTLY_OPENED_HYMNS} step="1" value={config.homepage.recentHymnLimit ?? 10} onChange={(event) => change(["homepage", "recentHymnLimit"], Number(event.target.value))} /></label><p className="admin-help">Choose 1–{MAX_RECENTLY_OPENED_HYMNS}. Only hymns in each visitor’s recent history can be shown.</p>{toggle("Favorites", ["homepage", "showFavorites"])}{toggle("Featured hymns", ["homepage", "showFeatured"])}{toggle("Categories", ["homepage", "showCategories"])}{toggle("Announcements", ["homepage", "showAnnouncements"])}<label>Featured hymn numbers (comma-separated)<input id="config-featured-hymns" name="homepage.featuredHymns" type="text" value={featuredHymnNumbers} onChange={(event) => setFeaturedHymnNumbers(event.target.value)} /></label><p className="admin-help">Only valid positive hymn numbers are saved. Numbers without a matching hymn are ignored by the home screen.</p></>}
      {isFeatures && <><h2>Public features</h2>{toggle("Audio playback", ["featureToggles", "audioEnabled"])}{toggle("Playlists", ["featureToggles", "playlistsEnabled"])}{toggle("Worship mode", ["featureToggles", "worshipModeEnabled"])}{toggle("Auto-scroll", ["featureToggles", "autoScrollEnabled"])}</>}
      {isPages && <>
        <h2>About page</h2>
        {input("Page title", ["aboutPage", "title"])}
        {textarea("About text", ["aboutPage", "description"])}
        <h2>Contact page</h2>
        {input("Page title", ["contactPage", "title"])}
        {input("Introductory message", ["contactPage", "description"])}
        <div className="admin-form-grid">{input("Contact email", ["contactPage", "email"], "email")}{input("Phone number", ["contactPage", "phone"], "tel")}{input("Website (include https://)", ["contactPage", "website"], "url")}{input("Address", ["contactPage", "address"])}</div>
      </>}
      {!isHomepage && !isFeatures && !isPages && <>
        <h2>Application identity</h2>
        {input("App footer text", ["copyrightText"])}
        <p className="admin-help wide-field">The current year is added automatically before this text. You can enter this wording in Nuer or another language.</p>
        {input("Top welcome message", ["welcomePage", "welcomeMessage"])}
        {input("App title", ["welcomePage", "title"])}
        {input("Subtitle", ["welcomePage", "subtitle"])}
        <h2>Featured Bible verse</h2>
        {input("Bible verse reference (for example, John 3:16)", ["welcomePage", "bibleVerseReference"])}
        {textarea("Bible verse text", ["welcomePage", "bibleVerseText"], 3)}
        <p className="admin-help wide-field">The text is optional. If only a reference is entered, the welcome screen displays the reference by itself. Clear both fields to hide it.</p>
        {input("Welcome button label", ["welcomePage", "buttonLabel"])}
        {input("Welcome footer message", ["welcomePage", "footerText"])}
        {input("Welcome button color", ["welcomePage", "buttonColor"])}
        {input("Welcome screen background image URL", ["welcomePage", "backgroundImageUrl"], "url")}
        {config.welcomePage.backgroundImageUrl && <div className="wide-field"><button type="button" className="admin-quiet-button danger-text" onClick={() => change(["welcomePage", "backgroundImageUrl"], "")}>Remove welcome background</button><small>Save to unlink it. App-owned Cloudinary images are deleted if no other records use them; external images remain at their host.</small></div>}
        <label className="wide-field">Upload welcome screen background<input id="welcome-background-upload" name="welcomeBackgroundFile" type="file" accept="image/*" onChange={(event) => uploadBrandingImage(event, ["welcomePage", "backgroundImageUrl"], "Background image")} disabled={uploadingBrandingImage} /><small>{uploadingBrandingImage ? "Uploading image…" : "Upload an image or paste a URL above. Save changes to publish it."}</small></label>
        <AdminImagePreview src={config.welcomePage.backgroundImageUrl} alt="Welcome screen background preview" emptyMessage="Enter a welcome background URL or upload an image to preview it." />
        {input("Welcome logo image URL (optional)", ["welcomePage", "logoImageUrl"], "url")}
        {config.welcomePage.logoImageUrl && <div className="wide-field"><button type="button" className="admin-quiet-button danger-text" onClick={() => change(["welcomePage", "logoImageUrl"], "")}>Remove welcome logo</button><small>Save to remove it. App-owned Cloudinary images are deleted if no other records use them; external images remain at their host.</small></div>}
        <label className="wide-field">Upload welcome logo<input id="welcome-logo-upload" name="welcomeLogoFile" type="file" accept="image/*" onChange={(event) => uploadBrandingImage(event, ["welcomePage", "logoImageUrl"], "Welcome logo")} disabled={uploadingBrandingImage} /><small>{uploadingBrandingImage ? "Uploading image…" : "Optional. Upload a logo or paste an image URL above, then save changes."}</small></label>
        <AdminImagePreview src={config.welcomePage.logoImageUrl} alt="Welcome logo preview" emptyMessage="No welcome logo set. The welcome screen will remain unchanged." fit="contain" />
        <label>Welcome animation<select id="config-welcomePage-animationStyle" name="welcomePage.animationStyle" value={config.welcomePage.animationStyle || "fade"} onChange={(event) => change(["welcomePage", "animationStyle"], event.target.value)}><option value="fade">Fade</option><option value="slide">Slide</option><option value="both">Fade + slide</option><option value="none">None</option></select></label>
        {toggle("Show welcome screen", ["welcomePage", "showWelcomePage"])}
        {toggle("Show entry animation", ["welcomePage", "showAnimation"])}
        {toggle("Show return-to-hymn button on welcome screen", ["welcomePage", "showResumeHymnLink"], "Optional shortcut to the most recently opened hymn.")}
        <div className="admin-form-grid">{input("Primary color", ["theme", "primaryColor"])}{input("Accent color", ["theme", "accentColor"])}{input("Background color", ["theme", "backgroundColor"])}{input("Text color", ["theme", "textColor"])}{input("Font family", ["theme", "fontFamily"])}{input("Card corner radius", ["theme", "borderRadius"], "number")}</div>
      </>}
    </div>}
  </AdminPage>;
}

function LanguageManager() {
  const { data: config, loading, error: fetchError } = usePublicData("/config", "config", null);
  const [translations, setTranslations] = useState({});
  const [filter, setFilter] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (config) setTranslations(config.publicText || {});
  }, [config]);

  const update = (key, value) => {
    setTranslations((current) => ({ ...current, [key]: value }));
    setNotice("");
  };
  const clearAll = () => {
    setTranslations({});
    setNotice("");
  };
  const save = async () => {
    if (!config) return;
    setError("");
    setNotice("");
    try {
      const result = await api("/admin/config", {
        method: "PUT",
        body: jsonBody({ config: { ...config, publicText: translations } }),
      });
      let offlineCopyError = "";
      try {
        await cacheWrite("/config", result.config);
      } catch (cacheError) {
        offlineCopyError = cacheError.message;
      }
      setTranslations(result.config.publicText || {});
      window.dispatchEvent(new CustomEvent("appconfigchange", { detail: result.config }));
      setNotice(offlineCopyError
        ? `Saved online, but could not update this device's offline copy: ${offlineCopyError}`
        : "Public language labels saved and applied.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const visibleFields = PUBLIC_TEXT_FIELDS.filter(([, , label, value]) => (
    `${label} ${value}`.toLocaleLowerCase().includes(filter.toLocaleLowerCase())
  ));
  const groups = [...new Set(visibleFields.map(([group]) => group))];
  if (loading) return <AdminPage title="Language & labels" description="Loading public interface labels…"><div className="admin-panel admin-empty">Loading configuration…</div></AdminPage>;
  return <AdminPage
    title="Language & labels"
    description="Optionally translate public app buttons, headings, instructions and messages. Leave a field blank to use its original English text."
    actions={<div className="admin-hymn-actions"><button className="admin-quiet-button" onClick={clearAll}>Clear all translations</button><button className="admin-primary-button compact" onClick={save}>Save translations</button></div>}
  >
    {(fetchError || error) && <div className="admin-error" role="alert">{fetchError || error}</div>}
    {notice && <div className="admin-success" role="status">{notice}</div>}
    <div className="admin-panel admin-config-form">
      <label className="wide-field">Filter labels<NuerTextControl id="public-text-filter" name="filterLabels" value={filter} onChange={setFilter} placeholder="Search label names or English text" /></label>
      <p className="admin-help">Hymn titles and lyrics, announcements, banners, and welcome-screen content remain managed in their existing sections.</p>
      {groups.map((group) => (
        <section className="admin-config-form" key={group}>
          <h2>{group.charAt(0).toUpperCase() + group.slice(1)}</h2>
          {visibleFields.filter(([fieldGroup]) => fieldGroup === group).map(([, key, label, defaultValue]) => (
            <label className="wide-field" key={key}>
              {label}
              <NuerTextControl
                multiline
                id={`public-text-${key.replace(/[^a-z0-9]+/gi, "-")}`}
                name={key}
                rows={defaultValue.length > 90 ? 3 : 1}
                value={translations[key] ?? ""}
                placeholder={defaultValue}
                onChange={(value) => update(key, value)}
              />
              <small>English default: {defaultValue}</small>
            </label>
          ))}
        </section>
      ))}
      {!visibleFields.length && <p className="admin-empty">No labels match this filter.</p>}
    </div>
  </AdminPage>;
}

function KeyboardManager() {
  const { data: initial } = usePublicData("/keyboard-config", "config", null);
  const [config, setConfig] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!initial) return;
    setConfig({
      ...initial,
      additionalLetters: {
        ...initial.additionalLetters,
        capital: [...new Set(["Ë\u0331", ...(initial.additionalLetters?.capital || [])])],
        small: [...new Set(["ë\u0331", ...(initial.additionalLetters?.small || [])])],
      },
      specialKeys: {
        ...initial.specialKeys,
        unicodeLetters: [...new Set(["Ë\u0331", "ë\u0331", ...(initial.specialKeys?.unicodeLetters || [])])],
      },
    });
  }, [initial]);
  if (!config) return <AdminPage title="Nuer keyboard" description="Loading configuration…"><div className="admin-panel admin-empty">Loading keyboard config…</div></AdminPage>;
  const rowsText = (rows) => rows.map((row) => row.join(" ")).join("\n");
  const parseRows = (value) => value.split(/\r?\n/).map((row) => row.trim().split(/\s+/).filter(Boolean)).filter((row) => row.length);
  const save = async () => {
    try { await api("/admin/keyboard-config", { method: "PUT", body: jsonBody({ config }) }); setMessage("Keyboard configuration saved."); setError(""); }
    catch (e) { setError(e.message); }
  };
  return <AdminPage title="Nuer keyboard" description="Configure Nuer letter rows, Unicode characters, keyboard theme and behavior." actions={<button className="admin-primary-button compact" onClick={save}>Save keyboard</button>}>
    {error && <div className="admin-error">{error}</div>}{message && <div className="admin-success">{message}</div>}
    <div className="admin-panel admin-config-form"><div className="admin-form-grid"><label>Keyboard name<input id="keyboard-name" name="keyboardName" value={config.keyboardName} onChange={(e) => setConfig({ ...config, keyboardName: e.target.value })} /></label><label>Language<input id="keyboard-language" name="language" value={config.language} onChange={(e) => setConfig({ ...config, language: e.target.value })} /></label></div>
      <label>Capital rows — space-separated keys, one row per line<textarea id="keyboard-capital-rows" name="rows" rows="6" value={rowsText(config.rows || [])} onChange={(e) => setConfig({ ...config, rows: parseRows(e.target.value) })} /></label>
      <label>Lowercase rows<textarea id="keyboard-lowercase-rows" name="smallRows" rows="6" value={rowsText(config.smallRows || [])} onChange={(e) => setConfig({ ...config, smallRows: parseRows(e.target.value) })} /></label>
      <label>Number row<input id="keyboard-number-row" name="numberRow" value={(config.numberRow || []).join(" ")} onChange={(e) => setConfig({ ...config, numberRow: e.target.value.split(/\s+/).filter(Boolean) })} /></label>
      <div className="admin-form-grid"><label>Additional capital letters<input id="keyboard-additional-capital" name="additionalLetters.capital" value={(config.additionalLetters?.capital || []).join(" ")} onChange={(e) => setConfig({ ...config, additionalLetters: { ...config.additionalLetters, capital: e.target.value.split(/\s+/).filter(Boolean) } })} /></label><label>Additional lowercase letters<input id="keyboard-additional-lowercase" name="additionalLetters.small" value={(config.additionalLetters?.small || []).join(" ")} onChange={(e) => setConfig({ ...config, additionalLetters: { ...config.additionalLetters, small: e.target.value.split(/\s+/).filter(Boolean) } })} /></label></div>
      <div className="admin-form-grid"><label>Multi-character letters<input id="keyboard-multichar-letters" name="specialKeys.multiCharacterLetters" value={(config.specialKeys?.multiCharacterLetters || []).join(" ")} onChange={(e) => setConfig({ ...config, specialKeys: { ...config.specialKeys, multiCharacterLetters: e.target.value.split(/\s+/).filter(Boolean) } })} /></label><label>Unicode letters<input id="keyboard-unicode-letters" name="specialKeys.unicodeLetters" value={(config.specialKeys?.unicodeLetters || []).join(" ")} onChange={(e) => setConfig({ ...config, specialKeys: { ...config.specialKeys, unicodeLetters: e.target.value.split(/\s+/).filter(Boolean) } })} /></label></div>
      <label>Punctuation keys<input id="keyboard-punctuation" name="specialKeys.punctuationKeys" value={(config.specialKeys?.punctuationKeys || []).join(" ")} onChange={(e) => setConfig({ ...config, specialKeys: { ...config.specialKeys, punctuationKeys: e.target.value.split(/\s+/).filter(Boolean) } })} /></label>
      <div className="admin-form-grid">{["backgroundColor", "keyColor", "keyTextColor", "accentColor"].map((key) => <label key={key}>{key}<input id={`keyboard-theme-${key}`} name={`theme.${key}`} value={config.theme?.[key] || ""} onChange={(e) => setConfig({ ...config, theme: { ...config.theme, [key]: e.target.value } })} /></label>)}</div>
      <div className="admin-config-form">{["supportsOffline", "predictiveText", "autoCapitalize", "longPressEnabled", "soundEnabled", "vibrationEnabled"].map((key) => <label className="admin-toggle-row" key={key}><span><strong>{key}</strong></span><input id={`keyboard-behavior-${key}`} name={`behavior.${key}`} type="checkbox" checked={Boolean(config.behavior?.[key])} onChange={(e) => setConfig({ ...config, behavior: { ...config.behavior, [key]: e.target.checked } })} /></label>)}</div>
      <h3>Preview</h3><div className="admin-keyboard-preview">{(config.rows || []).map((row, i) => <div key={i}>{row.map((key) => <span key={key}>{key}</span>)}</div>)}</div>
    </div>
  </AdminPage>;
}

function AnnouncementManager() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(() => api("/admin/announcements").then((data) => setItems(data.announcements)).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const save = async (event) => {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const item = { id: editing.id || crypto.randomUUID(), title: form.get("title").toString().trim(), body: form.get("body").toString().trim(), isActive: form.get("isActive") === "on", expiresAt: form.get("expiresAt") ? new Date(form.get("expiresAt").toString()).toISOString() : null };
    try { await api("/admin/announcements", { method: "PUT", body: jsonBody(item) }); setEditing(null); await load(); }
    catch (e) { setError(e.message); }
  };
  const remove = async (item) => { if (window.confirm(`Delete "${item.title}"?`)) try { await api(`/admin/announcements/${item.id}`, { method: "DELETE" }); await load(); } catch (e) { setError(e.message); } };
  return <AdminPage title="Announcements" description="Publish notices on the user-facing home screen." actions={<button className="admin-primary-button compact" onClick={() => setEditing({})}>＋ New announcement</button>}>
    {error && <div className="admin-error">{error}</div>}
    {editing && <div className="admin-panel admin-editor">
      <div className="admin-panel-heading"><h2>{editing.id ? "Edit announcement" : "New announcement"}</h2><button className="admin-quiet-button" onClick={() => setEditing(null)}>Cancel</button></div>
      <form className="admin-form-grid" onSubmit={save}>
        <label className="wide-field">Title<NuerTextControl id="announcement-title" name="title" value={editing.title || ""} onChange={(value) => setEditing((current) => ({ ...current, title: value }))} required /></label>
        <label className="wide-field">Message<NuerTextControl id="announcement-body" name="body" multiline rows="4" value={editing.body || ""} onChange={(value) => setEditing((current) => ({ ...current, body: value }))} required /></label>
        <label>Expires at<input type="datetime-local" name="expiresAt" defaultValue={editing.expiresAt ? new Date(editing.expiresAt).toISOString().slice(0, 16) : ""} /></label>
        <label className="admin-checkbox-label"><input type="checkbox" name="isActive" defaultChecked={editing.isActive !== false} /> Active</label>
        <div className="wide-field"><button className="admin-primary-button">Save announcement</button></div>
      </form>
    </div>}
    <div className="admin-panel admin-list">{items.map((item) => <div className="admin-list-row" key={item.id}><div><strong>{item.title}</strong><small>{item.body}</small><small>{item.isActive ? "Active" : "Inactive"} · {item.expiresAt ? `Expires ${new Date(item.expiresAt).toLocaleDateString()}` : "No expiry"}</small></div><div className="row-actions"><button onClick={() => setEditing(item)}>Edit</button><button className="danger-text" onClick={() => remove(item)}>Delete</button></div></div>)}{!items.length && <p className="admin-empty">No announcements yet.</p>}</div>
  </AdminPage>;
}

function BannerManager() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const { data: appConfig, setData: setAppConfig, loading: configLoading } = usePublicData("/config", "config", null);
  const [backgroundMode, setBackgroundMode] = useState("static");
  const [savingBackgroundMode, setSavingBackgroundMode] = useState(false);
  const load = useCallback(() => api("/admin/banners").then((data) => setItems(data.banners)).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (appConfig) setBackgroundMode(appConfig.homepage?.bannerBackgroundMode === "slideshow" ? "slideshow" : "static");
  }, [appConfig]);
  const saveBackgroundMode = async () => {
    if (!appConfig) return;
    setError("");
    setNotice("");
    setSavingBackgroundMode(true);
    try {
      const nextConfig = structuredClone(appConfig);
      nextConfig.homepage = { ...(nextConfig.homepage || {}), bannerBackgroundMode: backgroundMode };
      const result = await api("/admin/config", { method: "PUT", body: jsonBody({ config: nextConfig }) });
      setAppConfig(result.config);
      window.dispatchEvent(new CustomEvent("appconfigchange", { detail: result.config }));
      let offlineCopyError = "";
      try {
        await cacheWrite("/config", result.config);
      } catch (cacheError) {
        offlineCopyError = cacheError.message;
      }
      setNotice(offlineCopyError
        ? `Saved online, but could not update this device's offline copy: ${offlineCopyError}`
        : "Homepage background setting saved.");
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingBackgroundMode(false);
    }
  };
  const save = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const item = { id: editing.id || crypto.randomUUID(), imageUrl, title: form.get("title").toString(), description: form.get("description").toString(), linkType: form.get("linkType").toString(), linkTarget: form.get("linkTarget").toString(), displayOrder: Number(form.get("displayOrder")), isActive: form.get("isActive") === "on", expiresAt: form.get("expiresAt") ? new Date(form.get("expiresAt").toString()).toISOString() : null };
    try {
      const result = await api("/admin/banners", { method: "PUT", body: jsonBody(item) });
      setEditing(null);
      setNotice("Banner saved.");
      if (result.cleanupWarning) setError(result.cleanupWarning);
      await load();
    }
    catch (e) { setError(e.message); }
  };
  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const url = await signAndUpload(file, "banners");
      setImageUrl(url);
    } catch (e) { setError(e.message); }
  };
  const remove = async (item) => {
    if (!window.confirm(`Delete banner "${item.title}"?`)) return;
    setError("");
    setNotice("");
    try {
      const result = await api(`/admin/banners/${item.id}`, { method: "DELETE" });
      setNotice("Banner deleted.");
      if (result.cleanupWarning) setError(result.cleanupWarning);
      await load();
    } catch (e) { setError(e.message); }
  };
  return <AdminPage title="Banners" description="Manage homepage banners and background images." actions={<button className="admin-primary-button compact" onClick={() => { setImageUrl(""); setEditing({}); }}>＋ Add banner</button>}>
    {error && <div className="admin-error">{error}</div>}
    {notice && <div className="admin-success" role="status">{notice}</div>}
    <div className="admin-panel">
      <div className="admin-panel-heading"><h2>Homepage background</h2></div>
      <div className="admin-config-form">
        <div className="admin-form-grid">
          <label className="wide-field">Background image mode<select id="homepage-background-mode" name="homepage.bannerBackgroundMode" value={backgroundMode} onChange={(event) => setBackgroundMode(event.target.value)} disabled={configLoading || savingBackgroundMode || !appConfig}>
            <option value="static">Static image</option>
            <option value="slideshow">Slideshow</option>
          </select></label>
        </div>
        <p className="admin-help">Static uses the first active image by display order. Slideshow rotates active images every 6 seconds and needs at least two; the carousel below keeps its text and links but hides its image to avoid duplication.</p>
        <button className="admin-primary-button compact" onClick={saveBackgroundMode} disabled={configLoading || savingBackgroundMode || !appConfig}>{savingBackgroundMode ? "Saving…" : "Save background mode"}</button>
      </div>
    </div>
    {editing && <div className="admin-panel admin-editor"><div className="admin-panel-heading"><h2>{editing.id ? "Edit banner" : "Add banner"}</h2><button type="button" className="admin-quiet-button" onClick={() => setEditing(null)}>Cancel</button></div><form className="admin-form-grid" onSubmit={save}>
      <label className="wide-field">Image URL<input id="banner-image-url" name="imageUrl" type="url" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} /></label>
      {imageUrl && <div className="wide-field"><button type="button" className="admin-quiet-button danger-text" onClick={() => setImageUrl("")}>Remove banner image</button><small>Save to unlink it. App-owned Cloudinary images are deleted if no other records use them; external images remain at their host.</small></div>}
      <label className="wide-field">Upload image<input id="banner-image-file" name="imageFile" type="file" accept="image/*" onChange={upload} /></label>
      <AdminImagePreview src={imageUrl} alt="Banner preview" emptyMessage="Enter an image URL or upload an image to preview it." />
      <label>Title<NuerTextControl id="banner-title" name="title" value={editing.title || ""} onChange={(value) => setEditing((current) => ({ ...current, title: value }))} /></label>
      <label>Description<NuerTextControl id="banner-description" name="description" value={editing.description || ""} onChange={(value) => setEditing((current) => ({ ...current, description: value }))} /></label>
      <label>Link type<select name="linkType" defaultValue={editing.linkType || "none"}><option value="none">None</option><option value="hymn">Hymn</option><option value="category">Category</option><option value="external">External URL</option></select></label>
      <label>Link target<NuerTextControl id="banner-link-target" name="linkTarget" value={editing.linkTarget || ""} onChange={(value) => setEditing((current) => ({ ...current, linkTarget: value }))} /></label>
      <label>Display order<input name="displayOrder" type="number" defaultValue={editing.displayOrder || 0} /></label>
      <label>Expires<input type="datetime-local" name="expiresAt" defaultValue={editing.expiresAt ? new Date(editing.expiresAt).toISOString().slice(0, 16) : ""} /></label>
      <label className="admin-checkbox-label"><input type="checkbox" name="isActive" defaultChecked={editing.isActive !== false} /> Active</label>
      <div className="wide-field"><button className="admin-primary-button">Save banner</button></div>
    </form></div>}
    <div className="admin-panel admin-list">{items.map((item) => <div className="admin-list-row" key={item.id}><div className="admin-banner-summary">{item.imageUrl && <img className="admin-banner-thumbnail" src={item.imageUrl} alt="Banner preview" />}<div className="admin-banner-details"><strong>{item.title || "Untitled banner"}</strong><small>{item.description || item.imageUrl}</small><small>{item.isActive ? "Active" : "Inactive"} · order {item.displayOrder}</small></div></div><div className="row-actions"><button onClick={() => { setImageUrl(item.imageUrl || ""); setEditing(item); }}>Edit</button><button className="danger-text" onClick={() => remove(item)}>Delete</button></div></div>)}{!items.length && <p className="admin-empty">No banners configured.</p>}</div>
  </AdminPage>;
}

function AdminUsersManager({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ email: "", displayName: "", password: "" });
  const [resetUser, setResetUser] = useState(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const load = useCallback(() => api("/admin/users").then((data) => setUsers(data.users)).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const create = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api("/admin/users", { method: "POST", body: jsonBody({ email: form.get("email"), displayName: form.get("displayName"), password: form.get("password"), role: form.get("role") }) });
      setShowForm(false);
      setNewAdmin({ email: "", displayName: "", password: "" });
      await load();
    } catch (e) { setError(e.message); }
  };
  const patch = async (id, patchData) => {
    try {
      await api(`/admin/users/${id}`, { method: "PATCH", body: jsonBody(patchData) });
      await load();
    } catch (e) {
      setError(e.message);
      throw e;
    }
  };
  const resetPassword = async (event) => {
    event.preventDefault();
    if (!resetUser) return;
    if (temporaryPassword.length < 6) {
      setError("Temporary passwords must be at least 6 characters.");
      return;
    }
    if (!window.confirm(`Reset the password for ${resetUser.email}? They should change it after signing in.`)) return;
    try {
      await patch(resetUser._id, { temporaryPassword });
      setResetUser(null);
      setTemporaryPassword("");
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };
  const remove = async (user) => { if (window.confirm(`Delete admin ${user.email}?`)) try { await api(`/admin/users/${user._id}`, { method: "DELETE" }); await load(); } catch (e) { setError(e.message); } };
  return <AdminPage title="Admin users" description="Create admin accounts and manage role-based access." actions={<button className="admin-primary-button compact" onClick={() => { if (showForm) setNewAdmin({ email: "", displayName: "", password: "" }); setShowForm(!showForm); }}>＋ Add admin</button>}>
    {error && <div className="admin-error">{error}</div>}
    {showForm && <div className="admin-panel admin-editor">
      <h2>New administrator</h2>
      <form className="admin-form-grid" onSubmit={create}>
        <label>Email<NuerTextControl id="admin-new-email" name="email" type="email" autoComplete="email" value={newAdmin.email} onChange={(value) => setNewAdmin((current) => ({ ...current, email: value }))} required /></label>
        <label>Display name<NuerTextControl id="admin-new-display-name" name="displayName" autoComplete="name" value={newAdmin.displayName} onChange={(value) => setNewAdmin((current) => ({ ...current, displayName: value }))} required /></label>
        <label>Initial password<NuerTextControl id="admin-new-password" name="password" type="password" value={newAdmin.password} onChange={(value) => setNewAdmin((current) => ({ ...current, password: value }))} minLength="6" required autoComplete="new-password" /><small>At least 6 characters.</small></label>
        <label>Role<select name="role">{Object.entries(roles).map(([role, label]) => <option value={role} key={role}>{label}</option>)}</select></label>
        <div className="wide-field"><button className="admin-primary-button">Create account</button></div>
      </form>
    </div>}
    {resetUser && <div className="admin-panel admin-editor"><div className="admin-panel-heading"><h2>Reset password</h2><button type="button" className="admin-quiet-button" onClick={() => { setResetUser(null); setTemporaryPassword(""); }}>Cancel</button></div><form className="admin-form-grid" onSubmit={resetPassword}><label className="wide-field">Temporary password for {resetUser.email}<NuerTextControl id="admin-reset-password" name="temporaryPassword" type="password" value={temporaryPassword} onChange={setTemporaryPassword} minLength="6" required autoComplete="new-password" /><small>Share this temporary password securely. The administrator should change it in My profile.</small></label><div className="wide-field"><button className="admin-primary-button">Reset password</button></div></form></div>}
    <div className="admin-panel admin-table-wrap"><table className="admin-table"><thead><tr><th>Administrator</th><th>Role</th><th>Status</th><th>Last login</th><th></th></tr></thead><tbody>{users.map((user) => {
      const isCurrentUser = String(user._id) === String(currentUser.id);
      return <tr key={user._id}><td><strong>{user.displayName}</strong>{isCurrentUser ? <small>{user.email} · You</small> : <small>{user.email}</small>}</td><td><select id={`admin-role-${user._id}`} name={`role-${user._id}`} value={user.role} disabled={isCurrentUser} onChange={(e) => patch(user._id, { role: e.target.value })}>{Object.entries(roles).map(([role, label]) => <option value={role} key={role}>{label}</option>)}</select></td><td><button className={`status-pill ${user.isActive ? "active" : ""}`} disabled={isCurrentUser} onClick={() => patch(user._id, { isActive: !user.isActive })}>{user.isActive ? "Active" : "Disabled"}</button></td><td>{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}</td><td>{isCurrentUser ? <span className="admin-self-label">Current account</span> : <div className="row-actions"><button onClick={() => { setResetUser(user); setTemporaryPassword(""); }}>Reset password</button><button className="danger-text" onClick={() => remove(user)}>Delete</button></div>}</td></tr>;
    })}</tbody></table></div>
  </AdminPage>;
}

function AuditManager() {
  const [logs, setLogs] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api("/admin/audit-log").then((data) => {
   setLogs(data.logs);
   setSelectedIds([]);
   setError("");
  }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const deleteSelected = async () => {
   if (!selectedIds.length || !window.confirm(`Permanently delete ${selectedIds.length} selected audit log ${selectedIds.length === 1 ? "entry" : "entries"}? This cannot be undone. The deletion itself will be recorded.`)) return;
   setBusy(true);
   setError("");
   setMessage("");
   try {
     const result = await api("/admin/audit-log", { method: "DELETE", body: jsonBody({ ids: selectedIds }) });
     setMessage(`Deleted ${result.deletedCount} selected audit log ${result.deletedCount === 1 ? "entry" : "entries"}.`);
     await load();
   } catch (e) {
     setError(e.message);
   } finally {
     setBusy(false);
   }
  };
  const allSelected = logs.length > 0 && logs.every((log) => selectedIds.includes(String(log._id)));
  return <AdminPage title="Audit log" description="Review administrator activity and permanently delete selected entries." actions={<div className="admin-hymn-actions"><button type="button" className="admin-quiet-button" onClick={load} disabled={busy}>Refresh</button><button type="button" className="admin-quiet-button danger-text" onClick={deleteSelected} disabled={busy || !selectedIds.length}>Delete selected ({selectedIds.length})</button></div>}>
    {error && <div className="admin-error">{error}</div>}
    {message && <div className="admin-success" role="status">{message}</div>}
    <div className="admin-panel admin-table-wrap"><table className="admin-table"><thead><tr><th><input id="audit-select-all" name="selectAllAuditEntries" type="checkbox" aria-label="Select all audit entries in this list" checked={allSelected} onChange={(event) => setSelectedIds(event.target.checked ? logs.map((log) => String(log._id)) : [])} /></th><th>Action</th><th>Administrator</th><th>Resource</th><th>Time</th></tr></thead><tbody>{logs.map((log) => {
      const id = String(log._id);
      return <tr key={id}><td><input id={`audit-entry-${id}`} name={`auditEntry-${id}`} type="checkbox" aria-label={`Select audit entry: ${log.description}`} checked={selectedIds.includes(id)} onChange={(event) => setSelectedIds((current) => event.target.checked ? [...current, id] : current.filter((selectedId) => selectedId !== id))} /></td><td><strong>{log.description}</strong><small>{log.action}</small></td><td>{log.adminEmail}</td><td>{log.resourceType} / {log.resourceId}</td><td>{new Date(log.timestamp).toLocaleString()}</td></tr>;
    })}</tbody></table>{!logs.length && <p className="admin-empty">No audit entries yet.</p>}</div>
  </AdminPage>;
}

function ProfileManager({ user, onUpdated }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = { displayName: form.get("displayName"), email: form.get("email") };
    if (form.get("newPassword") || form.get("email") !== user.email) {
      payload.currentPassword = form.get("currentPassword");
      if (form.get("newPassword")) payload.newPassword = form.get("newPassword");
    }
    try {
      const result = await api("/admin/profile", { method: "PATCH", body: jsonBody(payload) });
      onUpdated((old) => ({ ...old, ...result.user })); setMessage("Profile updated."); setError("");
    } catch (e) { setError(e.message); setMessage(""); }
  };
  return <AdminPage title="My profile" description={`${user.email} · ${roles[user.role] || user.role}`}>
    {message && <div className="admin-success">{message}</div>}{error && <div className="admin-error">{error}</div>}
    <div className="admin-panel admin-profile-panel"><form className="admin-form-grid" onSubmit={submit}><label>Display name<input name="displayName" autoComplete="name" defaultValue={user.displayName} required /></label><label>Email<input name="email" type="email" autoComplete="email" defaultValue={user.email} required /></label><h2 className="wide-field">Verify changes</h2><label>Current password<PasswordInput name="currentPassword" autoComplete="current-password" /><small>Required when changing your email or password.</small></label><label>New password<PasswordInput name="newPassword" minLength="6" autoComplete="new-password" /><small>Leave blank to keep your current password.</small></label><div className="wide-field"><button className="admin-primary-button">Save profile</button></div></form></div>
  </AdminPage>;
}

function Forbidden() {
  return <AdminPage title="Access restricted" description="Your administrator role does not grant access to this section."><div className="admin-panel admin-empty"><Shield size={22} />This operation is not permitted for your account.</div></AdminPage>;
}
