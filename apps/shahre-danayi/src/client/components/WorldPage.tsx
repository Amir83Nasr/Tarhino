// ── WORLD PAGE ─────────────────────────────────────────────

import { useEffect, useState } from "react";

import { gameAudio } from "../game/audio";
import { clearConfetti } from "../game/confetti";
import { fa } from "../game/format";
import {
  getWorldPacing,
  getWorldSubject,
  isMixedWorldKey,
  type WorldConfig,
  type WorldKey,
  WORLDS,
} from "../game/worlds";
import { useProgress } from "../state/progress";
import { Link, useRouter } from "../state/router";
import { hubHref } from "../state/routes";
import { DifficultyBar } from "./DifficultyBar";
import { FarsiWorldGame } from "./FarsiWorldGame";
import { WorldGame } from "./WorldGame";

type WorldPageProps = {
  worldKey: WorldKey;
};

function WorldMenu({
  world,
  worldKey,
  onStartMode,
}: {
  world: WorldConfig;
  worldKey: WorldKey;
  onStartMode: (modeKey: string) => void;
}) {
  const { stars } = useProgress();
  const subject = getWorldSubject(worldKey);
  const pacing = getWorldPacing(worldKey);
  const reqTitle = pacing?.requires ? WORLDS[pacing.requires as WorldKey]?.title : null;

  return (
    <section className="screen active" id="worldMenuScreen">
      <div className="game-top">
        <Link className="back btn-link" href={hubHref(world.grade, subject)}>
          🏠 برگشت به شهر دانایی
        </Link>
        <div className="statbar">
          <div className="stat">
            ⭐ <span id="menuStars">{fa(stars)}</span>
          </div>
        </div>
      </div>
      <div className="game-card">
        <span className="game-label" id="worldMenuBadge">
          {world.icon} {world.title}
        </span>
        {pacing && (
          <div className="world-menu-pacing">
            <span className="world-step-badge">{fa(pacing.order)}</span>
            <span className="world-period-pill">📅 {pacing.period}</span>
            <span className="world-chapter-pill">📘 {pacing.chapter}</span>
            {reqTitle && <span className="world-prereq-pill">🔗 پیش‌نیاز: {reqTitle}</span>}
          </div>
        )}
        <h2 id="worldMenuHeading" style={{ margin: "14px 0 6px", fontWeight: 900 }}>
          در {world.title} کدام بازی را شروع کنیم؟
        </h2>
        <p className="subtext" id="worldMenuDesc" style={{ marginTop: 0 }}>
          {world.desc}
        </p>
        <DifficultyBar showTypingToggle={subject === "math"} />
        <div
          className={`world-modes${world.modes.length === 5 ? " five" : world.modes.length === 4 ? " four" : ""}`}
          id="worldModesGrid"
        >
          {world.modes.map((mode, idx) => (
            <button
              key={mode.key}
              type="button"
              className={`mode ${mode.color}`}
              onClick={() => onStartMode(mode.key)}
            >
              <span className="mode-step-num" aria-hidden="true">
                {fa(idx + 1)}
              </span>
              <div className="emoji">{mode.icon}</div>
              <h3>{mode.title}</h3>
              <p>{mode.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WorldPage({ worldKey }: WorldPageProps) {
  const world = WORLDS[worldKey];
  const { navigate } = useRouter();
  const isMixed = isMixedWorldKey(worldKey);
  const [activeMode, setActiveMode] = useState<string | null>(() =>
    world.modes.length === 0 ? worldKey : null,
  );

  useEffect(() => () => clearConfetti(), []);

  useEffect(() => {
    if (world.modes.length === 0) gameAudio.playSfx("mode");
  }, [world]);

  function startMode(modeKey: string) {
    gameAudio.playSfx("mode");
    setActiveMode(modeKey);
  }

  const subject = getWorldSubject(worldKey);

  function exitToMenu() {
    if (isMixed) {
      navigate(hubHref(world.grade, subject));
      return;
    }
    gameAudio.playSfx("nav");
    setActiveMode(null);
  }

  function backToMenu() {
    gameAudio.playSfx("nav");
    setActiveMode(null);
  }

  if (activeMode === null) {
    return <WorldMenu world={world} worldKey={worldKey} onStartMode={startMode} />;
  }

  if (subject === "farsi") {
    return (
      <FarsiWorldGame
        worldKey={worldKey}
        modeKey={activeMode}
        onExit={exitToMenu}
        onBackToMenu={backToMenu}
      />
    );
  }

  return (
    <WorldGame
      worldKey={worldKey}
      modeKey={activeMode}
      onExit={exitToMenu}
      onBackToMenu={backToMenu}
    />
  );
}
