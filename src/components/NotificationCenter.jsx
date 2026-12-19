import { useEffect, useMemo, useState } from "react";
import { Bell, Check, Music2, Megaphone } from "lucide-react";
import { Link } from "react-router-dom";
import { usePreferences } from "../hooks/usePreferences";
import { usePublicData } from "../hooks/usePublicData";
import { updatePreferences } from "../lib/preferences";
import { getAnnouncementNotificationId, getHymnNotificationId, initializeNotificationBaseline } from "../lib/notifications";
import { usePublicText } from "../lib/publicText";

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const t = usePublicText();
  const preferences = usePreferences();
  const { data: hymns, loading: hymnsLoading, reload: reloadHymns } = usePublicData("/hymns", "hymns", []);
  const { data: announcements, loading: announcementsLoading, reload: reloadAnnouncements } = usePublicData("/announcements", "announcements", []);
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      void reloadHymns();
      void reloadAnnouncements();
    };
    const interval = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [reloadHymns, reloadAnnouncements]);
  const notifications = useMemo(() => {
    const since = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const recentHymns = hymns.filter((hymn) => {
      const date = new Date(hymn.updatedAt || hymn.metadata?.updatedAt || hymn.createdAt || 0).getTime();
      return date >= since;
    }).map((hymn) => ({ id: getHymnNotificationId(hymn), title: t("notifications.hymnUpdated"), body: `${hymn.songNumber}. ${hymn.title}`, time: hymn.updatedAt || hymn.createdAt, type: "hymn", number: hymn.songNumber }));
    const latestAnnouncements = announcements.map((item) => ({ id: getAnnouncementNotificationId(item), title: item.title, body: item.body, time: item.updatedAt || item.createdAt, type: "announcement" }));
    return [...recentHymns, ...latestAnnouncements].sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0)).slice(0, 40);
  }, [hymns, announcements, t]);
  useEffect(() => {
    if (preferences.notificationBaselineInitialized || hymnsLoading || announcementsLoading) return;
    updatePreferences((current) => initializeNotificationBaseline(current, notifications));
  }, [preferences.notificationBaselineInitialized, hymnsLoading, announcementsLoading, notifications]);
  const unreadNotifications = notifications.filter((item) => !preferences.readNotificationIds.includes(item.id));
  const unread = unreadNotifications.length;
  const notificationSummary = unread
    ? t("notifications.summary", { unread, total: notifications.length })
    : notifications.length
      ? t("notifications.noNew")
      : t("notifications.none");
  const markAll = () => updatePreferences((current) => ({ ...current, readNotificationIds: [...new Set([...current.readNotificationIds, ...notifications.map((item) => item.id)])] }));
  const markRead = (id) => updatePreferences((current) => ({ ...current, readNotificationIds: [...new Set([...current.readNotificationIds, id])] }));
  return (
    <div className="notification-center">
      <button className="notification-trigger" aria-label={t("notifications.trigger", { count: unread })} onClick={() => setOpen((value) => !value)}><Bell size={18} />{unread > 0 && <span>{unread > 9 ? "9+" : unread}</span>}</button>
      {open && <div className="notification-popover">
        <div className="notification-heading"><div><strong>{t("notifications.heading")}</strong><small>{notificationSummary}</small></div>{unread > 0 && <button onClick={markAll}><Check size={14} />{t("notifications.markAll")}</button>}</div>
        <div className="notification-list">{unreadNotifications.length ? unreadNotifications.map((item) => {
          const content = <><span className="notification-icon">{item.type === "hymn" ? <Music2 size={16} /> : <Megaphone size={16} />}</span><span className="notification-copy"><strong>{item.title}</strong><small>{item.body}</small><time>{item.time ? new Date(item.time).toLocaleDateString() : ""}</time></span><i /></>;
          return item.type === "hymn" ? <Link to={`/hymn/${item.number}`} className="notification-item" key={item.id} onClick={() => { markRead(item.id); setOpen(false); }}>{content}</Link> : <button className="notification-item" key={item.id} onClick={() => markRead(item.id)}>{content}</button>;
        }) : <p className="notification-empty">{notifications.length ? t("notifications.caughtUp") : t("notifications.empty")}</p>}</div>
      </div>}
    </div>
  );
}
