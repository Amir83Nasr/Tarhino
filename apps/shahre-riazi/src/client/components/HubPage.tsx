// ── HUB PAGE ───────────────────────────────────────────────

import { COMPANIONS } from "../game/companions";
import { fa } from "../game/format";
import { useProgress } from "../state/progress";
import { Link } from "../state/router";

type HubPageProps = {
  onOpenPicker: () => void;
};

const HUB_WORLDS = [
  {
    key: "multiplication",
    color: "m1",
    icon: "✖️",
    title: "سرزمین ضرب",
    desc: "مأموریت قهرمانی، شهر جدول ضرب، ضرب تصویری و جای خالی!",
    tag: "۴ بازی شاد",
  },
  {
    key: "division",
    color: "m2",
    icon: "➗",
    title: "سرزمین تقسیم",
    desc: "تقسیم تصویری بین سبدها، رابطه ضرب و تقسیم و چالش تقسیم.",
    tag: "۳ بخش",
  },
  {
    key: "fractions",
    color: "m3",
    icon: "🍕",
    title: "سرزمین کسرها",
    desc: "تشخیص کسر از روی شکل، رنگ‌آمیزی پیتزا و مقایسه کسرها!",
    tag: "۳ بخش",
  },
  {
    key: "clock",
    color: "m4",
    icon: "⏰",
    title: "سرزمین ساعت و زمان",
    desc: "خواندن ساعت عقربه‌ای، ساعت ۲۴ ساعته صبح و بعدازظهر و زمان گذشته.",
    tag: "۳ بخش",
  },
  {
    key: "numbers",
    color: "m6",
    icon: "🔢",
    title: "الگوها و عددهای چهاررقمی",
    desc: "کشف الگوهای عددی، ارزش مکانی و مقایسه عددهای بزرگ.",
    tag: "۳ بخش",
  },
  {
    key: "mixed",
    color: "m5",
    icon: "🎯",
    title: "آزمونک مرور کل کتاب",
    desc: "۱۰ سوال ترکیبی از ضرب، تقسیم، کسر، ساعت و الگوها برای آمادگی کامل!",
    tag: "چالش جامع",
  },
] as const;

export function HubPage({ onOpenPicker }: HubPageProps) {
  const { stars, companion, selectCompanion } = useProgress();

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

  return (
    <section className="screen active" id="hubHome">
      <div className="hero">
        <div className="hero-copy">
          <span className="kicker" id="heroKicker">
            🌈 ویژه پایه سوم ابتدایی • با {companion.name} و دوستانش
          </span>
          <h1>
            به شهر جادویی
            <br />
            ریاضی سوم خوش آمدی!
          </h1>
          <p>
            هر سرزمین را که دوست داری انتخاب کن، بازی کن، ستاره جمع کن و دوستان جدید میلو را آزاد
            کن!
          </p>
          <div className="hero-actions">
            <Link className="primary btn-link" href="world.html?world=mixed">
              🎯 آزمونک مرور کل کتاب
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
        <h2>🗺️ سرزمین‌های ریاضی سوم</h2>
        <span>سرزمین دلخواهت را انتخاب کن!</span>
      </div>

      <div className="worlds-grid">
        {HUB_WORLDS.map((world) => (
          <Link
            key={world.key}
            className={`mode ${world.color} world-card${world.key === "mixed" ? " world-mixed" : ""}`}
            href={`world.html?world=${world.key}`}
          >
            <div className="emoji">{world.icon}</div>
            <h3>{world.title}</h3>
            <p>{world.desc}</p>
            <span className="world-tag">{world.tag}</span>
          </Link>
        ))}
      </div>

      <div className="bottom-grid">
        <div className="panel">
          <h3>🌟 مسیر پیشرفت کل تو</h3>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}>
            <span>قهرمان ریاضی سوم</span>
            <span>
              <b id="hubStars">{fa(stars)}</b> ستاره
            </span>
          </div>
          <div className="progress-line">
            <span id="hubProgress" style={{ width: `${Math.min(100, stars)}%` }} />
          </div>
          <small id="hubProgressText" style={{ color: "var(--theme-muted)", fontWeight: 700 }}>
            {progressText}
          </small>
        </div>
        <div className="panel">
          <h3>🐾 کلکسیون دوستان میلو</h3>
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

      <footer>ساخته‌شده برای یادگیری شاد ریاضی پایه سوم ابتدایی ✨ • مناسب خانه و کلاس</footer>
    </section>
  );
}
