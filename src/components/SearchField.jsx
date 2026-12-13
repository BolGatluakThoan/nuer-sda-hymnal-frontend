import { useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { NuerKeyboard } from "./NuerKeyboard";
import { usePreferences } from "../hooks/usePreferences";
import { lastGraphemeLength } from "../lib/unicode";
import { usePublicText } from "../lib/publicText";

export function SearchField({ value, onChange, onSubmit, placeholder, children }) {
  const [keyboard, setKeyboard] = useState(false);
  const inputRef = useRef(null);
  const preferences = usePreferences();
  const t = usePublicText();
  const searchPlaceholder = placeholder || t("search.placeholder");
  const insert = (text) => {
    const input = inputRef.current;
    if (!input) return onChange(value + text);
    const start = input.selectionStart ?? value.length;
    const end = input.selectionEnd ?? start;
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start + text.length, start + text.length); });
  };
  const backspace = () => {
    const input = inputRef.current;
    if (!input) return onChange(value.slice(0, value.length - lastGraphemeLength(value)));
    const start = input.selectionStart ?? value.length;
    const end = input.selectionEnd ?? start;
    if (start !== end) {
      onChange(value.slice(0, start) + value.slice(end));
      requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start, start); });
      return;
    }
    const removeLength = lastGraphemeLength(value.slice(0, start));
    const nextPosition = start - removeLength;
    onChange(value.slice(0, nextPosition) + value.slice(start));
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(nextPosition, nextPosition); });
  };
  const toggleKeyboard = () => {
    if (keyboard) inputRef.current?.blur();
    setKeyboard((shown) => !shown);
  };
  const closeKeyboard = () => {
    inputRef.current?.blur();
    setKeyboard(false);
  };
  return (
    <div className={`search-field-wrap${keyboard ? " keyboard-open" : ""}`}>
      <div className="search-field-control">
        <form className="search-field" onSubmit={(event) => { event.preventDefault(); onSubmit?.(); }}>
          <Search size={19} aria-hidden="true" />
          <input id="hymn-search" name="q" ref={inputRef} value={value} onChange={(event) => onChange(event.target.value)} placeholder={searchPlaceholder} aria-label={t("search.inputAria")} inputMode={keyboard && preferences.settings.useNuerKeyboard ? "none" : undefined} />
          {value && <button type="button" className="search-clear" onClick={() => { onChange(""); inputRef.current?.focus(); }} aria-label={t("search.clear")} title={t("search.clear")}><X size={16} /></button>}
          {preferences.settings.useNuerKeyboard && <button type="button" className="keyboard-toggle" onClick={toggleKeyboard} aria-label={t("search.keyboard")}>Ɛ̈</button>}
        </form>
        {keyboard && preferences.settings.useNuerKeyboard && <NuerKeyboard onInsert={insert} onBackspace={backspace} onSpace={() => insert(" ")} onClose={closeKeyboard} />}
        {children}
      </div>
    </div>
  );
}
