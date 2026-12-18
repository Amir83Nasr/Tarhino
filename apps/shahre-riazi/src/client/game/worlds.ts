// ── WORLD CONFIG ───────────────────────────────────────────

export type WorldMode = {
  key: string;
  icon: string;
  title: string;
  desc: string;
  color: string;
};

export type WorldConfig = {
  icon: string;
  title: string;
  subtitle: string;
  desc: string;
  modes: WorldMode[];
};

export const WORLDS = {
  multiplication: {
    icon: "✖️",
    title: "سرزمین ضرب",
    subtitle: "تمرین شاد جدول ضرب و چالش‌های سرعتی ✨",
    desc: "یکی از ۴ بازی سرزمین ضرب را انتخاب کن و ستاره بگیر!",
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
    icon: "➗",
    title: "سرزمین تقسیم",
    subtitle: "تقسیم عادلانه و رابطه با ضرب ✨",
    desc: "خوراکی‌ها را عادلانه تقسیم کن و رابطه‌اش با ضرب را یاد بگیر!",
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
    icon: "🍕",
    title: "سرزمین کسرها",
    subtitle: "بازی با پیتزا، شکل‌ها و مقایسه کسرها ✨",
    desc: "کسرها را با رنگ کردن و دیدن شکل‌ها به سادگی یاد بگیر!",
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
    icon: "⏰",
    title: "سرزمین ساعت و زمان",
    subtitle: "خواندن ساعت عقربه‌ای و ۲۴ ساعته ✨",
    desc: "از ساعت‌های عقربه‌ای و بعدازظهر و شب رمزگشایی کن!",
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
    icon: "🔢",
    title: "الگوها و عددهای چهاررقمی",
    subtitle: "ارزش مکانی، الگوها و مقایسه عددها ✨",
    desc: "با عددهای بزرگ تا هزارگان و الگوهای جالب بازی کن!",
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
    icon: "🎯",
    title: "آزمونک مرور کل کتاب",
    subtitle: "ترکیبی از تمام فصل‌های ریاضی سوم ✨",
    desc: "۱۰ سوال ترکیبی از ضرب، تقسیم، کسر، ساعت و الگوها!",
    modes: [],
  },
} satisfies Record<string, WorldConfig>;

export type WorldKey = keyof typeof WORLDS;

export const DEFAULT_WORLD: WorldKey = "multiplication";

export function isWorldKey(value: string | null | undefined): value is WorldKey {
  return !!value && Object.hasOwn(WORLDS, value);
}

export function normalizeWorldKey(value: string | null | undefined): WorldKey {
  return isWorldKey(value) ? value : DEFAULT_WORLD;
}

export function findMode(worldKey: WorldKey, modeKey: string): WorldMode | undefined {
  return WORLDS[worldKey].modes.find((m) => m.key === modeKey);
}
