// ── TOP BAR ────────────────────────────────────────────────

import {
  getHeroMeta,
  type Grade,
  GRADES,
  type Subject,
  SUBJECT_LABELS,
  SUBJECTS_BY_GRADE,
  type WorldConfig,
} from "../game/worlds";
import { useProgress } from "../state/progress";

function stripEmoji(text: string): string {
  return text.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").trim();
}

type TopBarProps = {
  world?: WorldConfig;
  grade: Grade;
  subject: Subject;
  onSelectGrade: (grade: Grade) => void;
  onSelectSubject: (subject: Subject) => void;
};

export function TopBar({ world, grade, subject, onSelectGrade, onSelectSubject }: TopBarProps) {
  const { musicOn, toggleMusic } = useProgress();
  const meta = getHeroMeta(grade, subject);
  const availableSubjects = SUBJECTS_BY_GRADE[grade];

  return (
    <div className="topbar">
      {world ? (
        <div className="brand">
          <div>
            <span id="worldTitle">{stripEmoji(world.title)}</span>
            <small id="worldSubtitle">{stripEmoji(world.subtitle)}</small>
          </div>
        </div>
      ) : (
        <div className="brand">
          <div>
            {stripEmoji(meta.title)}
            <small>{stripEmoji(meta.subtitle)}</small>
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
        {availableSubjects.length > 1 && (
          <div className="grade-switcher" role="group" aria-label="انتخاب درس">
            {availableSubjects.map((s) => (
              <button
                key={s}
                type="button"
                className={`grade-btn${subject === s ? " active" : ""}`}
                aria-pressed={subject === s}
                onClick={() => onSelectSubject(s)}
              >
                {SUBJECT_LABELS[s].shortLabel}
              </button>
            ))}
          </div>
        )}
        <button type="button" className="pill" id="musicBtn" onClick={toggleMusic}>
          {musicOn ? "🎵 آهنگ روشن" : "🎵 آهنگ خاموش"}
        </button>
      </div>
    </div>
  );
}
