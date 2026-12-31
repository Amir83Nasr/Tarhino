// ── GRADE & WORLD CONFIG ───────────────────────────────────

import { readStorage, STORAGE_KEYS, writeStorage } from "./storage";

export type Grade = "1" | "3";

export const DEFAULT_GRADE: Grade = "3";

export type GradeMeta = {
  key: Grade;
  shortLabel: string;
  label: string;
  title: string;
  subtitle: string;
  kickerSuffix: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroDesc: string;
  heroCta: string;
  sectionTitle: string;
  progressTitle: string;
  footer: string;
  mixedWorldKey: WorldKey;
};

export type WorldMode = {
  key: string;
  icon: string;
  title: string;
  desc: string;
  color: string;
};

export type WorldConfig = {
  grade: Grade;
  icon: string;
  title: string;
  subtitle: string;
  desc: string;
  cardDesc: string;
  tag: string;
  color: string;
  modes: WorldMode[];
};

export const WORLDS = {
  // ── GRADE 3 WORLDS ───────────────────────────────────────
  multiplication: {
    grade: "3",
    icon: "✖️",
    title: "سرزمین ضرب",
    subtitle: "تمرین شاد جدول ضرب و چالش‌های سرعتی ✨",
    desc: "یکی از ۴ بازی سرزمین ضرب را انتخاب کن و ستاره بگیر!",
    cardDesc: "مأموریت قهرمانی، شهر جدول ضرب، ضرب تصویری و جای خالی!",
    tag: "۴ بازی شاد",
    color: "m1",
    modes: [
      {
        key: "mul_challenge",
        icon: "🏆",
        title: "مأموریت قهرمانی",
        desc: "۱۰ سوال هیجان‌انگیز ضرب؛ ستاره‌ها منتظر تو هستند!",
        color: "m1",
      },
      {
        key: "mul_tables",
        icon: "📚",
        title: "شهر جدول ضرب",
        desc: "جدول دلخواهت را انتخاب کن و قدم‌به‌قدم تمرین کن.",
        color: "m2",
      },
      {
        key: "mul_visual",
        icon: "🍭",
        title: "ضرب تصویری",
        desc: "دسته‌های رنگی را بشمار و راز ضرب را کشف کن.",
        color: "m3",
      },
      {
        key: "mul_fill",
        icon: "✏️",
        title: "جای خالی اسرارآمیز",
        desc: "عدد گمشده را از بین گزینه‌ها پیدا کن و گنج را باز کن.",
        color: "m6",
      },
    ],
  },
  division: {
    grade: "3",
    icon: "➗",
    title: "سرزمین تقسیم",
    subtitle: "تقسیم عادلانه و رابطه با ضرب ✨",
    desc: "خوراکی‌ها را عادلانه تقسیم کن و رابطه‌اش با ضرب را یاد بگیر!",
    cardDesc: "تقسیم تصویری بین سبدها، رابطه ضرب و تقسیم و چالش تقسیم.",
    tag: "۳ بخش",
    color: "m2",
    modes: [
      {
        key: "div_visual",
        icon: "🍎",
        title: "تقسیم تصویری",
        desc: "خوراکی‌ها را بین سبدها پخش کن و سهم هر سبد را ببین.",
        color: "m2",
      },
      {
        key: "div_family",
        icon: "🔗",
        title: "رابطه ضرب و تقسیم",
        desc: "از روی ضربِ آشنا، جواب تقسیم را سریع پیدا کن.",
        color: "m1",
      },
      {
        key: "div_quiz",
        icon: "🏆",
        title: "چالش تقسیم",
        desc: "۱۰ سوال تقسیم هیجان‌انگیز با جایزه ستاره!",
        color: "m4",
      },
    ],
  },
  fractions: {
    grade: "3",
    icon: "🍕",
    title: "سرزمین کسرها",
    subtitle: "بازی با پیتزا، شکل‌ها و مقایسه کسرها ✨",
    desc: "کسرها را با رنگ کردن و دیدن شکل‌ها به سادگی یاد بگیر!",
    cardDesc: "تشخیص کسر از روی شکل، رنگ‌آمیزی پیتزا و مقایسه کسرها!",
    tag: "۳ بخش",
    color: "m3",
    modes: [
      {
        key: "frac_read",
        icon: "🍕",
        title: "کسر روی شکل",
        desc: "ببین چند قسمت از کل رنگ شده و کسر درست را انتخاب کن.",
        color: "m3",
      },
      {
        key: "frac_paint",
        icon: "🎨",
        title: "خودت رنگ کن!",
        desc: "به اندازه کسر داده‌شده، تکه‌های شکل را رنگ‌آمیزی کن.",
        color: "m1",
      },
      {
        key: "frac_compare",
        icon: "⚖️",
        title: "مقایسه کسرها",
        desc: "دو شکل کسری را مقایسه کن و علامت درست را بزن.",
        color: "m2",
      },
    ],
  },
  clock: {
    grade: "3",
    icon: "⏰",
    title: "سرزمین ساعت و زمان",
    subtitle: "خواندن ساعت عقربه‌ای و ۲۴ ساعته ✨",
    desc: "از ساعت‌های عقربه‌ای و بعدازظهر و شب رمزگشایی کن!",
    cardDesc: "خواندن ساعت عقربه‌ای، ساعت ۲۴ ساعته صبح و بعدازظهر و زمان گذشته.",
    tag: "۳ بخش",
    color: "m4",
    modes: [
      {
        key: "clock_read",
        icon: "🕰️",
        title: "ساعت چنده؟",
        desc: "به عقربه‌ها نگاه کن و ساعت درست را انتخاب کن.",
        color: "m4",
      },
      {
        key: "clock_24",
        icon: "☀️",
        title: "صبح یا بعدازظهر؟",
        desc: "ساعت عقربه‌ای را به زمان ۲۴ ساعته تبدیل کن.",
        color: "m3",
      },
      {
        key: "clock_elapsed",
        icon: "⏱️",
        title: "زمان گذشته",
        desc: "ببین بین دو ساعت چند دقیقه گذشته است.",
        color: "m6",
      },
    ],
  },
  numbers: {
    grade: "3",
    icon: "🔢",
    title: "الگوها و عددهای چهاررقمی",
    subtitle: "ارزش مکانی، الگوها و مقایسه عددها ✨",
    desc: "با عددهای بزرگ تا هزارگان و الگوهای جالب بازی کن!",
    cardDesc: "کشف الگوهای عددی، ارزش مکانی و مقایسه عددهای بزرگ.",
    tag: "۳ بخش",
    color: "m6",
    modes: [
      {
        key: "num_pattern",
        icon: "🧩",
        title: "الگوهای عددی",
        desc: "رابطه بین عددها را کشف کن و عدد بعدی را پیدا کن.",
        color: "m5",
      },
      {
        key: "num_compare",
        icon: "⚖️",
        title: "مقایسه عددها",
        desc: "کدام عدد چهاررقمی بزرگ‌تر است؟ علامت درست را بگذار.",
        color: "m2",
      },
      {
        key: "num_place",
        icon: "🏛️",
        title: "ارزش مکانی",
        desc: "هزارتایی، صدتایی، ده‌تایی و یکی را تشخیص بده.",
        color: "m6",
      },
    ],
  },
  mixed: {
    grade: "3",
    icon: "🎯",
    title: "آزمونک مرور کل کتاب",
    subtitle: "ترکیبی از تمام فصل‌های ریاضی سوم ✨",
    desc: "۱۰ سوال ترکیبی از ضرب، تقسیم، کسر، ساعت و الگوها!",
    cardDesc: "۱۰ سوال ترکیبی از ضرب، تقسیم، کسر، ساعت و الگوها برای آمادگی کامل!",
    tag: "چالش جامع",
    color: "m5",
    modes: [],
  },

  // ── GRADE 1 WORLDS ───────────────────────────────────────
  g1_counting: {
    grade: "1",
    icon: "🎈",
    title: "شمارش و مقایسه عددها",
    subtitle: "شمارش شکل‌ها، الگوها و علامت‌های بزرگ‌تر و کوچک‌تر ✨",
    desc: "شکل‌های رنگی را بشمار، الگوها را کامل کن و عددها را مقایسه کن!",
    cardDesc: "شمارش تصویری تا ۲۰، الگوهای ساده و مقایسه عددها با علامت.",
    tag: "۳ بازی شاد",
    color: "m1",
    modes: [
      {
        key: "g1_count",
        icon: "🍎",
        title: "بشمار و بگو",
        desc: "روی شکل‌ها بزن تا بشماری و عدد درست را انتخاب کن.",
        color: "m1",
      },
      {
        key: "g1_compare",
        icon: "⚖️",
        title: "بزرگ‌تر، کوچک‌تر، مساوی",
        desc: "دو عدد را مقایسه کن و علامت درست را بینشان بگذار.",
        color: "m2",
      },
      {
        key: "g1_pattern",
        icon: "🧩",
        title: "الگوی عددی",
        desc: "ببین عددها چندتا چندتا زیاد می‌شوند و عدد بعدی را پیدا کن.",
        color: "m5",
      },
    ],
  },
  g1_addition: {
    grade: "1",
    icon: "➕",
    title: "سرزمین جمع",
    subtitle: "جمع با شکل، جمع تا ۲۰ و جای خالی ✨",
    desc: "دو دسته خوراکی را کنار هم بگذار و جمع زدن را با بازی یاد بگیر!",
    cardDesc: "جمع تصویری، چالش جمع تا ۲۰ و پیدا کردن عدد گمشده.",
    tag: "۳ بخش",
    color: "m2",
    modes: [
      {
        key: "g1_add_visual",
        icon: "🍓",
        title: "جمع تصویری",
        desc: "دو دسته شکل را با هم بشمار و جواب جمع را پیدا کن.",
        color: "m2",
      },
      {
        key: "g1_add_quiz",
        icon: "🏆",
        title: "چالش جمع",
        desc: "۱۰ سوال جمع شاد با عددهای ۱ تا ۲۰!",
        color: "m1",
      },
      {
        key: "g1_add_fill",
        icon: "✏️",
        title: "جای خالی جمع",
        desc: "عدد پنهان‌شده در جمع را پیدا کن!",
        color: "m6",
      },
    ],
  },
  g1_subtraction: {
    grade: "1",
    icon: "➖",
    title: "سرزمین تفریق",
    subtitle: "تفریق با خط زدن شکل‌ها و تمرین کم کردن ✨",
    desc: "شکل‌ها را بردار یا خط بزن و ببین چند تا باقی می‌ماند!",
    cardDesc: "تفریق تصویری با خط زدن، چالش تفریق و جای خالی.",
    tag: "۳ بخش",
    color: "m3",
    modes: [
      {
        key: "g1_sub_visual",
        icon: "🧁",
        title: "تفریق تصویری",
        desc: "روی شکل‌ها بزن تا خط بخورند و باقی‌مانده را بشمار.",
        color: "m3",
      },
      {
        key: "g1_sub_quiz",
        icon: "🌟",
        title: "چالش تفریق",
        desc: "۱۰ سوال کم کردن ساده و هیجان‌انگیز!",
        color: "m4",
      },
      {
        key: "g1_sub_fill",
        icon: "✏️",
        title: "جای خالی تفریق",
        desc: "عدد پنهان‌شده در تفریق را از بین گزینه‌ها پیدا کن.",
        color: "m6",
      },
    ],
  },
  g1_tens: {
    grade: "1",
    icon: "🧱",
    title: "ده‌تایی و یکی",
    subtitle: "آشنایی با عددهای دورقمی، دهگان و یکان ✨",
    desc: "بسته‌های ده‌تایی و یکی را بشمار و عددهای بزرگ‌تر را بشناس!",
    cardDesc: "ساختن عدد با بسته‌های ده‌تایی و تشخیص رقم دهگان و یکان.",
    tag: "۲ بخش",
    color: "m6",
    modes: [
      {
        key: "g1_tens_read",
        icon: "📦",
        title: "بسته‌های ده‌تایی",
        desc: "ببین چند دسته ده‌تایی و چند یکی داریم و عددش را بگو.",
        color: "m6",
      },
      {
        key: "g1_tens_place",
        icon: "🔢",
        title: "دهگان و یکان",
        desc: "در یک عدد دورقمی بگو رقم دهگان یا یکان چند است.",
        color: "m2",
      },
    ],
  },
  g1_shapes_clock: {
    grade: "1",
    icon: "🔺",
    title: "شکل‌ها و ساعت کامل",
    subtitle: "شناخت شکل‌های هندسی و خواندن ساعت‌های رند ✨",
    desc: "مربع، مثلث، دایره و مستطیل را بشناس و ساعت کامل را بخوان!",
    cardDesc: "تشخیص شکل‌های هندسی پایه و خواندن ساعت‌های کامل.",
    tag: "۲ بخش",
    color: "m4",
    modes: [
      {
        key: "g1_shapes",
        icon: "🎨",
        title: "شکل‌های هندسی",
        desc: "به شکل رنگی نگاه کن و اسم درستش را انتخاب کن.",
        color: "m3",
      },
      {
        key: "g1_clock_full",
        icon: "🕰️",
        title: "ساعت کامل",
        desc: "به عقربه‌های ساعت نگاه کن و بگو ساعت چند است.",
        color: "m4",
      },
    ],
  },
  g1_mixed: {
    grade: "1",
    icon: "🎯",
    title: "آزمونک مرور کل کتاب اول",
    subtitle: "ترکیبی از تمام فصل‌های ریاضی اول ✨",
    desc: "۱۰ سوال ترکیبی از شمارش، جمع، تفریق، ده‌تایی، شکل و ساعت!",
    cardDesc: "۱۰ سوال ترکیبی از تمام فصل‌های ریاضی اول ابتدایی با جایزه ستاره!",
    tag: "چالش جامع",
    color: "m5",
    modes: [],
  },
} satisfies Record<string, WorldConfig>;

export type WorldKey = keyof typeof WORLDS;

export const GRADES: Record<Grade, GradeMeta> = {
  "1": {
    key: "1",
    shortLabel: "اول",
    label: "کلاس اول",
    title: "شهر ریاضی اول",
    subtitle: "بازی و یادگیری ریاضی کلاس اول ✨",
    kickerSuffix: "ویژه پایه اول ابتدایی",
    heroTitleLine1: "به شهر جادویی",
    heroTitleLine2: "ریاضی اول خوش آمدی!",
    heroDesc:
      "شمارش، جمع، تفریق، ده‌تایی و یکی، شکل‌ها و ساعت کامل را با بازی یاد بگیر و ستاره جمع کن!",
    heroCta: "🎯 آزمونک مرور کل کتاب اول",
    sectionTitle: "🗺️ سرزمین‌های ریاضی اول",
    progressTitle: "قهرمان ریاضی اول",
    footer: "ساخته‌شده برای یادگیری شاد ریاضی پایه اول ابتدایی ✨ • مناسب خانه و کلاس",
    mixedWorldKey: "g1_mixed",
  },
  "3": {
    key: "3",
    shortLabel: "سوم",
    label: "کلاس سوم",
    title: "شهر ریاضی سوم",
    subtitle: "بازی و یادگیری ریاضی کلاس سوم ✨",
    kickerSuffix: "ویژه پایه سوم ابتدایی",
    heroTitleLine1: "به شهر جادویی",
    heroTitleLine2: "ریاضی سوم خوش آمدی!",
    heroDesc:
      "هر سرزمین را که دوست داری انتخاب کن، بازی کن، ستاره جمع کن و دوستان جدید میلو را آزاد کن!",
    heroCta: "🎯 آزمونک مرور کل کتاب",
    sectionTitle: "🗺️ سرزمین‌های ریاضی سوم",
    progressTitle: "قهرمان ریاضی سوم",
    footer: "ساخته‌شده برای یادگیری شاد ریاضی پایه سوم ابتدایی ✨ • مناسب خانه و کلاس",
    mixedWorldKey: "mixed",
  },
};

export const WORLD_KEYS_BY_GRADE: Record<Grade, WorldKey[]> = {
  "1": ["g1_counting", "g1_addition", "g1_subtraction", "g1_tens", "g1_shapes_clock", "g1_mixed"],
  "3": ["multiplication", "division", "fractions", "clock", "numbers", "mixed"],
};

export const DEFAULT_WORLD: WorldKey = "multiplication";

export function defaultWorldForGrade(grade: Grade): WorldKey {
  return grade === "1" ? "g1_counting" : DEFAULT_WORLD;
}

export function isGrade(value: string | null | undefined): value is Grade {
  return value === "1" || value === "3";
}

export function normalizeGrade(value: string | null | undefined): Grade {
  return isGrade(value) ? value : DEFAULT_GRADE;
}

export function readGrade(): Grade {
  return normalizeGrade(readStorage(STORAGE_KEYS.grade));
}

export function writeGrade(grade: Grade): void {
  writeStorage(STORAGE_KEYS.grade, grade);
}

export function isWorldKey(value: string | null | undefined): value is WorldKey {
  return !!value && Object.hasOwn(WORLDS, value);
}

export function normalizeWorldKey(
  value: string | null | undefined,
  grade: Grade = DEFAULT_GRADE,
): WorldKey {
  return isWorldKey(value) ? value : defaultWorldForGrade(grade);
}

export function isMixedWorldKey(worldKey: WorldKey): boolean {
  return worldKey === "mixed" || worldKey === "g1_mixed";
}

export function findMode(worldKey: WorldKey, modeKey: string): WorldMode | undefined {
  return WORLDS[worldKey].modes.find((m) => m.key === modeKey);
}
