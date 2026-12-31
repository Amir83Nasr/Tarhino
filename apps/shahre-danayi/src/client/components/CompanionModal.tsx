// ── COMPANION PICKER ───────────────────────────────────────

import { useEffect, useRef } from "react";

import { gameAudio } from "../game/audio";
import { COMPANIONS } from "../game/companions";
import { fa } from "../game/format";
import { useProgress } from "../state/progress";

type CompanionModalProps = {
  open: boolean;
  onClose: () => void;
};

export function CompanionModal({ open, onClose }: CompanionModalProps) {
  const { stars, companion, selectCompanion } = useProgress();
  const optionsRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<Element | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      returnFocusRef.current = document.activeElement;
      document.body.classList.add("modal-open");
      const options = optionsRef.current;
      const firstOption =
        options?.querySelector<HTMLButtonElement>(".companion-option.selected:not(:disabled)") ??
        options?.querySelector<HTMLButtonElement>(".companion-option:not(:disabled)");
      firstOption?.focus({ preventScroll: true });
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      document.body.classList.remove("modal-open");
      const target = returnFocusRef.current;
      if (target instanceof HTMLElement) target.focus({ preventScroll: true });
      returnFocusRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      gameAudio.playSfx("click");
      onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => () => document.body.classList.remove("modal-open"), []);

  const nextFriend = COMPANIONS.find((c) => stars < c.req);
  const footText = nextFriend
    ? `دوست بعدی: ${nextFriend.icon} ${nextFriend.name} با ${fa(nextFriend.req)} ستاره آزاد می‌شود.`
    : "همه دوستان آزاد شده‌اند! هر کدام را بخواهی انتخاب کن. 🎉";

  function dismiss(silent = false) {
    if (!silent && open) gameAudio.playSfx("click");
    onClose();
  }

  return (
    <div
      className="companion-modal"
      id="companionModal"
      hidden={!open}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <div
        className="companion-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="companionTitle"
        aria-describedby="companionDesc"
      >
        <div className="companion-head">
          <div>
            <h2 id="companionTitle">🐾 دوستت را انتخاب کن</h2>
            <p id="companionDesc">هر دوست، تم رنگی کل شهر دانایی را عوض می‌کند!</p>
          </div>
          <button
            type="button"
            className="companion-close"
            onClick={() => dismiss()}
            aria-label="بستن"
          >
            ✕
          </button>
        </div>

        <div className="companion-options" id="companionOptions" ref={optionsRef}>
          {COMPANIONS.map((c) => {
            const unlocked = stars >= c.req;
            const selected = c.id === companion.id;
            const status = selected
              ? `همراه فعال تو — تم ${c.themeName}`
              : unlocked
                ? `تم ${c.themeName} — آزاد شد!`
                : `${fa(c.req - stars)} ستاره دیگر تا آزاد شدن`;
            const check = selected ? "✓ فعال" : unlocked ? "انتخاب" : "🔒";
            return (
              <button
                key={c.id}
                type="button"
                className={`companion-option${unlocked ? "" : " locked"}${selected ? " selected" : ""}`}
                disabled={!unlocked}
                aria-disabled={unlocked ? undefined : true}
                aria-pressed={unlocked ? selected : undefined}
                onClick={() => {
                  selectCompanion(c.id);
                  dismiss(true);
                }}
              >
                <span className="comp-ico">{c.icon}</span>
                <span className="companion-meta">
                  <b>{c.name}</b>
                  <small>{status}</small>
                </span>
                <span className="comp-swatches" aria-hidden="true">
                  {c.swatches.map((color) => (
                    <i key={color} style={{ background: color }} />
                  ))}
                </span>
                <span className="comp-check">{check}</span>
              </button>
            );
          })}
        </div>

        <small className="companion-foot" id="companionFoot">
          {footText}
        </small>
      </div>
    </div>
  );
}
