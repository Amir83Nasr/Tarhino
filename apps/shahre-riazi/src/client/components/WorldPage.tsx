// ── WORLD PAGE ─────────────────────────────────────────────

import { useEffect, useState } from "react";

import { gameAudio } from "../game/audio";
import { clearConfetti } from "../game/confetti";
import { fa } from "../game/format";
import { isMixedWorldKey, type WorldConfig, type WorldKey, WORLDS } from "../game/worlds";
import { useProgress } from "../state/progress";
import { Link, useRouter } from "../state/router";
import { DifficultyBar } from "./DifficultyBar";
import { WorldGame } from "./WorldGame";

type WorldPageProps = {
  worldKey: WorldKey;
};

function WorldMenu({
  world,
  onStartMode,
}: {
  world: WorldConfig;
  onStartMode: (modeKey: string) => void;
}) {
  const { stars } = useProgress();

  return (
    <section className="screen active" id="worldMenuScreen">
      <div className="game-top">
        <Link className="back btn-link" href={`index.html?grade=${world.grade}`}>
          🏠 برگشت به شهر ریاضی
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
        <h2 id="worldMenuHeading" style={{ margin: "14px 0 6px", fontWeight: 900 }}>
          در {world.title} کدام بازی را شروع کنیم؟
        </h2>
        <p className="subtext" id="worldMenuDesc" style={{ marginTop: 0 }}>
          {world.desc}
        </p>
        <DifficultyBar showTypingToggle />
        <div
          className={`world-modes${world.modes.length === 5 ? " five" : world.modes.length === 4 ? " four" : ""}`}
          id="worldModesGrid"
        >
          {world.modes.map((mode) => (
            <button
              key={mode.key}
              type="button"
              className={`mode ${mode.color}`}
              onClick={() => onStartMode(mode.key)}
            >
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

  function exitToMenu() {
    if (isMixed) {
      navigate(`index.html?grade=${world.grade}`);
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
    return <WorldMenu world={world} onStartMode={startMode} />;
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
