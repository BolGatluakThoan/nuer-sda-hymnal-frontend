import { useState } from "react";
import { usePublicData } from "../hooks/usePublicData";
import { usePublicText } from "../lib/publicText";

const fallback = {
  numberRow: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  rows: [["A", "B", "C", "D", "E"], ["K", "L", "TH", "NY", "NH"], ["M", "N", "T", "R", "Ɣ"], ["U", "W", "P", "O", "J"], ["Y", "G", "I", "Ö", "Ä"], ["Ɛ", "Ɔ", "ŋ", "DH"]],
  smallRows: [["a", "b", "c", "d", "e"], ["k", "l", "th", "ny", "nh"], ["m", "n", "t", "r", "ɣ"], ["u", "w", "p", "o", "j"], ["y", "g", "i", "ö", "ä"], ["ɛ", "ɔ", "ŋ", "dh"]],
  additionalLetters: { capital: ["Ä", "Ë", "Ë\u0331", "A\u0332", "E\u0332", "I\u0332", "O\u0332", "Ö", "Ɛ̈", "Ɔ̱", "Ɛ̲̈"], small: ["ä", "ë", "ë\u0331", "a\u0332", "e\u0332", "i\u0332", "o\u0332", "ö", "ɛ̈", "ɔ̱", "ɛ̲̈"] },
  specialKeys: { punctuationKeys: [".", ",", "?", "!", "'", "\"", ":", ";", "-", "(", ")", "@", "#", "&", "/"] },
  theme: { backgroundColor: "#121826", keyColor: "#1a237e", keyTextColor: "#ffffff", accentColor: "#ffd700", borderRadius: 8 },
  behavior: { autoCapitalize: true, vibrationEnabled: false },
};

function chunk(items, size) {
  const rows = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

function addAvailableLetters(rows, letters) {
  const existing = new Set(rows.flat());
  const additional = letters.filter((letter) => !existing.has(letter));
  return additional.length ? [...rows, additional] : rows;
}

export function NuerKeyboard({ onInsert, onBackspace, onSpace, onClose }) {
  const [mode, setMode] = useState("capital");
  const [capsLock, setCapsLock] = useState(false);
  const t = usePublicText();
  const { data } = usePublicData("/keyboard-config", "config", fallback);
  const config = data || fallback;
  const theme = { ...fallback.theme, ...(config.theme || {}) };
  const behavior = { ...fallback.behavior, ...(config.behavior || {}) };
  const capitalRows = config.rows || fallback.rows;
  const smallRows = config.smallRows || fallback.smallRows;
  const additional = {
    capital: [...new Set([...(fallback.additionalLetters.capital || []), ...(config.additionalLetters?.capital || [])])],
    small: [...new Set([...(fallback.additionalLetters.small || []), ...(config.additionalLetters?.small || [])])],
  };
  const punctuation = config.specialKeys?.punctuationKeys || fallback.specialKeys.punctuationKeys;
  let rows;
  if (mode === "capital") rows = addAvailableLetters(capitalRows, additional.capital);
  else if (mode === "small") rows = addAvailableLetters(smallRows, additional.small);
  else if (mode === "numbers") rows = [config.numberRow || fallback.numberRow];
  else if (mode === "punctuation") rows = chunk(punctuation, 8);
  else rows = [additional.capital || [], additional.small || []].filter((row) => row.length);

  const press = (key) => {
    onInsert(key);
    if (behavior.vibrationEnabled && "vibrate" in navigator) navigator.vibrate(8);
    if (mode === "capital" && behavior.autoCapitalize && !capsLock) setMode("small");
  };
  const selectMode = (next) => {
    setMode(next);
    setCapsLock(false);
  };
  return (
    <div className="nuer-keyboard" aria-label={t("keyboard.aria")} style={{ background: theme.backgroundColor, borderRadius: `${theme.borderRadius}px` }}>
      <div className="keyboard-tools">
        <button type="button" aria-pressed={mode === "capital" || mode === "small"} onClick={() => selectMode(mode === "capital" || mode === "small" ? (capsLock ? "capital" : "small") : "capital")}>{t("keyboard.letters")}</button>
        <button type="button" aria-pressed={mode === "numbers"} onClick={() => selectMode("numbers")}>{t("keyboard.numbers")}</button>
        <button type="button" aria-pressed={mode === "punctuation"} onClick={() => selectMode("punctuation")}>{t("keyboard.punctuation")}</button>
        <button type="button" aria-pressed={mode === "additional"} onClick={() => selectMode("additional")}>{t("keyboard.extraLetters")}</button>
        <button type="button" onClick={onClose}>{t("keyboard.done")}</button>
      </div>
      {rows.map((row, index) => (
        <div className="keyboard-row" key={index}>
          {row.map((key, keyIndex) => <button type="button" key={`${key}-${keyIndex}`} style={{ background: theme.keyColor, color: theme.keyTextColor, borderRadius: `${Math.min(theme.borderRadius, 10)}px` }} onClick={() => press(key)}>{key}</button>)}
        </div>
      ))}
      <div className="keyboard-row keyboard-actions">
        <button type="button" style={{ background: theme.keyColor, color: theme.keyTextColor }} aria-label={t("keyboard.backspace")} onClick={onBackspace}>⌫</button>
        <button type="button" className="space-key" style={{ background: theme.keyColor, color: theme.keyTextColor }} onClick={onSpace}>{t("keyboard.space")}</button>
        <button type="button" style={{ background: theme.keyColor, color: theme.keyTextColor }} onClick={() => press(".")}>.</button>
        <button type="button" style={{ background: theme.accentColor, color: "#121826" }} aria-label={t("keyboard.shift")} aria-pressed={capsLock} onClick={() => { setCapsLock((value) => !value); setMode(capsLock ? "small" : "capital"); }}>⇧</button>
      </div>
    </div>
  );
}
