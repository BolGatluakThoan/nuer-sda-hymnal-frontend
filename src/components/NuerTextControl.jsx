import { useRef, useState } from "react";
import { NuerKeyboard } from "./NuerKeyboard";
import { lastGraphemeLength } from "../lib/unicode";
import { usePublicText } from "../lib/publicText";

export function NuerTextControl({ value, onChange, multiline = false, keyboardDocked = false, ...props }) {
  const [keyboard, setKeyboard] = useState(false);
  const t = usePublicText();
  const ref = useRef(null);
  const insert = (text) => {
    const element = ref.current;
    const start = element?.selectionStart ?? value.length;
    const end = element?.selectionEnd ?? start;
    onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => {
      element?.focus();
      element?.setSelectionRange(start + text.length, start + text.length);
    });
  };
  const backspace = () => {
    const element = ref.current;
    const start = element?.selectionStart ?? value.length;
    const end = element?.selectionEnd ?? start;
    if (start !== end) return onChange(value.slice(0, start) + value.slice(end));
    const removeLength = lastGraphemeLength(value.slice(0, start));
    onChange(value.slice(0, start - removeLength) + value.slice(start));
    requestAnimationFrame(() => {
      const position = start - removeLength;
      element?.focus();
      element?.setSelectionRange(position, position);
    });
  };
  const toggleKeyboard = () => {
    ref.current?.blur();
    setKeyboard((shown) => !shown);
  };
  const closeKeyboard = () => {
    ref.current?.blur();
    setKeyboard(false);
  };
  const Field = multiline ? "textarea" : "input";
  return (
    <div className={`nuer-text-control${keyboardDocked ? " keyboard-docked" : ""}${keyboard ? " keyboard-open" : ""}`}>
      <Field ref={ref} value={value} onChange={(event) => onChange(event.target.value)} {...props} inputMode={keyboard ? "none" : props.inputMode} />
      <button className="nuer-control-toggle" type="button" aria-label={t("search.keyboard")} aria-expanded={keyboard} onClick={toggleKeyboard}>Ɛ̈</button>
      {keyboard && <NuerKeyboard onInsert={insert} onBackspace={backspace} onSpace={() => insert(" ")} onClose={closeKeyboard} />}
    </div>
  );
}
