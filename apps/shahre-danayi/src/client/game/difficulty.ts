// ── DIFFICULTY LEVELS & ADAPTIVE PROGRESSION ──────────────

import { readStorage, STORAGE_KEYS, writeStorage } from "./storage";

export type EffectiveDifficulty = "easy" | "medium" | "hard";
export type Difficulty = EffectiveDifficulty | "adaptive";

export type DifficultyMeta = {
  key: Difficulty;
  icon: string;
  label: string;
  desc: string;
  starsLabel: string;
};

export const DIFFICULTY_OPTIONS: DifficultyMeta[] = [
  {
    key: "easy",
    icon: "🌱",
    label: "آسان",
    desc: "عددهای ساده‌تر • ۴ گزینه",
    starsLabel: "۱ ⭐",
  },
  {
    key: "medium",
    icon: "🚀",
    label: "متوسط",
    desc: "سطح کتاب درسی • ۴ گزینه",
    starsLabel: "۱ ⭐",
  },
  {
    key: "hard",
    icon: "👑",
    label: "سخت",
    desc: "چالشی و دام‌دار • ۶ گزینه",
    starsLabel: "۲ ⭐",
  },
  {
    key: "adaptive",
    icon: "📈",
    label: "صعودی",
    desc: "خودکار سخت‌تر می‌شود",
    starsLabel: "تا ۲ ⭐",
  },
];

export const EFFECTIVE_META: Record<
  EffectiveDifficulty,
  { icon: string; label: string; optionCount: 4 | 6; stars: 1 | 2 }
> = {
  easy: { icon: "🌱", label: "آسان", optionCount: 4, stars: 1 },
  medium: { icon: "🚀", label: "متوسط", optionCount: 4, stars: 1 },
  hard: { icon: "👑", label: "سخت", optionCount: 6, stars: 2 },
};

export const DEFAULT_DIFFICULTY: Difficulty = "adaptive";

export function isDifficulty(value: string | null | undefined): value is Difficulty {
  return value === "easy" || value === "medium" || value === "hard" || value === "adaptive";
}

export function normalizeDifficulty(value: string | null | undefined): Difficulty {
  return isDifficulty(value) ? value : DEFAULT_DIFFICULTY;
}

export function readDifficulty(): Difficulty {
  return normalizeDifficulty(readStorage(STORAGE_KEYS.difficulty));
}

export function writeDifficulty(difficulty: Difficulty): void {
  writeStorage(STORAGE_KEYS.difficulty, difficulty);
}

export function readTypingMode(): boolean {
  return readStorage(STORAGE_KEYS.typing) === "1";
}

export function writeTypingMode(enabled: boolean): void {
  writeStorage(STORAGE_KEYS.typing, enabled ? "1" : "0");
}

export function initialEffectiveDifficulty(difficulty: Difficulty): EffectiveDifficulty {
  return difficulty === "adaptive" ? "easy" : difficulty;
}

export function resolveOptionCount(effective: EffectiveDifficulty): 4 | 6 {
  return EFFECTIVE_META[effective].optionCount;
}

export function starsForAnswer(effective: EffectiveDifficulty, isTyping: boolean): number {
  if (isTyping) return 3;
  return EFFECTIVE_META[effective].stars;
}

export function stepAdaptiveDifficulty(
  current: EffectiveDifficulty,
  streak: number,
  wasCorrect: boolean,
): { next: EffectiveDifficulty; nextStreak: number; changed: "up" | "down" | null } {
  if (wasCorrect) {
    const nextStreak = streak + 1;
    if (nextStreak >= 2 && current === "easy") {
      return { next: "medium", nextStreak: 0, changed: "up" };
    }
    if (nextStreak >= 2 && current === "medium") {
      return { next: "hard", nextStreak: 0, changed: "up" };
    }
    return { next: current, nextStreak, changed: null };
  }

  if (current === "hard") {
    return { next: "medium", nextStreak: 0, changed: "down" };
  }
  if (current === "medium") {
    return { next: "easy", nextStreak: 0, changed: "down" };
  }
  return { next: "easy", nextStreak: 0, changed: null };
}
