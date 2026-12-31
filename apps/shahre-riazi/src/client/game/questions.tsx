// ── QUESTION GENERATION ────────────────────────────────────

import type { ReactNode } from "react";

import { fa, timeFa } from "./format";

export type VisualTheme = { icon: string; name: string };

export const VISUAL_THEMES: VisualTheme[] = [
  { icon: "🍎", name: "سیب" },
  { icon: "⭐", name: "ستاره" },
  { icon: "🧁", name: "کاپ‌کیک" },
  { icon: "🍓", name: "توت‌فرنگی" },
  { icon: "🎈", name: "بادکنک" },
  { icon: "🐠", name: "ماهی" },
  { icon: "🌸", name: "گل" },
  { icon: "🍬", name: "آبنبات" },
];

export const PRAISES = [
  "آفرین! عالی بود! 🌸✨",
  "صد آفرین، دانشمند کوچک! 🧠🌟",
  "آفرین! درست گفتی! ⭐",
  "هزار آفرین به این هوش! 🌈",
  "عالی بود! خیلی باهوشی! 🦊💜",
  "درستِ درست! فوق‌العاده بود! ⭐",
];

export const TEXT_QUESTION_MODES = new Set([
  "frac_read",
  "frac_paint",
  "clock_read",
  "clock_24",
  "clock_elapsed",
  "num_place",
  "g1_count",
  "g1_tens_read",
  "g1_tens_place",
  "g1_shapes",
  "g1_clock_full",
]);

export type ShapeKind = "circle" | "triangle" | "square" | "rectangle";

export const SHAPES: { kind: ShapeKind; name: string; color: string }[] = [
  { kind: "circle", name: "دایره", color: "var(--theme-pie-a)" },
  { kind: "triangle", name: "مثلث", color: "var(--theme-pie-c)" },
  { kind: "square", name: "مربع", color: "var(--theme-pie-b)" },
  { kind: "rectangle", name: "مستطیل", color: "var(--theme-pie-d)" },
];

export function fracStack(n: number, d: number): ReactNode {
  return (
    <span className="frac-stack" dir="ltr">
      <span className="frac-num">{fa(n)}</span>
      <span className="frac-den">{fa(d)}</span>
    </span>
  );
}

export type QuestionOption = {
  val: number | string;
  label: ReactNode;
};

type QuestionBase = {
  ans: number | string;
  subtext: string;
  options: QuestionOption[];
};

export type Question =
  | (QuestionBase & {
      mode: "mul_visual";
      a: number;
      b: number;
      theme: VisualTheme;
    })
  | (QuestionBase & {
      mode: "mul_challenge" | "mul_speed" | "mul";
      a: number;
      b: number;
    })
  | (QuestionBase & {
      mode: "mul_fill";
      a: number;
      b: number;
      prod: number;
      hideSecond: boolean;
    })
  | (QuestionBase & {
      mode: "div_visual";
      dividend: number;
      divisor: number;
      quotient: number;
      icon: string;
    })
  | (QuestionBase & {
      mode: "div_family";
      a: number;
      b: number;
      prod: number;
      shown: number;
    })
  | (QuestionBase & {
      mode: "div_quiz";
      a: number;
      b: number;
      prod: number;
    })
  | (QuestionBase & {
      mode: "frac_read";
      num: number;
      den: number;
      color: string;
    })
  | (QuestionBase & {
      mode: "frac_paint";
      num: number;
      den: number;
    })
  | (QuestionBase & {
      mode: "frac_compare";
      n1: number;
      d1: number;
      n2: number;
      d2: number;
    })
  | (QuestionBase & {
      mode: "clock_read";
      h: number;
      min: number;
    })
  | (QuestionBase & {
      mode: "clock_24";
      h: number;
      min: number;
      isAfternoon: boolean;
      periodText: string;
    })
  | (QuestionBase & {
      mode: "clock_elapsed";
      h1: number;
      m1: number;
      h2: number;
      m2: number;
    })
  | (QuestionBase & {
      mode: "num_pattern";
      seq: number[];
    })
  | (QuestionBase & {
      mode: "num_compare";
      a: number;
      b: number;
    })
  | (QuestionBase & {
      mode: "num_place";
      placeParts: string[];
      full?: undefined;
      targetName?: undefined;
    })
  | (QuestionBase & {
      mode: "num_place";
      placeParts?: undefined;
      full: number;
      targetName: string;
    })
  | (QuestionBase & {
      mode: "g1_count";
      count: number;
      theme: VisualTheme;
    })
  | (QuestionBase & {
      mode: "g1_compare";
      a: number;
      b: number;
    })
  | (QuestionBase & {
      mode: "g1_pattern";
      seq: number[];
    })
  | (QuestionBase & {
      mode: "g1_add_visual";
      a: number;
      b: number;
      theme: VisualTheme;
    })
  | (QuestionBase & {
      mode: "g1_add_quiz";
      a: number;
      b: number;
    })
  | (QuestionBase & {
      mode: "g1_add_fill";
      a: number;
      b: number;
      sum: number;
      hideSecond: boolean;
    })
  | (QuestionBase & {
      mode: "g1_sub_visual";
      a: number;
      b: number;
      theme: VisualTheme;
    })
  | (QuestionBase & {
      mode: "g1_sub_quiz";
      a: number;
      b: number;
    })
  | (QuestionBase & {
      mode: "g1_sub_fill";
      a: number;
      b: number;
      diff: number;
      hideSecond: boolean;
    })
  | (QuestionBase & {
      mode: "g1_tens_read";
      tens: number;
      ones: number;
      full: number;
    })
  | (QuestionBase & {
      mode: "g1_tens_place";
      full: number;
      tens: number;
      ones: number;
      targetName: "دهگان" | "یکان";
    })
  | (QuestionBase & {
      mode: "g1_shapes";
      shape: ShapeKind;
      color: string;
    })
  | (QuestionBase & {
      mode: "g1_clock_full";
      h: number;
    });

export function rand(a: number, b: number): number {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

export function pickPraise(): string {
  return PRAISES[rand(0, PRAISES.length - 1)] ?? "آفرین!";
}

function pickVisualTheme(previousIdx: number): { theme: VisualTheme; idx: number } {
  let idx = rand(0, VISUAL_THEMES.length - 1);
  if (idx === previousIdx) idx = (idx + 1) % VISUAL_THEMES.length;
  return { theme: VISUAL_THEMES[idx] ?? VISUAL_THEMES[0]!, idx };
}

function uniqueNumOptions(ans: number, min: number, max: number, step = 1): number[] {
  const values = new Set([ans]);
  let guard = 0;
  while (values.size < 4 && guard < 80) {
    guard++;
    const delta = rand(-4, 4) * step;
    const val = ans + delta;
    if (val >= min && val <= max && val !== ans) values.add(val);
  }
  for (let v = min; values.size < 4 && v <= max; v += step) values.add(v);
  return [...values].sort(() => Math.random() - 0.5);
}

function compareLabels(): ReactNode[] {
  return [
    <>
      <span dir="ltr">&gt;</span>
      <span className="cmp-sub">چپ بزرگ‌تر</span>
    </>,
    <>
      <span dir="ltr">=</span>
      <span className="cmp-sub">مساوی</span>
    </>,
    <>
      <span dir="ltr">&lt;</span>
      <span className="cmp-sub">راست بزرگ‌تر</span>
    </>,
  ];
}

function compareOptions(): QuestionOption[] {
  const labels = compareLabels();
  const values = [">", "=", "<"];
  return values.map((val, i) => ({ val, label: labels[i] }));
}

export function makeWorldQuestion(mode: string, previousVisualThemeIdx = -1): Question {
  if (mode === "mul_visual") {
    const a = rand(2, 5);
    const b = rand(2, 6);
    const prod = a * b;
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    return {
      mode: "mul_visual",
      a,
      b,
      theme,
      ans: prod,
      subtext: `هر دسته ${fa(b)} ${theme.name} دارد؛ روی دسته‌ها بزن تا بشماری!`,
      options: uniqueNumOptions(prod, Math.max(2, prod - 10), prod + 10).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "mul_fill") {
    const a = rand(2, 10);
    const b = rand(2, 10);
    const prod = a * b;
    const hideSecond = Math.random() < 0.5;
    const ans = hideSecond ? b : a;
    return {
      mode: "mul_fill",
      a,
      b,
      prod,
      hideSecond,
      ans,
      subtext: "عدد پنهان‌شده را از بین گزینه‌ها انتخاب کن!",
      options: uniqueNumOptions(ans, 1, 12).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "mul_challenge" || mode === "mul_speed" || mode === "mul") {
    const a = rand(2, 10);
    const b = rand(2, 10);
    const prod = a * b;
    return {
      mode: "mul_challenge",
      a,
      b,
      ans: prod,
      subtext: mode === "mul_speed" ? "سریع‌ترین جوابت را بزن!" : "جواب درست ضرب را انتخاب کن.",
      options: uniqueNumOptions(prod, Math.max(4, prod - 12), prod + 12).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "div_visual") {
    const divisor = rand(2, 5);
    const quotient = rand(2, 5);
    const dividend = divisor * quotient;
    const icons = ["🍎", "🍓", "🧁", "🍬", "🌟"];
    const icon = icons[rand(0, icons.length - 1)] ?? "🍎";
    return {
      mode: "div_visual",
      dividend,
      divisor,
      quotient,
      icon,
      ans: quotient,
      subtext: `${fa(dividend)} ${icon} را بین ${fa(divisor)} سبد مساوی تقسیم کن؛ روی سبدها بزن تا پخش شود!`,
      options: uniqueNumOptions(quotient, 1, 9).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "div_family") {
    const a = rand(2, 9);
    const b = rand(2, 9);
    const prod = a * b;
    const askB = Math.random() < 0.5;
    const shown = askB ? a : b;
    const ans = askB ? b : a;
    return {
      mode: "div_family",
      a,
      b,
      prod,
      shown,
      ans,
      subtext: "از روی ضرب بالا، جواب تقسیم را پیدا کن!",
      options: uniqueNumOptions(ans, 2, 10).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "div_quiz") {
    const a = rand(2, 10);
    const b = rand(2, 10);
    const prod = a * b;
    return {
      mode: "div_quiz",
      a,
      b,
      prod,
      ans: b,
      subtext: "جواب درست تقسیم را انتخاب کن.",
      options: uniqueNumOptions(b, 2, 12).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "frac_read") {
    const den = rand(2, 8);
    const num = rand(1, den - 1);
    const colors = [
      "var(--theme-pie-a)",
      "var(--theme-pie-b)",
      "var(--theme-pie-c)",
      "var(--theme-pie-d)",
    ];
    const color = colors[rand(0, colors.length - 1)] ?? colors[0]!;
    const ansKey = `${num}/${den}`;
    const opts = [{ val: ansKey, n: num, d: den }];
    let guard = 0;
    while (opts.length < 4 && guard < 80) {
      guard++;
      const d2 = rand(2, 8);
      const n2 = rand(1, d2 - 1);
      const key = `${n2}/${d2}`;
      if (!opts.some((o) => o.val === key)) opts.push({ val: key, n: n2, d: d2 });
    }
    return {
      mode: "frac_read",
      num,
      den,
      color,
      ans: ansKey,
      subtext: "تعداد قسمت‌های رنگی در صورت و کل قسمت‌ها در مخرج است.",
      options: opts
        .sort(() => Math.random() - 0.5)
        .map((o) => ({ val: o.val, label: fracStack(o.n, o.d) })),
    };
  }

  if (mode === "frac_paint") {
    const den = rand(3, 8);
    const num = rand(1, den - 1);
    return {
      mode: "frac_paint",
      num,
      den,
      ans: num,
      subtext: `از ${fa(den)} تکه، دقیقاً ${fa(num)} تکه را با لمس کردن رنگ کن!`,
      options: [],
    };
  }

  if (mode === "frac_compare") {
    const sameDen = Math.random() < 0.65;
    let n1: number;
    let d1: number;
    let n2: number;
    let d2: number;
    if (sameDen) {
      d1 = rand(3, 8);
      d2 = d1;
      n1 = rand(1, d1 - 1);
      n2 = rand(1, d2 - 1);
      while (n2 === n1 && Math.random() < 0.7) n2 = rand(1, d2 - 1);
    } else {
      n1 = 1;
      n2 = 1;
      d1 = rand(2, 6);
      d2 = rand(2, 6);
    }
    const v1 = n1 / d1;
    const v2 = n2 / d2;
    const ans = Math.abs(v1 - v2) < 1e-6 ? "=" : v1 > v2 ? ">" : "<";
    return {
      mode: "frac_compare",
      n1,
      d1,
      n2,
      d2,
      ans,
      subtext: "شکل هر دو کسر را ببین و علامت درست را انتخاب کن.",
      options: compareOptions(),
    };
  }

  if (mode === "clock_read") {
    const h = rand(1, 12);
    const mins = [0, 15, 30, 45, 5, 10, 20, 25, 35, 40, 50, 55];
    const min = mins[rand(0, mins.length - 1)] ?? 0;
    const ans = timeFa(h, min);
    const values = new Set([ans]);
    let guard = 0;
    while (values.size < 4 && guard < 60) {
      guard++;
      const h2 = ((h - 1 + rand(-2, 2) + 12) % 12) + 1;
      const m2 = mins[rand(0, 3)] ?? 0;
      values.add(timeFa(h2, m2));
    }
    return {
      mode: "clock_read",
      h,
      min,
      ans,
      subtext: "عقربه کوچک ساعت‌شمار و عقربه صورتی دقیقه‌شمار است.",
      options: [...values]
        .sort(() => Math.random() - 0.5)
        .map((v) => ({ val: v, label: <span dir="ltr">{v}</span> })),
    };
  }

  if (mode === "clock_24") {
    const h12 = rand(1, 11);
    const isAfternoon = Math.random() < 0.75;
    const min = [0, 30][rand(0, 1)] ?? 0;
    const h24 = isAfternoon ? h12 + 12 : h12;
    const ans = timeFa(h24, min);
    const periodText = isAfternoon ? (h12 >= 7 ? "شب 🌙" : "بعدازظهر ☀️") : "صبح 🌅";
    const values = new Set([ans, timeFa(h12, min), timeFa(((h12 + 11) % 12) + 13, min)]);
    while (values.size < 4) values.add(timeFa(rand(13, 23), min));
    return {
      mode: "clock_24",
      h: h12,
      min,
      isAfternoon,
      periodText,
      ans,
      subtext: "در زمان بعدازظهر و شب، ۱۲ ساعت به ساعت اضافه می‌شود!",
      options: [...values]
        .sort(() => Math.random() - 0.5)
        .map((v) => ({ val: v, label: <span dir="ltr">{v}</span> })),
    };
  }

  if (mode === "clock_elapsed") {
    const h1 = rand(1, 10);
    const m1 = [0, 15, 30][rand(0, 2)] ?? 0;
    const diff = [15, 30, 45, 60][rand(0, 3)] ?? 15;
    const totalM = h1 * 60 + m1 + diff;
    const h2 = Math.floor(totalM / 60);
    const m2 = totalM % 60;
    return {
      mode: "clock_elapsed",
      h1,
      m1,
      h2,
      m2,
      ans: diff,
      subtext: `از ساعت ${timeFa(h1, m1)} تا ${timeFa(h2, m2)} را مقایسه کن.`,
      options: [15, 30, 45, 60].map((v) => ({ val: v, label: `${fa(v)} دقیقه` })),
    };
  }

  if (mode === "num_pattern") {
    const steps = [3, 4, 5, 10, 25, 50, 100, 1000];
    const step = steps[rand(0, steps.length - 1)] ?? 5;
    const start = step >= 100 ? rand(1, 4) * step : rand(10, 60);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = seq[3]!;
    return {
      mode: "num_pattern",
      seq,
      ans,
      subtext: "ببین عددها چندتا چندتا زیاد می‌شوند!",
      options: uniqueNumOptions(
        ans,
        Math.max(1, ans - step * 3),
        ans + step * 3,
        Math.max(1, Math.min(step, 50)),
      ).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "num_compare") {
    const a = rand(1200, 9800);
    let b = a + rand(-350, 350);
    if (Math.random() < 0.15) b = a;
    if (b < 1000) b = a + 200;
    const ans = a === b ? "=" : a > b ? ">" : "<";
    return {
      mode: "num_compare",
      a,
      b,
      ans,
      subtext: "اول رقم هزارگان و بعد صدگان را مقایسه کن!",
      options: compareOptions(),
    };
  }

  // ── GRADE 1 GENERATORS ──────────────────────────────────
  if (mode === "g1_count") {
    const count = rand(2, 15);
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    return {
      mode: "g1_count",
      count,
      theme,
      ans: count,
      subtext: `روی هر ${theme.name} بزن تا با هم بشماریم!`,
      options: uniqueNumOptions(count, 1, 20).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_compare") {
    const a = rand(1, 20);
    let b = a + rand(-6, 6);
    if (Math.random() < 0.18) b = a;
    if (b < 1) b = a + rand(1, 5);
    if (b > 20) b = Math.max(1, a - rand(1, 5));
    const ans = a === b ? "=" : a > b ? ">" : "<";
    return {
      mode: "g1_compare",
      a,
      b,
      ans,
      subtext: "کدام عدد بزرگ‌تر است؟ علامت درست را انتخاب کن!",
      options: compareOptions(),
    };
  }

  if (mode === "g1_pattern") {
    const steps = [1, 2, 5, 10];
    const step = steps[rand(0, steps.length - 1)] ?? 1;
    const start = step === 10 ? rand(1, 5) * 10 : step === 5 ? rand(1, 6) * 5 : rand(1, 10);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = seq[3]!;
    return {
      mode: "g1_pattern",
      seq,
      ans,
      subtext: `ببین عددها چندتا چندتا زیاد می‌شوند!`,
      options: uniqueNumOptions(
        ans,
        Math.max(1, ans - step * 3),
        ans + step * 3,
        step === 10 ? 10 : step === 5 ? 5 : 1,
      ).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_add_visual") {
    const a = rand(1, 7);
    const b = rand(1, 7);
    const sum = a + b;
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    return {
      mode: "g1_add_visual",
      a,
      b,
      theme,
      ans: sum,
      subtext: `${fa(a)} ${theme.name} و ${fa(b)} ${theme.name} روی هم چند تا می‌شوند؟`,
      options: uniqueNumOptions(sum, Math.max(2, sum - 4), Math.min(20, sum + 5)).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "g1_add_quiz") {
    const a = rand(1, 10);
    const b = rand(1, 10);
    const sum = a + b;
    return {
      mode: "g1_add_quiz",
      a,
      b,
      ans: sum,
      subtext: "جواب درست جمع را انتخاب کن!",
      options: uniqueNumOptions(sum, Math.max(2, sum - 5), Math.min(25, sum + 5)).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "g1_add_fill") {
    const a = rand(1, 9);
    const b = rand(1, 9);
    const sum = a + b;
    const hideSecond = Math.random() < 0.5;
    const ans = hideSecond ? b : a;
    return {
      mode: "g1_add_fill",
      a,
      b,
      sum,
      hideSecond,
      ans,
      subtext: "چه عددی را در جای خالی بگذاریم؟",
      options: uniqueNumOptions(ans, 0, Math.max(10, sum)).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_sub_visual") {
    const a = rand(4, 12);
    const b = rand(1, a - 1);
    const diff = a - b;
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    return {
      mode: "g1_sub_visual",
      a,
      b,
      theme,
      ans: diff,
      subtext: `از ${fa(a)} ${theme.name}، ${fa(b)} تا را خط بزن و باقی‌مانده را بشمار!`,
      options: uniqueNumOptions(diff, 0, a).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_sub_quiz") {
    const a = rand(3, 18);
    const b = rand(1, Math.min(10, a));
    const diff = a - b;
    return {
      mode: "g1_sub_quiz",
      a,
      b,
      ans: diff,
      subtext: "جواب درست تفریق را انتخاب کن!",
      options: uniqueNumOptions(diff, 0, Math.max(10, a)).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_sub_fill") {
    const a = rand(4, 12);
    const b = rand(1, a - 1);
    const diff = a - b;
    const hideSecond = Math.random() < 0.7;
    const ans = hideSecond ? b : a;
    return {
      mode: "g1_sub_fill",
      a,
      b,
      diff,
      hideSecond,
      ans,
      subtext: "عدد پنهان‌شده در تفریق را پیدا کن!",
      options: uniqueNumOptions(ans, 1, Math.max(12, a + 2)).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_tens_read") {
    const tens = rand(1, 5);
    const ones = rand(1, 9);
    const full = tens * 10 + ones;
    const wrongs = new Set([full]);
    wrongs.add(ones * 10 + tens);
    if (tens < 9) wrongs.add((tens + 1) * 10 + ones);
    if (tens > 1) wrongs.add((tens - 1) * 10 + ones);
    while (wrongs.size < 4) wrongs.add(rand(11, 69));
    return {
      mode: "g1_tens_read",
      tens,
      ones,
      full,
      ans: full,
      subtext: `هر بسته یک ده‌تایی است؛ ده‌تایی‌ها و یکی‌ها را با هم حساب کن!`,
      options: [...wrongs].sort(() => Math.random() - 0.5).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_tens_place") {
    const tens = rand(1, 9);
    let ones = rand(0, 9);
    if (ones === tens) ones = (ones + 1) % 10;
    const full = tens * 10 + ones;
    const askTens = Math.random() < 0.5;
    const targetName = askTens ? "دهگان" : "یکان";
    const ans = askTens ? tens : ones;
    return {
      mode: "g1_tens_place",
      full,
      tens,
      ones,
      targetName,
      ans,
      subtext: "از راست به چپ: یکان، دهگان.",
      options: uniqueNumOptions(ans, 0, 9).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_shapes") {
    const target = SHAPES[rand(0, SHAPES.length - 1)] ?? SHAPES[0]!;
    return {
      mode: "g1_shapes",
      shape: target.kind,
      color: target.color,
      ans: target.name,
      subtext: "به گوشه‌ها و ضلع‌های شکل نگاه کن و اسمش را بگو!",
      options: [...SHAPES]
        .sort(() => Math.random() - 0.5)
        .map((s) => ({ val: s.name, label: s.name })),
    };
  }

  if (mode === "g1_clock_full") {
    const h = rand(1, 12);
    const ans = `ساعت ${fa(h)}`;
    const values = new Set([ans]);
    let guard = 0;
    while (values.size < 4 && guard < 40) {
      guard++;
      const h2 = ((h - 1 + rand(-3, 3) + 12) % 12) + 1;
      values.add(`ساعت ${fa(h2)}`);
    }
    return {
      mode: "g1_clock_full",
      h,
      ans,
      subtext: "وقتی عقربه بزرگ روی ۱۲ است، عقربه کوچک ساعت را نشان می‌دهد!",
      options: [...values].sort(() => Math.random() - 0.5).map((v) => ({ val: v, label: v })),
    };
  }

  const th = rand(1, 8);
  const hu = rand(1, 9);
  const te = rand(1, 9);
  const on = rand(1, 9);
  const full = th * 1000 + hu * 100 + te * 10 + on;
  if (Math.random() < 0.55) {
    const wrongs = new Set([full]);
    wrongs.add(hu * 1000 + th * 100 + te * 10 + on);
    wrongs.add(th * 1000 + hu * 100 + on * 10 + te);
    wrongs.add(th * 1000 + te * 100 + hu * 10 + on);
    while (wrongs.size < 4) wrongs.add(full + rand(-2, 2) * 100);
    return {
      mode: "num_place",
      placeParts: [`${fa(th)} هزارتایی`, `${fa(hu)} صدتایی`, `${fa(te)} ده‌تایی`, `${fa(on)} یکی`],
      ans: full,
      subtext: "مرتبه‌های عدد را کنار هم بگذار.",
      options: [...wrongs].sort(() => Math.random() - 0.5).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  const places = [
    { name: "هزارگان", val: th },
    { name: "صدگان", val: hu },
    { name: "دهگان", val: te },
    { name: "یکان", val: on },
  ];
  const target = places[rand(0, 3)] ?? places[0]!;
  const distinctDigits = new Set([th, hu, te, on]).size === 4;
  return {
    mode: "num_place",
    full,
    targetName: target.name,
    ans: target.val,
    subtext: "از راست به چپ: یکان، دهگان، صدگان، هزارگان.",
    options: distinctDigits
      ? [th, hu, te, on].sort(() => Math.random() - 0.5).map((v) => ({ val: v, label: fa(v) }))
      : uniqueNumOptions(target.val, 1, 9).map((v) => ({ val: v, label: fa(v) })),
  };
}

const MIX_POOL = [
  "mul_challenge",
  "mul_fill",
  "div_quiz",
  "div_family",
  "frac_read",
  "frac_compare",
  "clock_read",
  "clock_24",
  "num_pattern",
  "num_place",
];

const G1_MIX_POOL = [
  "g1_count",
  "g1_compare",
  "g1_pattern",
  "g1_add_visual",
  "g1_add_quiz",
  "g1_sub_visual",
  "g1_sub_quiz",
  "g1_tens_read",
  "g1_shapes",
  "g1_clock_full",
];

const VISUAL_THEME_MODES = new Set(["mul_visual", "g1_count", "g1_add_visual", "g1_sub_visual"]);

export function buildWorldQuestions(mode: string): Question[] {
  if (mode === "mixed") {
    return MIX_POOL.map((kind) => makeWorldQuestion(kind));
  }
  if (mode === "g1_mixed") {
    return G1_MIX_POOL.map((kind) => makeWorldQuestion(kind));
  }
  const count = mode === "mul_speed" ? 120 : 10;
  const questions: Question[] = [];
  let previousVisualThemeIdx = -1;
  for (let i = 0; i < count; i++) {
    const question = makeWorldQuestion(mode, previousVisualThemeIdx);
    if (VISUAL_THEME_MODES.has(question.mode) && "theme" in question) {
      previousVisualThemeIdx = VISUAL_THEMES.findIndex((t) => t.icon === question.theme.icon);
    }
    questions.push(question);
  }
  return questions;
}

export function isTextQuestion(question: Question): boolean {
  return TEXT_QUESTION_MODES.has(question.mode);
}
