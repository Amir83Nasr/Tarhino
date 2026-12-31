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
    id: "chick",
    icon: "🐥",
    name: "جوجه‌ی زرد",
    req: 50,
    themeName: "آفتاب بهاری",
    themeColor: "#d49b00",
    floats: ["🌼", "☀️", "✨"],
    confetti: ["🐥", "💛", "🌼", "☀️", "✨", "⭐"],
    swatches: ["#b58300", "#ffd54f", "#ffab91"],
  },
  {
    id: "cat",
    icon: "🐱",
    name: "پیشی ملوس",
    req: 100,
    themeName: "صورتی پنبه‌ای",
    themeColor: "#d65c96",
    floats: ["🧶", "💗", "✨"],
    confetti: ["🐱", "💗", "🌸", "🧶", "✨", "🎀"],
    swatches: ["#b8467d", "#ff99c8", "#c8b6ff"],
  },
  {
    id: "dog",
    icon: "🐶",
    name: "هاپوی وفادار",
    req: 150,
    themeName: "کارامل گرم",
    themeColor: "#b56e35",
    floats: ["🦴", "🐾", "⭐"],
    confetti: ["🐶", "🦴", "🐾", "💛", "✨", "🎉"],
    swatches: ["#8c5023", "#d4945e", "#70c1b3"],
  },
  {
    id: "owl",
    icon: "🦉",
    name: "جغد دانا",
    req: 200,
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
    req: 250,
    themeName: "نعنایی شاد",
    themeColor: "#149f7c",
    floats: ["🥕", "🌷", "☁️"],
    confetti: ["🥕", "🌸", "💚", "🌷", "✨", "🩷"],
    swatches: ["#0f8a6b", "#3fc7a1", "#ff9ecb"],
  },
  {
    id: "frog",
    icon: "🐸",
    name: "قورباغه‌ی پرنده",
    req: 300,
    themeName: "برکه‌ی سبز",
    themeColor: "#2f9e62",
    floats: ["🍃", "💧", "🪷"],
    confetti: ["🐸", "🍃", "💚", "💧", "🪷", "✨"],
    swatches: ["#217a49", "#52d189", "#ffd166"],
  },
  {
    id: "ladybug",
    icon: "🐞",
    name: "کفشدوزک خوش‌شانس",
    req: 350,
    themeName: "توت‌فرنگی شاد",
    themeColor: "#d63b4a",
    floats: ["🍀", "🌸", "✨"],
    confetti: ["🐞", "❤️", "🍀", "🌸", "✨", "⭐"],
    swatches: ["#ab2431", "#ff5c6c", "#7bc96f"],
  },
  {
    id: "bee",
    icon: "🐝",
    name: "زنبور زرنگ",
    req: 400,
    themeName: "عسل آفتابی",
    themeColor: "#c98f00",
    floats: ["🍯", "🌼", "✨"],
    confetti: ["🐝", "🍯", "💛", "🌼", "✨", "⭐"],
    swatches: ["#a67300", "#f4c430", "#4a3728"],
  },
  {
    id: "butterfly",
    icon: "🦋",
    name: "پروانه‌ی رنگی",
    req: 450,
    themeName: "آسمان ابری",
    themeColor: "#2b90d9",
    floats: ["🌸", "✨", "🌈"],
    confetti: ["🦋", "💙", "💜", "🌸", "✨", "🌈"],
    swatches: ["#1e6fb0", "#64b5f6", "#f48fb1"],
  },
  {
    id: "hedgehog",
    icon: "🦔",
    name: "جوجه‌تیغی ناز",
    req: 500,
    themeName: "پاییز دنج",
    themeColor: "#9c6644",
    floats: ["🍂", "🍎", "🍄"],
    confetti: ["🦔", "🍂", "🍎", "🍄", "✨", "💛"],
    swatches: ["#7a4c30", "#c89674", "#81b29a"],
  },
  {
    id: "squirrel",
    icon: "🐿️",
    name: "سنجاب زرنگ",
    req: 600,
    themeName: "فندق جنگلی",
    themeColor: "#b85d2b",
    floats: ["🌰", "🍁", "✨"],
    confetti: ["🐿️", "🌰", "🍁", "🧡", "✨", "⭐"],
    swatches: ["#8f431a", "#e0854f", "#f2cc8f"],
  },
  {
    id: "turtle",
    icon: "🐢",
    name: "لاک‌پشت صبور",
    req: 700,
    themeName: "برگ بهاری",
    themeColor: "#4f8f34",
    floats: ["🍃", "💧", "🌼"],
    confetti: ["🐢", "🍃", "💚", "🌼", "✨", "💧"],
    swatches: ["#3f7828", "#7ec44f", "#f2c14e"],
  },
  {
    id: "crab",
    icon: "🦀",
    name: "خرچنگ شاد",
    req: 800,
    themeName: "مرجان ساحلی",
    themeColor: "#e0533a",
    floats: ["🐚", "🌊", "☀️"],
    confetti: ["🦀", "🐚", "🧡", "🌊", "✨", "☀️"],
    swatches: ["#b83a24", "#ff7b61", "#4ecdc4"],
  },
  {
    id: "parrot",
    icon: "🦜",
    name: "طوطی سخنگو",
    req: 900,
    themeName: "جنگل استوایی",
    themeColor: "#149c68",
    floats: ["🌴", "🌺", "🎵"],
    confetti: ["🦜", "💚", "❤️", "💛", "🌺", "✨"],
    swatches: ["#0d754d", "#2ed48e", "#ff5964"],
  },
  {
    id: "monkey",
    icon: "🐵",
    name: "میمون بازیگوش",
    req: 1000,
    themeName: "موز طلایی",
    themeColor: "#9c621f",
    floats: ["🍌", "🌴", "🎉"],
    confetti: ["🐵", "🍌", "💛", "🌴", "🎉", "✨"],
    swatches: ["#784912", "#f2c94c", "#6fcf97"],
  },
  {
    id: "panda",
    icon: "🐼",
    name: "پاندای باهوش",
    req: 1250,
    themeName: "جنگل بامبو",
    themeColor: "#3f7a63",
    floats: ["🎋", "🐾", "🍃"],
    confetti: ["🎋", "🍃", "🐾", "🤍", "✨", "💚"],
    swatches: ["#2f3a4d", "#63b394", "#9ccf7f"],
  },
  {
    id: "koala",
    icon: "🐨",
    name: "کوآلای مهربان",
    req: 1500,
    themeName: "باغ اسطوخودوس",
    themeColor: "#6d5ca8",
    floats: ["🌿", "🪻", "☁️"],
    confetti: ["🌿", "🪻", "💜", "🤍", "✨", "🌸"],
    swatches: ["#5b4c8e", "#9583c9", "#7ed6a5"],
  },
  {
    id: "deer",
    icon: "🦌",
    name: "گوزن جنگلی",
    req: 1750,
    themeName: "پاییز طلایی",
    themeColor: "#9c5a2d",
    floats: ["🍂", "🌲", "✨"],
    confetti: ["🦌", "🍂", "🧡", "🌲", "✨", "💛"],
    swatches: ["#78421d", "#c77d48", "#e8b44c"],
  },
  {
    id: "kangaroo",
    icon: "🦘",
    name: "کانگوروی پران",
    req: 2000,
    themeName: "غروب صحرا",
    themeColor: "#c9662c",
    floats: ["☀️", "🌾", "⭐"],
    confetti: ["🦘", "🧡", "☀️", "🌾", "⭐", "✨"],
    swatches: ["#9e4a1b", "#eb8f4b", "#f7c873"],
  },
  {
    id: "zebra",
    icon: "🦓",
    name: "گورخر تندرو",
    req: 2250,
    themeName: "سیاه و سپید",
    themeColor: "#3b4759",
    floats: ["⚡", "🌿", "✨"],
    confetti: ["🦓", "🤍", "🖤", "⚡", "✨", "💚"],
    swatches: ["#262f3d", "#6c7a91", "#56ccf2"],
  },
  {
    id: "giraffe",
    icon: "🦒",
    name: "زرافه‌ی مهربان",
    req: 2500,
    themeName: "ساوانای عسلی",
    themeColor: "#c48a1c",
    floats: ["🌿", "☀️", "🌻"],
    confetti: ["🦒", "🌻", "💛", "🌿", "✨", "☀️"],
    swatches: ["#9f6c10", "#e6b44c", "#8bc34a"],
  },
  {
    id: "horse",
    icon: "🐎",
    name: "اسب تندرو",
    req: 2750,
    themeName: "دشت زمردی",
    themeColor: "#2d8066",
    floats: ["🌾", "💨", "⭐"],
    confetti: ["🐎", "💚", "🌾", "⭐", "✨", "💨"],
    swatches: ["#1e5e4a", "#4db392", "#e8b95c"],
  },
  {
    id: "camel",
    icon: "🐫",
    name: "شتر کویر",
    req: 3000,
    themeName: "شن‌های طلایی",
    themeColor: "#bf8230",
    floats: ["🌵", "☀️", "🌙"],
    confetti: ["🐫", "☀️", "💛", "🌵", "🌙", "✨"],
    swatches: ["#96621c", "#e6b05c", "#56b4d3"],
  },
  {
    id: "bear",
    icon: "🐻",
    name: "خرس مهربان",
    req: 3250,
    themeName: "جنگل بلوط",
    themeColor: "#7c5238",
    floats: ["🍯", "🌲", "⭐"],
    confetti: ["🐻", "🍯", "🌲", "🤎", "✨", "⭐"],
    swatches: ["#5c3b27", "#b07d56", "#87b56a"],
  },
  {
    id: "penguin",
    icon: "🐧",
    name: "پنگوئن کاشف",
    req: 3500,
    themeName: "آبی قطبی",
    themeColor: "#2d64b3",
    floats: ["❄️", "🧊", "⭐"],
    confetti: ["❄️", "🧊", "💙", "✨", "⭐", "🩵"],
    swatches: ["#224f91", "#5b9bf8", "#80e5ff"],
  },
  {
    id: "octopus",
    icon: "🐙",
    name: "اختاپوس باهوش",
    req: 3750,
    themeName: "مرجان یاسی",
    themeColor: "#7e4ac9",
    floats: ["🫧", "🌊", "⭐"],
    confetti: ["🐙", "🫧", "💜", "🩷", "✨", "🌊"],
    swatches: ["#6334a8", "#a86cf0", "#4cd4c0"],
  },
  {
    id: "dolphin",
    icon: "🐬",
    name: "دلفین شاد",
    req: 4000,
    themeName: "دریای فیروزه‌ای",
    themeColor: "#0c8eb8",
    floats: ["🌊", "🐚", "🫧"],
    confetti: ["🌊", "🫧", "🐚", "💙", "✨", "⭐"],
    swatches: ["#087ea4", "#2bc0e4", "#ffd166"],
  },
  {
    id: "flamingo",
    icon: "🦩",
    name: "فلامینگوی رقصان",
    req: 4500,
    themeName: "غروب مرجانی",
    themeColor: "#d94f82",
    floats: ["🌺", "🦩", "☀️"],
    confetti: ["🌺", "💗", "✨", "🍑", "⭐", "🎉"],
    swatches: ["#d94f82", "#ff8fab", "#ffb76b"],
  },
  {
    id: "wolf",
    icon: "🐺",
    name: "گرگ مهتاب",
    req: 5000,
    themeName: "مهتاب نقره‌ای",
    themeColor: "#4f627d",
    floats: ["🌙", "❄️", "✨"],
    confetti: ["🐺", "🌙", "❄️", "💙", "🤍", "✨"],
    swatches: ["#374861", "#6c86ab", "#7ad7f0"],
  },
  {
    id: "elephant",
    icon: "🐘",
    name: "فیل مهربان",
    req: 5500,
    themeName: "نیلوفر آبی",
    themeColor: "#5c6f9c",
    floats: ["💧", "🌿", "🌸"],
    confetti: ["🐘", "💙", "💜", "💧", "🌸", "✨"],
    swatches: ["#435378", "#8096c7", "#a5d8ff"],
  },
  {
    id: "shark",
    icon: "🦈",
    name: "کوسه‌ی تیزرو",
    req: 6000,
    themeName: "اقیانوس عمیق",
    themeColor: "#14618a",
    floats: ["🌊", "⚡", "🫧"],
    confetti: ["🦈", "🌊", "💙", "⚡", "🫧", "✨"],
    swatches: ["#0d4361", "#2486b5", "#6be3f5"],
  },
  {
    id: "whale",
    icon: "🐳",
    name: "نهنگ آبی",
    req: 6500,
    themeName: "موج لاجوردی",
    themeColor: "#19529e",
    floats: ["💦", "🌊", "⭐"],
    confetti: ["🐳", "💙", "🌊", "💦", "⭐", "✨"],
    swatches: ["#103970", "#3578d4", "#72efdd"],
  },
  {
    id: "tiger",
    icon: "🐯",
    name: "ببر چابک",
    req: 7000,
    themeName: "طلوع نارنجی",
    themeColor: "#d9531e",
    floats: ["🔥", "⚡", "🍂"],
    confetti: ["🐯", "🔥", "🧡", "⚡", "⭐", "✨"],
    swatches: ["#b33c0f", "#f27a2e", "#ffd166"],
  },
  {
    id: "lion",
    icon: "🦁",
    name: "شیر قهرمان",
    req: 7500,
    themeName: "طلایی قهرمانی",
    themeColor: "#e27600",
    floats: ["☀️", "👑", "🔥"],
    confetti: ["☀️", "👑", "🔥", "⭐", "🧡", "✨"],
    swatches: ["#d97000", "#f59b1c", "#f8634f"],
  },
  {
    id: "eagle",
    icon: "🦅",
    name: "عقاب بلندپرواز",
    req: 8000,
    themeName: "آسمان کوهستان",
    themeColor: "#2c5d87",
    floats: ["🏔️", "☁️", "⭐"],
    confetti: ["🦅", "🏔️", "💙", "⭐", "💛", "✨"],
    swatches: ["#1e4263", "#4986b8", "#f0b942"],
  },
  {
    id: "trex",
    icon: "🦖",
    name: "دایناسور قدرتمند",
    req: 8500,
    themeName: "جنگل باستانی",
    themeColor: "#2b7a5b",
    floats: ["🌋", "🌿", "⭐"],
    confetti: ["🦖", "🌋", "💚", "🌿", "⭐", "✨"],
    swatches: ["#1b523d", "#45ab82", "#f28f3b"],
  },
  {
    id: "unicorn",
    icon: "🦄",
    name: "تک‌شاخ رویایی",
    req: 9000,
    themeName: "رنگین‌کمان جادویی",
    themeColor: "#b845c9",
    floats: ["🌈", "💎", "✨"],
    confetti: ["🌈", "💎", "🦄", "💖", "⭐", "✨"],
    swatches: ["#a83cc2", "#ff77c8", "#5ad2ff"],
  },
  {
    id: "peacock",
    icon: "🦚",
    name: "طاووس رنگارنگ",
    req: 9500,
    themeName: "پرِ زمردی",
    themeColor: "#0e8a7d",
    floats: ["🦚", "✨", "💚"],
    confetti: ["🦚", "💙", "💚", "✨", "🟡", "💎"],
    swatches: ["#0b6e75", "#18a999", "#f4c542"],
  },
  {
    id: "dragon",
    icon: "🐉",
    name: "اژدهای افسانه‌ای",
    req: 10000,
    themeName: "یاقوت آتشین",
    themeColor: "#c9382b",
    floats: ["🔥", "👑", "💎"],
    confetti: ["🔥", "🐉", "👑", "⭐", "❤️", "✨"],
    swatches: ["#a8201a", "#ef5b2d", "#ffca3a"],
  },
];

export const MAX_COMPANION_STARS = COMPANIONS.reduce((max, c) => Math.max(max, c.req), 100);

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
