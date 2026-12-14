export const DEFAULT_COPYRIGHT_TEXT = "All rights reserved.";

export function formatCopyrightText(text, year = new Date().getFullYear()) {
  const wording = typeof text === "string" ? text.trim() : "";
  return wording ? `© ${year} ${wording}` : "";
}
