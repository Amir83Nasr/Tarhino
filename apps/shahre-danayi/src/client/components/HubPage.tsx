// ── HUB PAGE ───────────────────────────────────────────────

import { COMPANIONS, MAX_COMPANION_STARS } from "../game/companions";
import { fa } from "../game/format";
import {
  getHeroMeta,
  getWorldKeys,
  getWorldPacing,
  type Grade,
  isMixedWorldKey,
  type Subject,
  type WorldKey,
  WORLDS,
} from "../game/worlds";
import { useProgress } from "../state/progress";
import { Link } from "../state/router";
import { worldHref } from "../state/routes";
import { DifficultyBar } from "./DifficultyBar";

type HubPageProps = {
  grade: Grade;
  subject: Subject;
  onOpenPicker: () => void;
};

export function HubPage({ grade, subject, onOpenPicker }: HubPageProps) {
  const { stars, companion, selectCompanion } = useProgress();
  const gradeMeta = getHeroMeta(grade, subject);
  const worldKeys = getWorldKeys(grade, subject);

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
          <DifficultyBar compact />
        </div>
        <div className="hero-art">
          <div className="hero-art-stage">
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
          <span className="mascot-hint" aria-hidden="true">
            برای تغییر دوست، روی عکس حیوان بزن 👆
          </span>
        </div>
      </div>

      <div className="section-head">
        <h2>{gradeMeta.sectionTitle}</h2>
        <span>به ترتیب بودجه‌بندی کتاب از مهر تا خرداد</span>
      </div>

      <nav className="pacing-roadmap" aria-label="مسیر بودجه‌بندی سال تحصیلی">
        <div className="pacing-roadmap-head">
          <span className="pacing-roadmap-title">🗓️ نقشه‌ی سال تحصیلی</span>
          <span className="pacing-roadmap-hint">روی هر ماه بزن تا مستقیم وارد بخشش شوی</span>
        </div>
        <div className="pacing-roadmap-track">
          {worldKeys.map((worldKey) => {
            const world = WORLDS[worldKey];
            const pacing = getWorldPacing(worldKey);
            if (!pacing) return null;
            const isMixed = isMixedWorldKey(worldKey);
            const isYearRound = pacing.period === "همه‌ی سال";
            return (
              <Link
                key={worldKey}
                href={worldHref(worldKey, grade)}
                className={`pacing-node${isMixed ? " is-final" : ""}${isYearRound ? " is-bonus" : ""}`}
                title={`${world.title} — ${pacing.period} (${pacing.chapter})`}
              >
                <span className="pacing-node-dot">{isMixed ? "🏁" : fa(pacing.order)}</span>
                <span className="pacing-node-period">{pacing.period}</span>
                <span className="pacing-node-label">
                  {world.icon} {world.title}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="worlds-grid">
        {worldKeys.map((worldKey) => {
          const world = WORLDS[worldKey];
          const pacing = getWorldPacing(worldKey);
          const reqTitle = pacing?.requires ? WORLDS[pacing.requires as WorldKey]?.title : null;
          const isMixed = isMixedWorldKey(worldKey);
          return (
            <Link
              key={worldKey}
              className={`mode ${world.color} world-card${isMixed ? " world-mixed" : ""}`}
              href={worldHref(worldKey, grade)}
            >
              {pacing && (
                <div className="world-pacing-row">
                  <span className="world-step-badge">{isMixed ? "🏁" : fa(pacing.order)}</span>
                  <span className="world-period-pill">📅 {pacing.period}</span>
                </div>
              )}
              <div className="emoji">{world.icon}</div>
              <h3>{world.title}</h3>
              {pacing && <div className="world-chapter">{pacing.chapter}</div>}
              <p>{world.cardDesc}</p>
              <div className="world-card-footer">
                <span className="world-tag">{world.tag}</span>
                {reqTitle && <span className="world-prereq">🔗 پیش‌نیاز: {reqTitle}</span>}
              </div>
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
