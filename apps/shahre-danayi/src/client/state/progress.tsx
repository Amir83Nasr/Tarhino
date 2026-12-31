// ── GAME PROGRESS CONTEXT ──────────────────────────────────
// Stars, best speed, companion theme, and music toggle shared across pages.

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { gameAudio } from "../game/audio";
import {
  applyCompanionTheme,
  type Companion,
  COMPANIONS,
  getCompanion,
  getNewlyUnlockedCompanion,
  getSelectedId,
  isUnlocked,
  readBestSpeed,
  readStars,
  saveCompanionId,
  writeBestSpeed,
  writeStars,
} from "../game/companions";
import {
  type Difficulty,
  readDifficulty,
  readTypingMode,
  writeDifficulty,
  writeTypingMode,
} from "../game/difficulty";
import {
  type Grade,
  normalizeSubject,
  readGrade,
  readSubject,
  type Subject,
  writeGrade,
  writeSubject,
} from "../game/worlds";

type ProgressValue = {
  stars: number;
  bestSpeed: number;
  companion: Companion;
  musicOn: boolean;
  grade: Grade;
  subject: Subject;
  difficulty: Difficulty;
  typingMode: boolean;
  addStars: (count?: number) => void;
  recordBestSpeed: (speed: number) => void;
  selectCompanion: (id: string) => void;
  toggleMusic: () => void;
  setGrade: (grade: Grade) => void;
  setSubject: (subject: Subject) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  setTypingMode: (enabled: boolean) => void;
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
  const starsRef = useRef(stars);
  const [bestSpeed, setBestSpeed] = useState(readBestSpeed);
  const [companionId, setCompanionId] = useState(() => getSelectedId());
  const [musicOn, setMusicOn] = useState(() => gameAudio.isMusicEnabled());
  const [grade, setGradeState] = useState<Grade>(() => readGrade());
  const [subject, setSubjectState] = useState<Subject>(() => readSubject(readGrade()));
  const [difficulty, setDifficultyState] = useState<Difficulty>(() => readDifficulty());
  const [typingMode, setTypingModeState] = useState<boolean>(() => readTypingMode());

  const companion = getCompanion(companionId) ?? COMPANIONS[0]!;

  useEffect(() => {
    applyCompanionTheme(companionId);
  }, [companionId]);

  useEffect(() => {
    document.body.classList.add("class-mode");
  }, []);

  const addStars = useCallback((count = 1) => {
    const prev = starsRef.current;
    const next = prev + count;
    starsRef.current = next;
    writeStars(next);
    setStars(next);

    const newlyUnlocked = getNewlyUnlockedCompanion(prev, next);
    if (newlyUnlocked) {
      saveCompanionId(newlyUnlocked.id);
      setCompanionId(newlyUnlocked.id);
      flashTheme();
    }
  }, []);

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

  const setGrade = useCallback((next: Grade) => {
    setGradeState(next);
    writeGrade(next);
    setSubjectState((prev) => {
      const normalized = normalizeSubject(prev, next);
      writeSubject(normalized);
      return normalized;
    });
  }, []);

  const setSubject = useCallback(
    (next: Subject) => {
      const normalized = normalizeSubject(next, grade);
      setSubjectState(normalized);
      writeSubject(normalized);
    },
    [grade],
  );

  const setDifficulty = useCallback((next: Difficulty) => {
    setDifficultyState(next);
    writeDifficulty(next);
  }, []);

  const setTypingMode = useCallback((enabled: boolean) => {
    setTypingModeState(enabled);
    writeTypingMode(enabled);
  }, []);

  const value = useMemo<ProgressValue>(
    () => ({
      stars,
      bestSpeed,
      companion,
      musicOn,
      grade,
      subject,
      difficulty,
      typingMode,
      addStars,
      recordBestSpeed,
      selectCompanion,
      toggleMusic,
      setGrade,
      setSubject,
      setDifficulty,
      setTypingMode,
    }),
    [
      stars,
      bestSpeed,
      companion,
      musicOn,
      grade,
      subject,
      difficulty,
      typingMode,
      addStars,
      recordBestSpeed,
      selectCompanion,
      toggleMusic,
      setGrade,
      setSubject,
      setDifficulty,
      setTypingMode,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressValue {
  const value = useContext(ProgressContext);
  if (!value) throw new Error("useProgress must be used within ProgressProvider");
  return value;
}
