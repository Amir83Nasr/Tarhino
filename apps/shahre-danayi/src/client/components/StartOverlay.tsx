// ── START OVERLAY ──────────────────────────────────────────
// Lightweight one-time session welcome overlay so the player's first tap
// unlocks browser audio autoplay cleanly before entering the game.

import { useCallback, useEffect, useState } from "react";

import { gameAudio } from "../game/audio";
import { useProgress } from "../state/progress";

const SESSION_STARTED_KEY = "zd_started";

function readSessionStarted(): boolean {
  try {
    return sessionStorage.getItem(SESSION_STARTED_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSessionStarted(): void {
  try {
    sessionStorage.setItem(SESSION_STARTED_KEY, "1");
  } catch {
    // Session storage can be unavailable in strict private modes.
  }
}

export function StartOverlay() {
  const { companion } = useProgress();
  const [visible, setVisible] = useState(() => !readSessionStarted());
  const [closing, setClosing] = useState(false);

  const handleStart = useCallback(() => {
    if (closing) return;
    writeSessionStarted();
    gameAudio.startMusic();
    gameAudio.playSfx("mode");
    setClosing(true);
    window.setTimeout(() => {
      setVisible(false);
    }, 260);
  }, [closing]);

  useEffect(() => {
    if (!visible) return;
    document.body.classList.add("modal-open");
    return () => {
      document.body.classList.remove("modal-open");
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || closing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, closing, handleStart]);

  if (!visible) return null;

  return (
    <div
      className={`start-overlay${closing ? " closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="startOverlayTitle"
    >
      <div className="start-card">
        <div className="start-mascot" aria-hidden="true">
          {companion.icon}
        </div>
        <h1 className="start-title" id="startOverlayTitle">
          شهر دانایی
        </h1>
        <p className="start-desc">آماده‌ی یه ماجراجویی شاد با اعداد و ستاره‌ها هستی؟</p>
        <button type="button" className="start-btn" onClick={handleStart}>
          شروع ماجراجویی 🚀
        </button>
      </div>
    </div>
  );
}
