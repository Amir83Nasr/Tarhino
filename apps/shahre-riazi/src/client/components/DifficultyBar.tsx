// ── DIFFICULTY BAR ─────────────────────────────────────────

import { gameAudio } from "../game/audio";
import { DIFFICULTY_OPTIONS } from "../game/difficulty";
import { useProgress } from "../state/progress";

type DifficultyBarProps = {
  showTypingToggle?: boolean;
  compact?: boolean;
};

export function DifficultyBar({ showTypingToggle = false, compact = false }: DifficultyBarProps) {
  const { difficulty, setDifficulty, typingMode, setTypingMode } = useProgress();
  const activeMeta = DIFFICULTY_OPTIONS.find((d) => d.key === difficulty);

  return (
    <div className={`diff-bar-wrap${compact ? " compact" : ""}`}>
      <div className="diff-bar" role="group" aria-label="انتخاب سطح سختی">
        {DIFFICULTY_OPTIONS.map((opt) => {
          const active = difficulty === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              className={`diff-chip${active ? " active" : ""}${opt.key === "hard" ? " is-hard" : ""}`}
              aria-pressed={active}
              onClick={() => {
                setDifficulty(opt.key);
                gameAudio.playSfx(opt.key === "hard" ? "match" : "click");
              }}
            >
              <span className="diff-ico">{opt.icon}</span>
              <span>{opt.label}</span>
              {!compact && <small className="diff-star">{opt.starsLabel}</small>}
            </button>
          );
        })}
        {showTypingToggle && (
          <button
            type="button"
            className={`diff-chip typing-toggle${typingMode ? " active" : ""}`}
            aria-pressed={typingMode}
            onClick={() => {
              setTypingMode(!typingMode);
              gameAudio.playSfx(!typingMode ? "match" : "deselect");
            }}
          >
            <span className="diff-ico">⌨️</span>
            <span>تایپ جواب</span>
            {!compact && <small className="diff-star">۳ ⭐</small>}
          </button>
        )}
      </div>
      {!compact && activeMeta && (
        <div className="diff-desc">
          {activeMeta.icon} {activeMeta.desc}
          {showTypingToggle && typingMode ? " • حالت قهرمانی تایپ عدد فعال است (+۳ ستاره!)" : ""}
        </div>
      )}
    </div>
  );
}
