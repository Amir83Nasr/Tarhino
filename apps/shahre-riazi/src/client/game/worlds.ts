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
    subtitle: "تمرین شاد جدول ضرب، ضرب در ۱۰ و ۱۰۰ و چالش سرعت ✨",
    desc: "یکی از ۶ بازی سرزمین ضرب را انتخاب کن و ستاره بگیر!",
    cardDesc: "مأموریت قهرمانی، جدول ضرب، ضرب تصویری، جای خالی، سرعت و ضرب در ۱۰ و ۱۰۰!",
    tag: "۶ بازی شاد",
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
      {
        key: "mul_speed",
        icon: "⚡",
        title: "چالش سرعت رعدوبرق",
        desc: "۶۰ ثانیه وقت داری! تا می‌توانی سریع جواب بده و رکورد بزن!",
        color: "m5",
      },
      {
        key: "mul_ten_hundred",
        icon: "🚀",
        title: "ضرب در ۱۰ و ۱۰۰",
        desc: "راز اضافه کردن صفرها را یاد بگیر و سریع جواب بده!",
        color: "m4",
      },
    ],
  },
  division: {
    grade: "3",
    icon: "➗",
    title: "سرزمین تقسیم",
    subtitle: "تقسیم عادلانه، جای خالی و باقی‌مانده ✨",
    desc: "خوراکی‌ها را عادلانه تقسیم کن و باقی‌مانده‌ی تقسیم را هم کشف کن!",
    cardDesc: "تقسیم تصویری، رابطه با ضرب، جای خالی و تقسیم با باقی‌مانده.",
    tag: "۵ بخش",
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
      {
        key: "div_fill",
        icon: "✏️",
        title: "جای خالی تقسیم",
        desc: "عدد گمشده‌ی تقسیم را پیدا کن و معما را حل کن!",
        color: "m6",
      },
      {
        key: "div_remainder",
        icon: "🧺",
        title: "تقسیم با باقی‌مانده",
        desc: "ببین بعد از تقسیم مساوی، چند تا باقی می‌ماند!",
        color: "m3",
      },
    ],
  },
  fractions: {
    grade: "3",
    icon: "🍕",
    title: "سرزمین کسرها",
    subtitle: "بازی با پیتزا، مقایسه، جمع، تفریق و کسرهای مساوی ✨",
    desc: "کسرها را با رنگ کردن، مقایسه، جمع، تفریق و کسر مساوی یاد بگیر!",
    cardDesc: "تشخیص کسر، رنگ‌آمیزی، مقایسه، جمع، تفریق هم‌مخرج و کسرهای مساوی!",
    tag: "۶ بخش",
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
      {
        key: "frac_add",
        icon: "➕",
        title: "جمع کسرهای هم‌مخرج",
        desc: "دو کسر با مخرج یکسان را با هم جمع کن!",
        color: "m4",
      },
      {
        key: "frac_sub",
        icon: "➖",
        title: "تفریق کسرهای هم‌مخرج",
        desc: "صورت کسر دوم را از کسر اول کم کن!",
        color: "m6",
      },
      {
        key: "frac_equiv",
        icon: "🟰",
        title: "کسرهای مساوی",
        desc: "صورت یا عدد گمشده را طوری پیدا کن که دو کسر مساوی شوند!",
        color: "m5",
      },
    ],
  },
  clock: {
    grade: "3",
    icon: "⏰",
    title: "سرزمین ساعت و زمان",
    subtitle: "ساعت عقربه‌ای، ۲۴ ساعته، محاسبه‌ی زمان و تقویم ✨",
    desc: "از ساعت‌های عقربه‌ای، بعدازظهر، زمان گذشته و ماه‌های سال رمزگشایی کن!",
    cardDesc: "ساعت عقربه‌ای، ۲۴ ساعته، زمان گذشته، چند دقیقه بعد و تقویم.",
    tag: "۵ بخش",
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
      {
        key: "clock_add",
        icon: "⏩",
        title: "چند دقیقه بعد؟",
        desc: "به ساعت نگاه کن و حدس بزن بعد از گذشت زمان ساعت چند است!",
        color: "m2",
      },
      {
        key: "clock_cal",
        icon: "📅",
        title: "تقویم و ماه‌های سال",
        desc: "روزهای ماه، فصل‌ها و هفته‌ها را سریع و شاد تمرین کن!",
        color: "m5",
      },
    ],
  },
  numbers: {
    grade: "3",
    icon: "🔢",
    title: "الگوها و عددهای چهاررقمی",
    subtitle: "ارزش مکانی، الگوها، تقریب و محاسبه‌ی ذهنی ✨",
    desc: "با عددهای بزرگ تا هزارگان، تقریب و الگوهای جالب بازی کن!",
    cardDesc: "الگوهای عددی، مقایسه، ارزش مکانی، تقریب و جمع و تفریق ذهنی.",
    tag: "۵ بخش",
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
      {
        key: "num_round",
        icon: "🎯",
        title: "تقریب عددها",
        desc: "عدد را به نزدیک‌ترین ده‌تایی یا صدتایی گرد کن!",
        color: "m3",
      },
      {
        key: "num_add_sub",
        icon: "🧮",
        title: "جمع و تفریق ذهنی",
        desc: "عددهای دورقمی و سه‌رقمی را در ذهنت سریع حساب کن!",
        color: "m1",
      },
    ],
  },
  geometry: {
    grade: "3",
    icon: "📐",
    title: "سرزمین هندسه و اندازه‌گیری",
    subtitle: "محیط، مساحت، زاویه، تقارن و تبدیل واحد طول ✨",
    desc: "دور شکل‌ها را اندازه بگیر، زاویه‌ها و خط تقارن را بشناس و واحدها را تبدیل کن!",
    cardDesc: "محیط، مساحت، زاویه‌ی تند و راست و باز، خط تقارن و واحد طول.",
    tag: "۵ بخش",
    color: "m1",
    modes: [
      {
        key: "geo_perimeter",
        icon: "📏",
        title: "محیط شکل‌ها",
        desc: "اندازه‌ی دور تا دور مربع، مستطیل و مثلث را پیدا کن!",
        color: "m2",
      },
      {
        key: "geo_area",
        icon: "⬛",
        title: "مساحت شکل‌ها",
        desc: "تعداد مربع‌های داخل مستطیل یا مربع را حساب کن!",
        color: "m4",
      },
      {
        key: "geo_length",
        icon: "📐",
        title: "تبدیل واحد طول",
        desc: "متر، سانتی‌متر و میلی‌متر را به هم تبدیل کن!",
        color: "m3",
      },
      {
        key: "geo_angle",
        icon: "∠",
        title: "تشخیص زاویه",
        desc: "بگو این زاویه تند است، راست است یا باز!",
        color: "m6",
      },
      {
        key: "geo_symmetry",
        icon: "🦋",
        title: "خط تقارن شکل‌ها",
        desc: "ببین هر شکل چند محور تقارن دارد!",
        color: "m5",
      },
    ],
  },
  data_money: {
    grade: "3",
    icon: "📊",
    title: "پول، وزن و آمار",
    subtitle: "فروشگاه ریاضی، تبدیل وزن و خواندن نمودار ستونی ✨",
    desc: "در فروشگاه خرید کن، واحدهای وزن و ظرفیت را بشناس و نمودارها را بخوان!",
    cardDesc: "جمع خرید و بقیه‌ی پول، کیلوگرم و گرم و نمودار ستونی.",
    tag: "۳ بخش",
    color: "m3",
    modes: [
      {
        key: "money_shop",
        icon: "🛒",
        title: "فروشگاه ریاضی",
        desc: "قیمت خریدها را جمع بزن یا بقیه‌ی پولت را حساب کن!",
        color: "m2",
      },
      {
        key: "mass_convert",
        icon: "⚖️",
        title: "وزن و ظرفیت",
        desc: "کیلوگرم به گرم و لیتر به میلی‌لیتر را تبدیل کن!",
        color: "m4",
      },
      {
        key: "chart_read",
        icon: "📊",
        title: "نمودار ستونی",
        desc: "به ستون‌های رنگی نگاه کن و سوال نمودار را جواب بده!",
        color: "m1",
      },
    ],
  },
  g3_lab: {
    grade: "3",
    icon: "🧪",
    title: "آزمایشگاه خلاقیت",
    subtitle: "بازی‌های لمسی، حافظه، ترازوی جادویی و ساعت‌ساز ✨",
    desc: "اینجا فقط گزینه نمی‌زنی؛ کارت جفت کن، ترازو را متعادل کن، ساعت بساز و شکل رنگ کن!",
    cardDesc: "حافظه ضرب، ترازوی جادویی، ساعت‌ساز کوچک و معمار مساحت!",
    tag: "۴ بازی لمسی",
    color: "m6",
    modes: [
      {
        key: "g3_match_pairs",
        icon: "🃏",
        title: "حافظه و جفت‌سازی ضرب",
        desc: "کارت‌های ضرب را با جواب درستشان جفت کن و صفحه را سبز کن!",
        color: "m1",
      },
      {
        key: "g3_balance_scale",
        icon: "⚖️",
        title: "ترازوی جادویی",
        desc: "وزنه‌ها را طوری تنظیم کن که دو کفه‌ی ترازو کاملاً هم‌تراز شوند!",
        color: "m2",
      },
      {
        key: "g3_clock_builder",
        icon: "🕰️",
        title: "ساعت‌ساز کوچک",
        desc: "عقربه‌های ساعت را بچرخان و روی ساعت خواسته‌شده تنظیم کن!",
        color: "m4",
      },
      {
        key: "g3_area_builder",
        icon: "🧱",
        title: "معمار مساحت",
        desc: "روی شبکه‌ی مربعی دقیقاً به اندازه‌ی مساحت خواسته‌شده خانه رنگ کن!",
        color: "m3",
      },
    ],
  },
  mixed: {
    grade: "3",
    icon: "🎯",
    title: "آزمونک مرور کل کتاب",
    subtitle: "ترکیبی از تمام فصل‌های ریاضی سوم ✨",
    desc: "۱۵ سوال ترکیبی از ضرب، تقسیم، کسر، ساعت، عددها، هندسه، پول و آمار!",
    cardDesc: "۱۵ سوال ترکیبی از همه‌ی فصل‌های ریاضی سوم برای آمادگی کامل!",
    tag: "چالش جامع",
    color: "m5",
    modes: [],
  },

  // ── GRADE 1 WORLDS ───────────────────────────────────────
  g1_counting: {
    grade: "1",
    icon: "🎈",
    title: "شمارش و مقایسه عددها",
    subtitle: "شمارش شکل‌ها، الگوها، قبل و بعد و زوج و فرد ✨",
    desc: "شکل‌های رنگی را بشمار، الگوها را کامل کن و زوج یا فرد بودن را پیدا کن!",
    cardDesc: "شمارش تصویری، الگوهای ساده، مقایسه، قبل و بعد و زوج یا فرد.",
    tag: "۵ بازی شاد",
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
      {
        key: "g1_before_after",
        icon: "↔️",
        title: "قبل و بعد عددها",
        desc: "بگو درست قبل یا بعد از یک عدد چه عددی می‌آید!",
        color: "m4",
      },
      {
        key: "g1_odd_even",
        icon: "🎭",
        title: "زوج یا فرد؟",
        desc: "شکل‌ها را دوتا دوتا جفت کن و ببین تکی می‌ماند یا نه!",
        color: "m3",
      },
    ],
  },
  g1_addition: {
    grade: "1",
    icon: "➕",
    title: "سرزمین جمع",
    subtitle: "جمع با شکل، محور اعداد، جای خالی و جمع سه‌تایی ✨",
    desc: "دسته‌ها را کنار هم بگذار یا روی محور بپر و جمع زدن را یاد بگیر!",
    cardDesc: "جمع تصویری، چالش جمع تا ۲۰، جای خالی، جمع سه‌تایی و پرش روی محور.",
    tag: "۵ بخش",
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
      {
        key: "g1_add_three",
        icon: "🎲",
        title: "جمع سه‌تایی",
        desc: "سه عدد کوچک را پشت سر هم جمع بزن!",
        color: "m3",
      },
      {
        key: "g1_numline_add",
        icon: "🐸",
        title: "پرش جلو روی محور",
        desc: "با قورباغه روی محور اعداد جلو بپر و جواب را پیدا کن!",
        color: "m4",
      },
    ],
  },
  g1_subtraction: {
    grade: "1",
    icon: "➖",
    title: "سرزمین تفریق",
    subtitle: "تفریق با خط زدن، محور اعداد و دوستی‌های عدد ۱۰ ✨",
    desc: "شکل‌ها را خط بزن، روی محور عقب بپر و دوستی‌های عدد ۱۰ را یاد بگیر!",
    cardDesc: "تفریق تصویری، چالش تفریق، جای خالی، دوستی‌های ۱۰ و پرش عقب روی محور.",
    tag: "۵ بخش",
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
      {
        key: "g1_sub_ten",
        icon: "🔟",
        title: "دوستی‌های عدد ۱۰",
        desc: "ببین چند تا دیگر لازم است تا به ۱۰ برسیم یا از ۱۰ کم کنیم!",
        color: "m2",
      },
      {
        key: "g1_numline_sub",
        icon: "🐰",
        title: "پرش عقب روی محور",
        desc: "با خرگوش روی محور اعداد عقب بپر و عدد مقصد را پیدا کن!",
        color: "m5",
      },
    ],
  },
  g1_tens: {
    grade: "1",
    icon: "🧱",
    title: "ده‌تایی و یکی",
    subtitle: "عددهای دورقمی، دهگان، یکان، مقایسه و جمع ده‌تایی‌ها ✨",
    desc: "بسته‌های ده‌تایی و یکی را بشمار و با عددهای دورقمی بازی کن!",
    cardDesc: "بسته‌های ده‌تایی، دهگان و یکان، مقایسه و جمع و تفریق ده‌تایی‌ها.",
    tag: "۴ بخش",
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
      {
        key: "g1_tens_compare",
        icon: "⚖️",
        title: "مقایسه عددهای دورقمی",
        desc: "اول دهگان را نگاه کن و بگو کدام عدد بزرگ‌تر است!",
        color: "m1",
      },
      {
        key: "g1_tens_add_sub",
        icon: "🧮",
        title: "جمع و تفریق ده‌تایی‌ها",
        desc: "بسته‌های ده‌تایی را با هم جمع کن یا از هم کم کن!",
        color: "m3",
      },
    ],
  },
  g1_shapes_clock: {
    grade: "1",
    icon: "🔺",
    title: "شکل‌ها و ساعت",
    subtitle: "شناخت شکل‌ها، ضلع و گوشه، الگوی شکلی و ساعت ✨",
    desc: "شکل‌ها و الگوهای رنگی را بشناس و ساعت کامل و نیم را بخوان!",
    cardDesc: "شکل‌های هندسی، ضلع و گوشه، الگوی شکلی و ساعت کامل و نیم.",
    tag: "۵ بخش",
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
        key: "g1_shapes_sides",
        icon: "📐",
        title: "ضلع و گوشه‌ی شکل‌ها",
        desc: "ببین هر شکل هندسی چند تا ضلع یا گوشه دارد!",
        color: "m1",
      },
      {
        key: "g1_clock_full",
        icon: "🕰️",
        title: "ساعت کامل",
        desc: "به عقربه‌های ساعت نگاه کن و بگو ساعت چند است.",
        color: "m4",
      },
      {
        key: "g1_clock_half",
        icon: "🕧",
        title: "ساعت و نیم",
        desc: "وقتی عقربه بزرگ روی ۶ است، ساعت چند و نیم است؟",
        color: "m5",
      },
      {
        key: "g1_shape_pattern",
        icon: "🔁",
        title: "الگوی شکلی",
        desc: "ببین شکل‌ها چطور تکرار می‌شوند و شکل بعدی را پیدا کن!",
        color: "m2",
      },
    ],
  },
  g1_measure: {
    grade: "1",
    icon: "🌈",
    title: "ترتیب، بینابین و دو برابر",
    subtitle: "عدد وسط، بزرگ‌ترین و کوچک‌ترین و جمع دو برابر ✨",
    desc: "عدد بین دو عدد را پیدا کن، بزرگ‌ترین را بچین و دو برابر کردن را تمرین کن!",
    cardDesc: "پیدا کردن عدد وسط، انتخاب بزرگ‌ترین/کوچک‌ترین و جمع عدد با خودش.",
    tag: "۳ بخش",
    color: "m2",
    modes: [
      {
        key: "g1_between",
        icon: "🎯",
        title: "عددِ بین دو عدد",
        desc: "بگو کدام عدد دقیقاً بین دو عدد داده‌شده قرار دارد!",
        color: "m3",
      },
      {
        key: "g1_order_pick",
        icon: "🏅",
        title: "بزرگ‌ترین و کوچک‌ترین",
        desc: "از بین ۴ عدد، بزرگ‌ترین یا کوچک‌ترین را پیدا کن!",
        color: "m4",
      },
      {
        key: "g1_doubles",
        icon: "👯",
        title: "جمع دو برابر",
        desc: "جمع یک عدد با خودش را سریع و شاد یاد بگیر!",
        color: "m6",
      },
    ],
  },
  g1_stories: {
    grade: "1",
    icon: "📖",
    title: "داستان، چوب‌خط و نمودار",
    subtitle: "مسئله‌های داستانی، چوب‌خط، نمودار تصویری و طول ✨",
    desc: "داستان‌های ریاضی حل کن، چوب‌خط بشمار، نمودار بخوان و طول اندازه بگیر!",
    cardDesc: "مسئله‌های داستانی، چوب‌خط، نمودار تصویری و اندازه‌گیری طول.",
    tag: "۴ بخش",
    color: "m3",
    modes: [
      {
        key: "g1_story",
        icon: "📖",
        title: "مسئله‌های داستانی",
        desc: "داستان کوتاه را بخوان و جواب جمع یا تفریق را پیدا کن!",
        color: "m1",
      },
      {
        key: "g1_tally",
        icon: "🪵",
        title: "شمارش با چوب‌خط",
        desc: "دسته‌های ۵تایی چوب‌خط را بشمار و عددش را بگو!",
        color: "m2",
      },
      {
        key: "g1_graph",
        icon: "📊",
        title: "نمودار تصویری",
        desc: "به شکل‌های داخل نمودار نگاه کن و سوال را جواب بده!",
        color: "m4",
      },
      {
        key: "g1_measure_len",
        icon: "📏",
        title: "اندازه‌گیری طول",
        desc: "بشمار که مداد رنگی چند تا مربع واحد طول دارد!",
        color: "m6",
      },
    ],
  },
  g1_lab: {
    grade: "1",
    icon: "🎮",
    title: "کارگاه بازی و ساخت",
    subtitle: "بازی‌های لمسی، قطار اعداد، حافظه و ترازوی شاد ✨",
    desc: "کارت جفت کن، عدد بساز، قطار را به ترتیب بچین و ترازو را صاف کن!",
    cardDesc: "حافظه اعداد، سازنده‌ی ده، قطار مرتب‌سازی و ترازوی میوه‌ها!",
    tag: "۴ بازی لمسی",
    color: "m6",
    modes: [
      {
        key: "g1_match_pairs",
        icon: "🃏",
        title: "حافظه و جفت‌سازی",
        desc: "کارت‌های شکل یا جمع را با عدد درستشان جفت کن!",
        color: "m1",
      },
      {
        key: "g1_ten_builder",
        icon: "🔟",
        title: "سازنده‌ی عددها",
        desc: "با لمس خانه‌های خالی، دقیقاً عدد خواسته‌شده را بساز!",
        color: "m3",
      },
      {
        key: "g1_order_sort",
        icon: "🚂",
        title: "قطار مرتب‌سازی",
        desc: "واگن‌ها را به ترتیب از کوچک به بزرگ (یا برعکس) به قطار وصل کن!",
        color: "m4",
      },
      {
        key: "g1_balance_g1",
        icon: "⚖️",
        title: "ترازوی میوه و عدد",
        desc: "میوه اضافه یا کم کن تا هر دو کفه‌ی ترازو برابر شوند!",
        color: "m2",
      },
    ],
  },
  g1_mixed: {
    grade: "1",
    icon: "🎯",
    title: "آزمونک مرور کل کتاب اول",
    subtitle: "ترکیبی از تمام فصل‌های ریاضی اول ✨",
    desc: "۱۵ سوال ترکیبی از شمارش، جمع، تفریق، ده‌تایی، شکل، ساعت، داستان و نمودار!",
    cardDesc: "۱۵ سوال ترکیبی از تمام فصل‌های ریاضی اول ابتدایی با جایزه ستاره!",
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
    title: "شهر ریاضی",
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
    title: "شهر ریاضی",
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
  "1": [
    "g1_counting",
    "g1_addition",
    "g1_subtraction",
    "g1_tens",
    "g1_shapes_clock",
    "g1_measure",
    "g1_stories",
    "g1_lab",
    "g1_mixed",
  ],
  "3": [
    "multiplication",
    "division",
    "fractions",
    "clock",
    "numbers",
    "geometry",
    "data_money",
    "g3_lab",
    "mixed",
  ],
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
