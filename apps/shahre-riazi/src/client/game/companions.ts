// ── COMPANIONS / SHARED THEME ──────────────────────────────

import { readNumber, readStorage, STORAGE_KEYS, writeStorage } from "./storage";

export type Companion = {
  id: string;
  icon: string;
  name: string;
  req: number;
  themeName: string;
  themeColor: string;
  floats: string[];
  confetti: string[];
  swatches: string[];
};

export const COMPANIONS: Companion[] = [
  {
    id: "fox",
    icon: "🦊",
    name: "میلو روباه",
    req: 0,
    themeName: "بنفش جادویی",
    themeColor: "#7c4dff",
    floats: ["⭐", "🍕", "⏰"],
    confetti: ["⭐", "✨", "🌈", "💜", "🎉", "🟡"],
    swatches: ["#7c53e8", "#ff83bd", "#ffd65a"],
  },
  {
    id: "owl",
    icon: "🦉",
    name: "جغد دانا",
    req: 15,
    themeName: "شب پرستاره",
    themeColor: "#463cae",
    floats: ["🌙", "✨", "🪶"],
    confetti: ["🌙", "⭐", "✨", "🪶", "💛", "🌠"],
    swatches: ["#3a2f9e", "#e9b44c", "#9b8bff"],
  },
  {
    id: "rabbit",
    icon: "🐰",
    name: "خرگوش تیزهوش",
    req: 35,
    themeName: "نعنایی شاد",
    themeColor: "#149f7c",
    floats: ["🥕", "🌷", "☁️"],
    confetti: ["🥕", "🌸", "💚", "🌷", "✨", "🩷"],
    swatches: ["#0f8a6b", "#3fc7a1", "#ff9ecb"],
  },
  {
    id: "panda",
    icon: "🐼",
    name: "پاندای باهوش",
    req: 60,
    themeName: "جنگل بامبو",
    themeColor: "#3f7a63",
    floats: ["🎋", "🐾", "🍃"],
    confetti: ["🎋", "🍃", "🐾", "🤍", "✨", "💚"],
    swatches: ["#2f3a4d", "#63b394", "#9ccf7f"],
  },
  {
    id: "lion",
    icon: "🦁",
    name: "شیر قهرمان",
    req: 100,
    themeName: "طلایی قهرمانی",
    themeColor: "#e27600",
    floats: ["☀️", "👑", "🔥"],
    confetti: ["☀️", "👑", "🔥", "⭐", "🧡", "✨"],
    swatches: ["#d97000", "#f59b1c", "#f8634f"],
  },
];

export const DEFAULT_COMPANION_ID = "fox";

export function getCompanion(id: string | null | undefined): Companion | undefined {
  return COMPANIONS.find((c) => c.id === id);
}

export function readStars(): number {
  return readNumber(STORAGE_KEYS.stars);
}

export function writeStars(stars: number): void {
  writeStorage(STORAGE_KEYS.stars, String(stars));
}

export function readBestSpeed(): number {
  return readNumber(STORAGE_KEYS.bestSpeed);
}

export function writeBestSpeed(speed: number): void {
  writeStorage(STORAGE_KEYS.bestSpeed, String(speed));
}

export function isUnlocked(companion: Companion, stars: number): boolean {
  return stars >= companion.req;
}

export function getSelectedId(stars = readStars()): string {
  const saved = getCompanion(readStorage(STORAGE_KEYS.companion));
  return saved && isUnlocked(saved, stars) ? saved.id : DEFAULT_COMPANION_ID;
}

export function saveCompanionId(id: string): void {
  writeStorage(STORAGE_KEYS.companion, id);
}

export function applyCompanionTheme(id: string): void {
  const companion = getCompanion(id) ?? COMPANIONS[0];
  if (!companion) return;
  document.documentElement.dataset.companion = companion.id;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", companion.themeColor);
}
