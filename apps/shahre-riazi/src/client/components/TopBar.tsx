// ── TOP BAR ────────────────────────────────────────────────

import { type Grade, GRADES, type WorldConfig } from "../game/worlds";
import { useProgress } from "../state/progress";

type TopBarProps = {
  world?: WorldConfig;
  grade: Grade;
  onSelectGrade: (grade: Grade) => void;
};

export function TopBar({ world, grade, onSelectGrade }: TopBarProps) {
  const { musicOn, toggleMusic } = useProgress();
  const gradeMeta = GRADES[grade];

  return (
    <div className="topbar">
      {world ? (
        <div className="brand">
          <div>
            <span id="worldTitle">{world.title}</span>
            <small id="worldSubtitle">{world.subtitle}</small>
          </div>
        </div>
      ) : (
        <div className="brand">
          <div>
            {gradeMeta.title}
            <small>{gradeMeta.subtitle}</small>
          </div>
        </div>
      )}

      <div className="top-actions">
        <div className="grade-switcher" role="group" aria-label="انتخاب پایه تحصیلی">
          {(["1", "3"] as const).map((g) => (
            <button
              key={g}
              type="button"
              className={`grade-btn${grade === g ? " active" : ""}`}
              aria-pressed={grade === g}
              onClick={() => onSelectGrade(g)}
            >
              پایه {GRADES[g].shortLabel}
            </button>
          ))}
        </div>
        <button type="button" className="pill" id="musicBtn" onClick={toggleMusic}>
          {musicOn ? "🎵 آهنگ روشن" : "🎵 آهنگ خاموش"}
        </button>
      </div>
    </div>
  );
}
