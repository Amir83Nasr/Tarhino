// ── NUMERIC KEYPAD ─────────────────────────────────────────
// Touch-friendly Persian keypad for typing numeric answers (+3 stars!).

import { useEffect, useState } from "react";

import { gameAudio } from "../game/audio";
import { fa } from "../game/format";

type NumericKeypadProps = {
  answered: boolean;
  onSubmit: (value: number) => void;
  onEmpty: () => void;
};

const DIGIT_KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function NumericKeypad({ answered, onSubmit, onEmpty }: NumericKeypadProps) {
  const [raw, setRaw] = useState("");

  function appendDigit(digit: number) {
    if (answered || raw.length >= 6) return;
    setRaw((prev) => (prev === "0" ? String(digit) : prev + String(digit)));
    gameAudio.playSfx("type", digit || 1);
  }

  function backspace() {
    if (answered || raw.length === 0) return;
    setRaw((prev) => prev.slice(0, -1));
    gameAudio.playSfx("deselect");
  }

  function submit() {
    if (answered) return;
    if (raw.length === 0) {
      gameAudio.playSfx("wrong");
      onEmpty();
      return;
    }
    onSubmit(Number(raw));
  }

  useEffect(() => {
    if (answered) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key >= "0" && e.key <= "9") {
        appendDigit(Number(e.key));
      } else if (e.key === "Backspace") {
        backspace();
      } else if (e.key === "Enter") {
        submit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="keypad-wrap">
      <div className={`keypad-display${raw ? " has-val" : ""}`} dir="ltr">
        {raw ? fa(raw) : "؟"}
      </div>
      <div className="keypad-grid" dir="ltr">
        {DIGIT_KEYS.map((d) => (
          <button
            key={d}
            type="button"
            className="keypad-btn"
            disabled={answered}
            onClick={() => appendDigit(d)}
          >
            {fa(d)}
          </button>
        ))}
        <button
          type="button"
          className="keypad-btn action"
          disabled={answered}
          onClick={backspace}
          aria-label="پاک کردن رقم آخر"
        >
          ⌫
        </button>
        <button
          type="button"
          className="keypad-btn"
          disabled={answered}
          onClick={() => appendDigit(0)}
        >
          {fa(0)}
        </button>
        <button
          type="button"
          className="keypad-btn submit"
          disabled={answered}
          onClick={submit}
          aria-label="بررسی جواب"
        >
          ✓
        </button>
      </div>
    </div>
  );
}
