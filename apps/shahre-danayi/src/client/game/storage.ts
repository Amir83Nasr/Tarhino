// ── STORAGE ────────────────────────────────────────────────

export const STORAGE_KEYS = {
  stars: "zd_stars",
  bestSpeed: "zd_speed",
  companion: "zd_companion",
  music: "zd_music",
  grade: "zd_grade",
  subject: "zd_subject",
  difficulty: "zd_difficulty",
  typing: "zd_typing",
} as const;

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode, quota); gameplay continues in memory.
  }
}

export function readNumber(key: string): number {
  const value = Number(readStorage(key) ?? 0);
  return Number.isFinite(value) ? value : 0;
}
