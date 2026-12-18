// ── GAME PROGRESS CONTEXT ──────────────────────────────────
// Stars, best speed, companion theme, and music toggle shared across pages.

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { gameAudio } from "../game/audio";
import {
  applyCompanionTheme,
  type Companion,
  COMPANIONS,
  getCompanion,
  getSelectedId,
  isUnlocked,
  readBestSpeed,
  readStars,
  saveCompanionId,
  writeBestSpeed,
  writeStars,
} from "../game/companions";

type ProgressValue = {
  stars: number;
  bestSpeed: number;
  companion: Companion;
  musicOn: boolean;
  addStar: () => void;
  recordBestSpeed: (speed: number) => void;
  selectCompanion: (id: string) => void;
  toggleMusic: () => void;
};

const ProgressContext = createContext<ProgressValue | null>(null);

function flashTheme(): void {
  document.body.classList.remove("theme-flash");
  void document.body.offsetWidth;
  document.body.classList.add("theme-flash");
  window.setTimeout(() => document.body.classList.remove("theme-flash"), 750);
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [stars, setStars] = useState(readStars);
  const [bestSpeed, setBestSpeed] = useState(readBestSpeed);
  const [companionId, setCompanionId] = useState(() => getSelectedId());
  const [musicOn, setMusicOn] = useState(() => gameAudio.isMusicEnabled());

  const companion = getCompanion(companionId) ?? COMPANIONS[0]!;

  useEffect(() => {
    applyCompanionTheme(companionId);
  }, [companionId]);

  useEffect(() => {
    document.body.classList.add("class-mode");
  }, []);

  const addStar = useCallback(() => {
    const next = stars + 1;
    setStars(next);
    writeStars(next);
  }, [stars]);

  const recordBestSpeed = useCallback((speed: number) => {
    setBestSpeed(speed);
    writeBestSpeed(speed);
  }, []);

  const selectCompanion = useCallback(
    (id: string) => {
      const target = getCompanion(id);
      if (!target || !isUnlocked(target, stars)) {
        gameAudio.playSfx("wrong");
        return;
      }
      if (target.id === companionId) {
        gameAudio.playSfx("click");
        return;
      }
      saveCompanionId(target.id);
      setCompanionId(target.id);
      flashTheme();
      gameAudio.playSfx("correct");
    },
    [companionId, stars],
  );

  const toggleMusic = useCallback(() => {
    const next = !musicOn;
    gameAudio.setMusicEnabled(next);
    setMusicOn(next);
    gameAudio.playSfx("click");
  }, [musicOn]);

  const value = useMemo<ProgressValue>(
    () => ({
      stars,
      bestSpeed,
      companion,
      musicOn,
      addStar,
      recordBestSpeed,
      selectCompanion,
      toggleMusic,
    }),
    [stars, bestSpeed, companion, musicOn, addStar, recordBestSpeed, selectCompanion, toggleMusic],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressValue {
  const value = useContext(ProgressContext);
  if (!value) throw new Error("useProgress must be used within ProgressProvider");
  return value;
}
