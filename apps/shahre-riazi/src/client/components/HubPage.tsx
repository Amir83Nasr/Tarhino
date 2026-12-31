// ── HUB PAGE ───────────────────────────────────────────────

import { COMPANIONS, MAX_COMPANION_STARS } from "../game/companions";
import { fa } from "../game/format";
import { type Grade, GRADES, isMixedWorldKey, WORLD_KEYS_BY_GRADE, WORLDS } from "../game/worlds";
import { useProgress } from "../state/progress";
import { Link } from "../state/router";
import { DifficultyBar } from "./DifficultyBar";

type HubPageProps = {
  grade: Grade;
  onSelectGrade: (grade: Grade) => void;
  onOpenPicker: () => void;
};

export function HubPage({ grade, onSelectGrade, onOpenPicker }: HubPageProps) {
  const { stars, companion, selectCompanion } = useProgress();
  const gradeMeta = GRADES[grade];
  const worldKeys = WORLD_KEYS_BY_GRADE[grade];

  const nextFriend = COMPANIONS.find((c) => stars < c.req);
  let progressText: string;
  if (nextFriend) {
    const remaining = nextFriend.req - stars;
    progressText = stars
      ? `تا اینجا ${fa(stars)} ستاره داری! فقط ${fa(remaining)} ستاره تا باز شدن ${nextFriend.name}`
      : `اولین بازیت را شروع کن؛ با ${fa(nextFriend.req)} ستاره ${nextFriend.name} آزاد می‌شود!`;
  } else {
    progressText = `فوق‌العاده! با ${fa(stars)} ستاره همه دوستان میلو را آزاد کردی! 🏆`;
  }

  const progressPct = Math.min(100, (stars / MAX_COMPANION_STARS) * 100);

  return (
    <section className="screen active" id="hubHome">
      <div className="hero">
        <div className="hero-copy">
          <span className="kicker" id="heroKicker">
            🌈 {gradeMeta.kickerSuffix} • با {companion.name} و دوستانش
          </span>
          <h1>
            {gradeMeta.heroTitleLine1}
            <br />
            {gradeMeta.heroTitleLine2}
          </h1>
          <p>{gradeMeta.heroDesc}</p>
          <div className="hero-actions">
            <Link
              className="primary btn-link"
              href={`world.html?world=${gradeMeta.mixedWorldKey}&grade=${grade}`}
            >
              {gradeMeta.heroCta}
            </Link>
            <button
              type="button"
              className="secondary-hero"
              onClick={onOpenPicker}
              aria-haspopup="dialog"
            >
              <span id="heroCompanionIcon">{companion.icon}</span>
              <span id="heroCompanionName">{companion.name}</span>
              <span className="swap-hint">تغییر دوست 🔁</span>
            </button>
          </div>
          <div className="hero-grade-bar">
            {(["1", "3"] as const).map((g) => (
              <button
                key={g}
                type="button"
                className={`hero-grade-chip${grade === g ? " active" : ""}`}
                aria-pressed={grade === g}
                onClick={() => onSelectGrade(g)}
              >
                {g === "1" ? "🎈 ریاضی کلاس اول" : "🚀 ریاضی کلاس سوم"}
              </button>
            ))}
          </div>
          <DifficultyBar compact />
        </div>
        <div className="hero-art">
          <div className="orbit" />
          <span className="float f1" id="hubFloat1">
            {companion.floats[0] ?? ""}
          </span>
          <span className="float f2" id="hubFloat2">
            {companion.floats[1] ?? ""}
          </span>
          <span className="float f3" id="hubFloat3">
            {companion.floats[2] ?? ""}
          </span>
          <button
            type="button"
            className="mascot"
            id="hubMascot"
            onClick={onOpenPicker}
            aria-haspopup="dialog"
            title={`روی ${companion.name} بزن تا دوستت را عوض کنی!`}
            aria-label={`انتخاب دوست؛ همراه فعلی ${companion.name}`}
          >
            {companion.icon}
          </button>
        </div>
      </div>

      <div className="section-head">
        <h2>{gradeMeta.sectionTitle}</h2>
        <span>سرزمین دلخواهت را انتخاب کن!</span>
      </div>

      <div className="worlds-grid">
        {worldKeys.map((worldKey) => {
          const world = WORLDS[worldKey];
          return (
            <Link
              key={worldKey}
              className={`mode ${world.color} world-card${isMixedWorldKey(worldKey) ? " world-mixed" : ""}`}
              href={`world.html?world=${worldKey}&grade=${grade}`}
            >
              <div className="emoji">{world.icon}</div>
              <h3>{world.title}</h3>
              <p>{world.cardDesc}</p>
              <span className="world-tag">{world.tag}</span>
            </Link>
          );
        })}
      </div>

      <div className="bottom-grid">
        <div className="panel progress-panel">
          <h3>🌟 مسیر پیشرفت کل تو</h3>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}>
            <span>{gradeMeta.progressTitle}</span>
            <span>
              <b id="hubStars">{fa(stars)}</b> از {fa(MAX_COMPANION_STARS)} ستاره
            </span>
          </div>
          <div className="progress-line">
            <span id="hubProgress" style={{ width: `${progressPct}%` }} />
          </div>
          <small id="hubProgressText" style={{ color: "var(--theme-muted)", fontWeight: 700 }}>
            {progressText}
          </small>
        </div>
        <div className="panel companions-panel">
          <h3>🐾 کلکسیون دوستان میلو ({fa(COMPANIONS.length)} دوست و شخصیت)</h3>
          <div className="companions-row" id="companionsRow">
            {COMPANIONS.map((c) => {
              const unlocked = stars >= c.req;
              const selected = unlocked && c.id === companion.id;
              const status = selected
                ? "همراه فعال ✓"
                : c.req === 0
                  ? "همیشه همراهت"
                  : unlocked
                    ? "آزاد شد!"
                    : `${fa(c.req)} ⭐`;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`companion-chip${unlocked ? "" : " locked"}${selected ? " selected" : ""}`}
                  disabled={!unlocked}
                  aria-disabled={unlocked ? undefined : true}
                  aria-pressed={unlocked ? selected : undefined}
                  onClick={() => selectCompanion(c.id)}
                >
                  <span className="comp-ico">{c.icon}</span>
                  <span>
                    <b>{c.name}</b>
                    <small>{status}</small>
                  </span>
                </button>
              );
            })}
          </div>
          <small
            id="companionHint"
            style={{
              display: "block",
              marginTop: 8,
              color: "var(--theme-muted)",
              fontWeight: 700,
            }}
          >
            {companion.icon} {companion.name} همراه فعلی توست — برای عوض کردن دوست، روی خودش بزن!
          </small>
        </div>
      </div>

      <footer>{gradeMeta.footer}</footer>
    </section>
  );
}
