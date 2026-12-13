import { usePublicText } from "../lib/publicText";

export function Status({ loading, error, onRetry }) {
  const t = usePublicText();
  if (loading) return <div className="status-card">{t("status.loading")}</div>;
  if (error) return <div className="status-card error" role="alert">{error}{onRetry && <button className="text-button" onClick={onRetry}>{t("status.retry")}</button>}</div>;
  return null;
}
