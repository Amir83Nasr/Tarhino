// ── QUESTION GENERATION ────────────────────────────────────

import type { ReactNode } from "react";

import { type EffectiveDifficulty, resolveOptionCount } from "./difficulty";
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
  "frac_add",
  "frac_sub",
  "frac_equiv",
  "clock_read",
  "clock_24",
  "clock_elapsed",
  "clock_add",
  "clock_cal",
  "num_place",
  "num_round",
  "div_remainder",
  "geo_perimeter",
  "geo_area",
  "geo_length",
  "geo_angle",
  "geo_symmetry",
  "money_shop",
  "mass_convert",
  "chart_read",
  "g1_count",
  "g1_before_after",
  "g1_odd_even",
  "g1_tens_read",
  "g1_tens_place",
  "g1_shapes",
  "g1_shapes_sides",
  "g1_shape_pattern",
  "g1_clock_full",
  "g1_clock_half",
  "g1_between",
  "g1_order_pick",
  "g1_story",
  "g1_tally",
  "g1_graph",
  "g1_measure_len",
  "g3_match_pairs",
  "g3_balance_scale",
  "g3_clock_builder",
  "g3_area_builder",
  "g1_match_pairs",
  "g1_ten_builder",
  "g1_order_sort",
  "g1_balance_g1",
]);

export const INTERACTIVE_MODES = new Set([
  "frac_paint",
  "g3_match_pairs",
  "g3_balance_scale",
  "g3_clock_builder",
  "g3_area_builder",
  "g1_match_pairs",
  "g1_ten_builder",
  "g1_order_sort",
  "g1_balance_g1",
]);

export type MatchPair = {
  id: string;
  left: string;
  right: string;
  leftLtr?: boolean;
};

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
      mode: "div_fill";
      a: number;
      b: number;
      prod: number;
      hideDivisor: boolean;
    })
  | (QuestionBase & {
      mode: "div_remainder";
      dividend: number;
      divisor: number;
      quotient: number;
      remainder: number;
      icon: string;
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
      mode: "frac_add";
      n1: number;
      n2: number;
      den: number;
    })
  | (QuestionBase & {
      mode: "frac_equiv";
      n1: number;
      d1: number;
      n2: number;
      d2: number;
      hideNumerator: boolean;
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
      mode: "clock_add";
      h1: number;
      m1: number;
      diff: number;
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
      mode: "num_round";
      value: number;
      unit: 10 | 100;
    })
  | (QuestionBase & {
      mode: "num_add_sub";
      a: number;
      b: number;
      op: "+" | "−";
    })
  | (QuestionBase & {
      mode: "geo_perimeter";
      shape: "square" | "rectangle" | "triangle";
      sides: number[];
      unit: string;
    })
  | (QuestionBase & {
      mode: "geo_area";
      rows: number;
      cols: number;
    })
  | (QuestionBase & {
      mode: "geo_length";
      value: number;
      fromUnit: "متر" | "سانتی‌متر";
      toUnit: "سانتی‌متر" | "میلی‌متر";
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
    })
  | (QuestionBase & {
      mode: "g1_clock_half";
      h: number;
    })
  | (QuestionBase & {
      mode: "g1_before_after";
      base: number;
      kind: "before" | "after";
    })
  | (QuestionBase & {
      mode: "g1_add_three";
      a: number;
      b: number;
      c: number;
    })
  | (QuestionBase & {
      mode: "g1_sub_ten";
      a: number;
      askMissing: boolean;
    })
  | (QuestionBase & {
      mode: "g1_tens_compare";
      a: number;
      b: number;
    })
  | (QuestionBase & {
      mode: "g1_shapes_sides";
      shape: ShapeKind;
      color: string;
      shapeName: string;
      target: "ضلع" | "گوشه";
    })
  | (QuestionBase & {
      mode: "g1_between";
      low: number;
      high: number;
    })
  | (QuestionBase & {
      mode: "g1_order_pick";
      numbers: number[];
      kind: "max" | "min";
    })
  | (QuestionBase & {
      mode: "g1_doubles";
      n: number;
    })
  | (QuestionBase & {
      mode: "mul_ten_hundred";
      a: number;
      factor: 10 | 100 | 1000;
    })
  | (QuestionBase & {
      mode: "frac_sub";
      n1: number;
      n2: number;
      den: number;
    })
  | (QuestionBase & {
      mode: "clock_cal";
      promptText: string;
    })
  | (QuestionBase & {
      mode: "geo_angle";
      kind: "acute" | "right" | "obtuse";
      deg: number;
    })
  | (QuestionBase & {
      mode: "geo_symmetry";
      shape: "square" | "rectangle" | "eq_triangle" | "iso_triangle" | "diamond";
      shapeName: string;
      axes: number;
    })
  | (QuestionBase & {
      mode: "money_shop";
      kind: "sum" | "change";
      items: { icon: string; name: string; price: number }[];
      paid?: number;
    })
  | (QuestionBase & {
      mode: "mass_convert";
      value: number;
      fromUnit: "کیلوگرم" | "لیتر";
      toUnit: "گرم" | "میلی‌لیتر";
      icon: string;
    })
  | (QuestionBase & {
      mode: "chart_read";
      bars: { label: string; icon: string; value: number; color: string }[];
      promptText: string;
    })
  | (QuestionBase & {
      mode: "g1_odd_even";
      count: number;
      theme: VisualTheme;
    })
  | (QuestionBase & {
      mode: "g1_numline_add";
      start: number;
      jump: number;
      maxVal: number;
    })
  | (QuestionBase & {
      mode: "g1_numline_sub";
      start: number;
      jump: number;
      maxVal: number;
    })
  | (QuestionBase & {
      mode: "g1_tens_add_sub";
      aTens: number;
      bTens: number;
      op: "+" | "−";
    })
  | (QuestionBase & {
      mode: "g1_shape_pattern";
      seq: string[];
    })
  | (QuestionBase & {
      mode: "g1_story";
      storyText: string;
      icon: string;
      a: number;
      b: number;
      op: "+" | "−";
    })
  | (QuestionBase & {
      mode: "g1_tally";
      count: number;
    })
  | (QuestionBase & {
      mode: "g1_graph";
      rows: { label: string; icon: string; count: number }[];
      promptText: string;
    })
  | (QuestionBase & {
      mode: "g1_measure_len";
      lengthUnits: number;
      color: string;
      itemName: string;
    })
  | (QuestionBase & {
      mode: "g3_match_pairs";
      pairs: MatchPair[];
    })
  | (QuestionBase & {
      mode: "g3_balance_scale";
      target: number;
      expr: string;
      initialRight: number;
      steps: number[];
    })
  | (QuestionBase & {
      mode: "g3_clock_builder";
      targetH: number;
      targetM: number;
      startH: number;
      startM: number;
    })
  | (QuestionBase & {
      mode: "g3_area_builder";
      targetArea: number;
      gridSize: number;
    })
  | (QuestionBase & {
      mode: "g1_match_pairs";
      pairs: MatchPair[];
    })
  | (QuestionBase & {
      mode: "g1_ten_builder";
      target: number;
      prefilled: number;
      frameSize: 10 | 20;
      icon: string;
    })
  | (QuestionBase & {
      mode: "g1_order_sort";
      numbers: number[];
      direction: "asc" | "desc";
    })
  | (QuestionBase & {
      mode: "g1_balance_g1";
      target: number;
      initialRight: number;
      icon: string;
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

function uniqueNumOptions(
  ans: number,
  min: number,
  max: number,
  step = 1,
  count = 4,
  tight = false,
): number[] {
  const values = new Set([ans]);
  const spread = tight ? 3 : 4;
  let guard = 0;
  while (values.size < count && guard < 120) {
    guard++;
    const delta = rand(-spread, spread) * step;
    const val = ans + delta;
    if (val >= min && val <= max && val !== ans) values.add(val);
  }
  for (let d = 1; values.size < count && d <= 20; d++) {
    if (ans + d * step <= max) values.add(ans + d * step);
    if (values.size < count && ans - d * step >= min) values.add(ans - d * step);
  }
  for (let v = min; values.size < count && v <= max; v += step) values.add(v);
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

export function makeWorldQuestion(
  mode: string,
  previousVisualThemeIdx = -1,
  difficulty: EffectiveDifficulty = "medium",
): Question {
  const isEasy = difficulty === "easy";
  const isHard = difficulty === "hard";
  const optCount = resolveOptionCount(difficulty);
  const numOpts = (ans: number, min: number, max: number, step = 1) =>
    uniqueNumOptions(ans, min, max, step, optCount, isHard);

  if (mode === "mul_visual") {
    const a = isEasy ? rand(2, 3) : isHard ? rand(3, 6) : rand(2, 5);
    const b = isEasy ? rand(2, 4) : isHard ? rand(3, 7) : rand(2, 6);
    const prod = a * b;
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    return {
      mode: "mul_visual",
      a,
      b,
      theme,
      ans: prod,
      subtext: `هر دسته ${fa(b)} ${theme.name} دارد؛ روی دسته‌ها بزن تا بشماری!`,
      options: numOpts(prod, Math.max(2, prod - 10), prod + 10).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "mul_fill") {
    const a = isEasy ? rand(2, 5) : isHard ? rand(4, 12) : rand(2, 10);
    const b = isEasy ? rand(2, 5) : isHard ? rand(4, 10) : rand(2, 10);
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
      options: numOpts(ans, 1, Math.max(12, ans + 3)).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "mul_challenge" || mode === "mul_speed" || mode === "mul") {
    const a = isEasy ? rand(2, 5) : isHard ? rand(4, 12) : rand(2, 10);
    const b = isEasy ? rand(2, 5) : isHard ? rand(4, 10) : rand(2, 10);
    const prod = a * b;
    return {
      mode: "mul_challenge",
      a,
      b,
      ans: prod,
      subtext: mode === "mul_speed" ? "سریع‌ترین جوابت را بزن!" : "جواب درست ضرب را انتخاب کن.",
      options: numOpts(prod, Math.max(4, prod - 12), prod + 12).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "div_visual") {
    const divisor = isEasy ? rand(2, 3) : isHard ? rand(3, 6) : rand(2, 5);
    const quotient = isEasy ? rand(2, 4) : isHard ? rand(3, 6) : rand(2, 5);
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
      options: numOpts(quotient, 1, 9).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "div_family") {
    const a = isEasy ? rand(2, 5) : isHard ? rand(4, 10) : rand(2, 9);
    const b = isEasy ? rand(2, 5) : isHard ? rand(4, 10) : rand(2, 9);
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
      options: numOpts(ans, 2, 10).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "div_quiz") {
    const a = isEasy ? rand(2, 5) : isHard ? rand(4, 10) : rand(2, 10);
    const b = isEasy ? rand(2, 5) : isHard ? rand(4, 10) : rand(2, 10);
    const prod = a * b;
    return {
      mode: "div_quiz",
      a,
      b,
      prod,
      ans: b,
      subtext: "جواب درست تقسیم را انتخاب کن.",
      options: numOpts(b, 2, 12).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "div_fill") {
    const a = isEasy ? rand(2, 5) : isHard ? rand(4, 10) : rand(2, 9);
    const b = isEasy ? rand(2, 5) : isHard ? rand(4, 10) : rand(2, 9);
    const prod = a * b;
    const hideDivisor = Math.random() < 0.6;
    const ans = hideDivisor ? a : prod;
    return {
      mode: "div_fill",
      a,
      b,
      prod,
      hideDivisor,
      ans,
      subtext: "عدد پنهان‌شده در تقسیم را پیدا کن!",
      options: hideDivisor
        ? numOpts(ans, 2, 10).map((v) => ({ val: v, label: fa(v) }))
        : (() => {
            const min = Math.max(a, ans - a * 3);
            const max = Math.max(ans + a * 3, min + a * 6);
            return numOpts(ans, min, max, a).map((v) => ({
              val: v,
              label: fa(v),
            }));
          })(),
    };
  }

  if (mode === "div_remainder") {
    const divisor = isEasy ? rand(3, 5) : isHard ? rand(6, 9) : rand(3, 7);
    const quotient = isEasy ? rand(2, 4) : isHard ? rand(3, 7) : rand(2, 6);
    const remainder = rand(1, divisor - 1);
    const dividend = divisor * quotient + remainder;
    const icons = ["🍎", "🍓", "🧁", "🍬", "⭐"];
    const icon = icons[rand(0, icons.length - 1)] ?? "🍎";
    return {
      mode: "div_remainder",
      dividend,
      divisor,
      quotient,
      remainder,
      icon,
      ans: remainder,
      subtext: `اول ${fa(dividend)} را به ${fa(divisor)} قسمت مساوی تقسیم کن و ببین چند تا اضافه می‌آید!`,
      options: numOpts(remainder, 0, Math.max(isHard ? 5 : 4, divisor - 1)).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "frac_read") {
    const den = isEasy ? rand(2, 6) : isHard ? rand(5, 10) : rand(2, 8);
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
    while (opts.length < optCount && guard < 120) {
      guard++;
      const d2 = rand(2, isHard ? 10 : 8);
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

  if (mode === "frac_add") {
    const den = isEasy ? rand(4, 6) : isHard ? rand(6, 12) : rand(4, 9);
    const n1 = rand(1, den - 2);
    const n2 = rand(1, den - n1);
    const sum = n1 + n2;
    const ansKey = `${sum}/${den}`;
    const nums = numOpts(sum, 1, den);
    const opts = nums.map((n) => ({
      val: `${n}/${den}`,
      label: fracStack(n, den),
    }));
    return {
      mode: "frac_add",
      n1,
      n2,
      den,
      ans: ansKey,
      subtext: "مخرج‌ها یکسان است؛ فقط صورت‌ها را با هم جمع کن!",
      options: opts,
    };
  }

  if (mode === "frac_equiv") {
    const bases: [number, number][] = [
      [1, 2],
      [1, 3],
      [2, 3],
      [1, 4],
      [3, 4],
      [1, 5],
      [2, 5],
    ];
    const [n1, d1] = bases[rand(0, bases.length - 1)] ?? [1, 2];
    const factor = isEasy ? 2 : isHard ? rand(3, 5) : rand(2, 4);
    const n2 = n1 * factor;
    const d2 = d1 * factor;
    const hideNumerator = Math.random() < 0.6;
    const ans = hideNumerator ? n2 : d2;
    return {
      mode: "frac_equiv",
      n1,
      d1,
      n2,
      d2,
      hideNumerator,
      ans,
      subtext: `صورت و مخرج را در ${fa(factor)} ضرب کن تا کسر مساوی ساخته شود!`,
      options: numOpts(ans, 1, Math.max(12, ans + 5)).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "clock_read") {
    const h = rand(1, 12);
    const mins = isEasy
      ? [0, 30]
      : isHard
        ? [5, 10, 15, 20, 25, 35, 40, 45, 50, 55]
        : [0, 15, 30, 45, 5, 10, 20, 25, 35, 40, 50, 55];
    const min = mins[rand(0, mins.length - 1)] ?? 0;
    const ans = timeFa(h, min);
    const values = new Set([ans]);
    let guard = 0;
    while (values.size < optCount && guard < 90) {
      guard++;
      const h2 = ((h - 1 + rand(-2, 2) + 12) % 12) + 1;
      const m2 = mins[rand(0, mins.length - 1)] ?? 0;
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
    const min = isEasy ? 0 : ([0, 30][rand(0, 1)] ?? 0);
    const h24 = isAfternoon ? h12 + 12 : h12;
    const ans = timeFa(h24, min);
    const periodText = isAfternoon ? (h12 >= 7 ? "شب 🌙" : "بعدازظهر ☀️") : "صبح 🌅";
    const values = new Set([ans, timeFa(h12, min), timeFa(((h12 + 11) % 12) + 13, min)]);
    while (values.size < optCount) values.add(timeFa(rand(13, 23), min));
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

  if (mode === "clock_add") {
    const h1 = rand(1, 10);
    const m1 = isEasy ? 0 : ([0, 15, 30, 45][rand(0, 3)] ?? 0);
    const diff = isEasy
      ? ([30, 60][rand(0, 1)] ?? 30)
      : isHard
        ? ([15, 25, 35, 45, 50, 75][rand(0, 5)] ?? 45)
        : ([15, 30, 45, 60][rand(0, 3)] ?? 30);
    const totalM = h1 * 60 + m1 + diff;
    const h2 = ((Math.floor(totalM / 60) - 1) % 12) + 1;
    const m2 = totalM % 60;
    const ans = timeFa(h2, m2);
    const values = new Set([ans]);
    let guard = 0;
    while (values.size < optCount && guard < 80) {
      guard++;
      const wrongTotal = h1 * 60 + m1 + diff + rand(-3, 3) * (isHard ? 5 : 15);
      if (wrongTotal === totalM || wrongTotal < 60) continue;
      const wh = ((Math.floor(wrongTotal / 60) - 1) % 12) + 1;
      const wm = wrongTotal % 60;
      values.add(timeFa(wh, wm));
    }
    while (values.size < optCount) values.add(timeFa(((h2 + values.size - 1) % 12) + 1, m2));
    return {
      mode: "clock_add",
      h1,
      m1,
      diff,
      h2,
      m2,
      ans,
      subtext: `از ساعت ${timeFa(h1, m1)} دقیقاً ${fa(diff)} دقیقه جلو برو!`,
      options: [...values]
        .sort(() => Math.random() - 0.5)
        .map((v) => ({ val: v, label: <span dir="ltr">{v}</span> })),
    };
  }

  if (mode === "num_pattern") {
    const steps = isEasy
      ? [2, 3, 5, 10]
      : isHard
        ? [7, 8, 9, 15, 25, 50, 125, 1000]
        : [3, 4, 5, 10, 25, 50, 100, 1000];
    const step = steps[rand(0, steps.length - 1)] ?? 5;
    const start = step >= 100 ? rand(1, 4) * step : rand(10, isHard ? 120 : 60);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = seq[3]!;
    return {
      mode: "num_pattern",
      seq,
      ans,
      subtext: "ببین عددها چندتا چندتا زیاد می‌شوند!",
      options: numOpts(
        ans,
        Math.max(1, ans - step * 4),
        ans + step * 4,
        Math.max(1, Math.min(step, 50)),
      ).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "num_compare") {
    const a = rand(1200, 9800);
    const delta = isEasy ? rand(-900, 900) : isHard ? rand(-30, 30) : rand(-350, 350);
    let b = a + delta;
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

  if (mode === "num_round") {
    const unit: 10 | 100 = isEasy ? 10 : Math.random() < 0.5 ? 10 : 100;
    const value = unit === 10 ? rand(12, 98) : rand(115, 895);
    const ans = Math.round(value / unit) * unit;
    return {
      mode: "num_round",
      value,
      unit,
      ans,
      subtext:
        unit === 10
          ? "اگر یکان ۵ یا بیشتر باشد، به ده‌تایی بالاتر گرد می‌کنیم!"
          : "اگر دهگان ۵ یا بیشتر باشد، به صدتایی بالاتر گرد می‌کنیم!",
      options: numOpts(ans, unit, unit === 10 ? 110 : 1000, unit).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "num_add_sub") {
    const isAdd = Math.random() < 0.5;
    if (isAdd) {
      const a = isEasy ? rand(40, 200) : isHard ? rand(250, 690) : rand(120, 490);
      const bChoices = isEasy
        ? [10, 20, 30, 50]
        : isHard
          ? [120, 140, 170, 230, 250, 280]
          : [10, 20, 30, 50, 100, 150, 200, 250];
      const b = bChoices[rand(0, bChoices.length - 1)] ?? 100;
      const ans = a + b;
      return {
        mode: "num_add_sub",
        a,
        b,
        op: "+",
        ans,
        subtext: "اول صدگان و بعد دهگان را در ذهنت جمع کن!",
        options: numOpts(ans, Math.max(10, ans - 80), ans + 80, 10).map((v) => ({
          val: v,
          label: fa(v),
        })),
      };
    }
    const a = isEasy ? rand(100, 300) : isHard ? rand(450, 980) : rand(250, 890);
    const bChoices = isEasy
      ? [10, 20, 30, 50]
      : isHard
        ? [130, 160, 180, 240, 270]
        : [20, 30, 50, 100, 120, 150, 200];
    const b = bChoices[rand(0, bChoices.length - 1)] ?? 100;
    const ans = a - b;
    return {
      mode: "num_add_sub",
      a,
      b,
      op: "−",
      ans,
      subtext: "عدد را قدم‌به‌قدم در ذهنت کم کن!",
      options: numOpts(ans, Math.max(10, ans - 80), ans + 80, 10).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "geo_perimeter") {
    const kinds = ["square", "rectangle", "triangle"] as const;
    const shape = kinds[rand(0, kinds.length - 1)] ?? "square";
    const sides =
      shape === "square"
        ? (() => {
            const s = rand(2, 10);
            return [s, s, s, s];
          })()
        : shape === "rectangle"
          ? (() => {
              const w = rand(3, 10);
              const h = rand(2, Math.max(2, w - 1));
              return [w, h, w, h];
            })()
          : (() => {
              const a = rand(3, 9);
              const b = rand(3, 9);
              const c = rand(Math.abs(a - b) + 2, a + b - 1);
              return [a, b, c];
            })();
    const ans = sides.reduce((sum, s) => sum + s, 0);
    return {
      mode: "geo_perimeter",
      shape,
      sides,
      unit: "سانتی‌متر",
      ans,
      subtext: "محیط یعنی مجموع اندازه‌ی همه‌ی ضلع‌های دور شکل!",
      options: numOpts(ans, Math.max(4, ans - 8), ans + 10).map((v) => ({
        val: v,
        label: `${fa(v)} سانتی‌متر`,
      })),
    };
  }

  if (mode === "geo_area") {
    const rows = rand(2, 5);
    const cols = rand(2, 6);
    const ans = rows * cols;
    return {
      mode: "geo_area",
      rows,
      cols,
      ans,
      subtext: "مساحت یعنی تعداد مربع‌های داخل شکل (سطر × ستون)!",
      options: numOpts(ans, Math.max(2, ans - 6), ans + 8).map((v) => ({
        val: v,
        label: `${fa(v)} واحد`,
      })),
    };
  }

  if (mode === "geo_length") {
    const isMeter = Math.random() < 0.55;
    const value = rand(2, 9);
    const fromUnit = isMeter ? "متر" : "سانتی‌متر";
    const toUnit = isMeter ? "سانتی‌متر" : "میلی‌متر";
    const factor = isMeter ? 100 : 10;
    const ans = value * factor;
    return {
      mode: "geo_length",
      value,
      fromUnit,
      toUnit,
      ans,
      subtext: isMeter
        ? "هر ۱ متر برابر ۱۰۰ سانتی‌متر است!"
        : "هر ۱ سانتی‌متر برابر ۱۰ میلی‌متر است!",
      options: numOpts(ans, factor, Math.max(factor * 12, ans + factor * 4), factor).map((v) => ({
        val: v,
        label: `${fa(v)} ${toUnit}`,
      })),
    };
  }

  // ── GRADE 1 GENERATORS ──────────────────────────────────
  if (mode === "g1_count") {
    const count = isEasy ? rand(2, 9) : isHard ? rand(8, 18) : rand(2, 15);
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    return {
      mode: "g1_count",
      count,
      theme,
      ans: count,
      subtext: `روی هر ${theme.name} بزن تا با هم بشماریم!`,
      options: numOpts(count, 1, 20).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_compare") {
    const maxN = isEasy ? 10 : isHard ? 50 : 20;
    const a = rand(1, maxN);
    const span = isHard ? 3 : 6;
    let b = a + rand(-span, span);
    if (Math.random() < 0.18) b = a;
    if (b < 1) b = a + rand(1, Math.min(5, maxN - a));
    if (b > maxN) b = Math.max(1, a - rand(1, Math.min(5, a - 1)));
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
    const steps = isEasy ? [1, 2] : isHard ? [2, 3, 4, 5, 10] : [1, 2, 5, 10];
    const step = steps[rand(0, steps.length - 1)] ?? 1;
    const start = step === 10 ? rand(1, 5) * 10 : step === 5 ? rand(1, 6) * 5 : rand(1, 10);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = seq[3]!;
    return {
      mode: "g1_pattern",
      seq,
      ans,
      subtext: `ببین عددها چندتا چندتا زیاد می‌شوند!`,
      options: numOpts(
        ans,
        Math.max(1, ans - step * 4),
        ans + step * 4,
        step === 10 ? 10 : step === 5 ? 5 : 1,
      ).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_add_visual") {
    const a = isEasy ? rand(1, 4) : isHard ? rand(4, 9) : rand(1, 7);
    const b = isEasy ? rand(1, 4) : isHard ? rand(4, 9) : rand(1, 7);
    const sum = a + b;
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    return {
      mode: "g1_add_visual",
      a,
      b,
      theme,
      ans: sum,
      subtext: `${fa(a)} ${theme.name} و ${fa(b)} ${theme.name} روی هم چند تا می‌شوند؟`,
      options: numOpts(sum, Math.max(2, sum - 4), Math.min(24, sum + 5)).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "g1_add_quiz") {
    const a = isEasy ? rand(1, 5) : isHard ? rand(6, 15) : rand(1, 10);
    const b = isEasy ? rand(1, 5) : isHard ? rand(5, 14) : rand(1, 10);
    const sum = a + b;
    return {
      mode: "g1_add_quiz",
      a,
      b,
      ans: sum,
      subtext: "جواب درست جمع را انتخاب کن!",
      options: numOpts(sum, Math.max(2, sum - 5), Math.min(32, sum + 5)).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "g1_add_fill") {
    const a = isEasy ? rand(1, 5) : isHard ? rand(4, 12) : rand(1, 9);
    const b = isEasy ? rand(1, 5) : isHard ? rand(4, 12) : rand(1, 9);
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
      options: numOpts(ans, 0, Math.max(12, sum)).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_sub_visual") {
    const a = isEasy ? rand(3, 8) : isHard ? rand(7, 14) : rand(4, 12);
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
      options: numOpts(diff, 0, Math.max(a, 6)).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_sub_quiz") {
    const a = isEasy ? rand(3, 10) : isHard ? rand(11, 24) : rand(3, 18);
    const b = rand(1, Math.min(isHard ? 12 : 10, a - 1));
    const diff = a - b;
    return {
      mode: "g1_sub_quiz",
      a,
      b,
      ans: diff,
      subtext: "جواب درست تفریق را انتخاب کن!",
      options: numOpts(diff, 0, Math.max(12, a)).map((v) => ({ val: v, label: fa(v) })),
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
      options: numOpts(ans, 1, Math.max(12, a + 2)).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_tens_read") {
    const tens = isEasy ? rand(1, 3) : isHard ? rand(3, 7) : rand(1, 5);
    const ones = rand(1, 9);
    const full = tens * 10 + ones;
    const wrongs = new Set([full]);
    wrongs.add(ones * 10 + tens);
    if (tens < 9) wrongs.add((tens + 1) * 10 + ones);
    if (tens > 1) wrongs.add((tens - 1) * 10 + ones);
    while (wrongs.size < optCount) wrongs.add(rand(11, 89));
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
      options: numOpts(ans, 0, 9).map((v) => ({ val: v, label: fa(v) })),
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
    while (values.size < optCount && guard < 80) {
      guard++;
      const h2 = ((h - 1 + rand(-4, 4) + 12) % 12) + 1;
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

  if (mode === "g1_clock_half") {
    const h = rand(1, 12);
    const ans = `${fa(h)} و نیم`;
    const values = new Set([ans]);
    let guard = 0;
    while (values.size < optCount && guard < 80) {
      guard++;
      const h2 = ((h - 1 + rand(-4, 4) + 12) % 12) + 1;
      values.add(`${fa(h2)} و نیم`);
    }
    return {
      mode: "g1_clock_half",
      h,
      ans,
      subtext: "وقتی عقربه بزرگ روی ۶ است، ساعت نیم است!",
      options: [...values].sort(() => Math.random() - 0.5).map((v) => ({ val: v, label: v })),
    };
  }

  if (mode === "g1_before_after") {
    const kind: "before" | "after" = Math.random() < 0.5 ? "before" : "after";
    const base = kind === "before" ? rand(2, 20) : rand(1, 19);
    const ans = kind === "before" ? base - 1 : base + 1;
    return {
      mode: "g1_before_after",
      base,
      kind,
      ans,
      subtext: kind === "before" ? "یک عدد از آن عقب‌تر برو!" : "یک عدد از آن جلوتر برو!",
      options: numOpts(ans, 0, 22).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_add_three") {
    const a = rand(1, 6);
    const b = rand(1, 6);
    const c = rand(1, Math.max(1, 18 - a - b));
    const ans = a + b + c;
    return {
      mode: "g1_add_three",
      a,
      b,
      c,
      ans,
      subtext: "اول دو عدد را با هم جمع کن، بعد عدد سوم را اضافه کن!",
      options: numOpts(ans, Math.max(3, ans - 4), Math.max(8, Math.min(22, ans + 4))).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "g1_sub_ten") {
    const a = rand(1, 9);
    const askMissing = Math.random() < 0.5;
    const ans = 10 - a;
    return {
      mode: "g1_sub_ten",
      a,
      askMissing,
      ans,
      subtext: "عددهایی که با هم ۱۰ می‌شوند دوستان ده هستند!",
      options: numOpts(ans, 0, 10).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_tens_compare") {
    const a = rand(12, 95);
    let b = a + rand(-25, 25);
    if (Math.random() < 0.15) b = a;
    if (b < 10) b = a + 11;
    if (b > 99) b = a - 11;
    const ans = a === b ? "=" : a > b ? ">" : "<";
    return {
      mode: "g1_tens_compare",
      a,
      b,
      ans,
      subtext: "اول دهگان و بعد یکان را مقایسه کن!",
      options: compareOptions(),
    };
  }

  if (mode === "g1_shapes_sides") {
    const meta: Record<ShapeKind, { sides: number; corners: number }> = {
      circle: { sides: 0, corners: 0 },
      triangle: { sides: 3, corners: 3 },
      square: { sides: 4, corners: 4 },
      rectangle: { sides: 4, corners: 4 },
    };
    const shapeInfo = SHAPES[rand(0, SHAPES.length - 1)] ?? SHAPES[1]!;
    const target: "ضلع" | "گوشه" = Math.random() < 0.5 ? "ضلع" : "گوشه";
    const ans = target === "ضلع" ? meta[shapeInfo.kind].sides : meta[shapeInfo.kind].corners;
    return {
      mode: "g1_shapes_sides",
      shape: shapeInfo.kind,
      color: shapeInfo.color,
      shapeName: shapeInfo.name,
      target,
      ans,
      subtext:
        shapeInfo.kind === "circle"
          ? "دایره لبه‌ی گرد دارد و ضلع یا گوشه‌ی صاف ندارد!"
          : `دور تا دور ${shapeInfo.name} را بشمار!`,
      options: [0, 3, 4, 5].map((v) => ({ val: v, label: `${fa(v)} تا` })),
    };
  }

  if (mode === "g1_between") {
    const low = rand(1, 18);
    const high = low + 2;
    const ans = low + 1;
    return {
      mode: "g1_between",
      low,
      high,
      ans,
      subtext: `چه عددی درست وسطِ ${fa(low)} و ${fa(high)} است؟`,
      options: numOpts(ans, 0, 22).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_order_pick") {
    const nums = new Set<number>();
    while (nums.size < 4) nums.add(rand(1, 30));
    const numbers = [...nums];
    const kind: "max" | "min" = Math.random() < 0.5 ? "max" : "min";
    const ans = kind === "max" ? Math.max(...numbers) : Math.min(...numbers);
    return {
      mode: "g1_order_pick",
      numbers,
      kind,
      ans,
      subtext: "همه‌ی عددها را با دقت مقایسه کن!",
      options: numbers.map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_doubles") {
    const n = rand(1, 10);
    const ans = n + n;
    return {
      mode: "g1_doubles",
      n,
      ans,
      subtext: `وقتی ${fa(n)} با خودش جمع شود، چند می‌شود؟`,
      options: numOpts(ans, 2, 22).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  // ── NEW GRADE 3 GENERATORS ──────────────────────────────
  if (mode === "mul_ten_hundred") {
    const factors: (10 | 100 | 1000)[] = [10, 100, 1000];
    const factor = factors[rand(0, factors.length - 1)] ?? 10;
    const a = factor === 1000 ? rand(2, 9) : factor === 100 ? rand(2, 9) : rand(2, 25);
    const ans = a * factor;
    return {
      mode: "mul_ten_hundred",
      a,
      factor,
      ans,
      subtext:
        factor === 10
          ? "یک صفر جلوی عدد بگذار!"
          : factor === 100
            ? "دو صفر جلوی عدد بگذار!"
            : "سه صفر جلوی عدد بگذار!",
      options: numOpts(ans, factor, Math.max(ans + factor * 4, factor * 6), factor).map((v) => ({
        val: v,
        label: fa(v),
      })),
    };
  }

  if (mode === "frac_sub") {
    const den = isEasy ? rand(4, 6) : isHard ? rand(6, 12) : rand(4, 9);
    const n1 = rand(2, den);
    const n2 = rand(1, n1 - 1);
    const diff = n1 - n2;
    const ansKey = `${diff}/${den}`;
    const nums = numOpts(diff, 1, den);
    return {
      mode: "frac_sub",
      n1,
      n2,
      den,
      ans: ansKey,
      subtext: "مخرج‌ها یکسان است؛ فقط صورت‌ها را از هم کم کن!",
      options: nums.map((n) => ({
        val: `${n}/${den}`,
        label: fracStack(n, den),
      })),
    };
  }

  if (mode === "clock_cal") {
    const pool: { promptText: string; ans: string; opts: string[]; subtext: string }[] = [
      {
        promptText: "بهار چند ماه دارد؟",
        ans: "۳ ماه",
        opts: ["۲ ماه", "۳ ماه", "۴ ماه", "۶ ماه"],
        subtext: "فروردین، اردیبهشت و خرداد فصل بهار هستند.",
      },
      {
        promptText: "یک سال چند فصل دارد؟",
        ans: "۴ فصل",
        opts: ["۲ فصل", "۳ فصل", "۴ فصل", "۶ فصل"],
        subtext: "بهار، تابستان، پاییز و زمستان!",
      },
      {
        promptText: "یک سال چند ماه است؟",
        ans: "۱۲ ماه",
        opts: ["۱۰ ماه", "۱۲ ماه", "۱۴ ماه", "۲۴ ماه"],
        subtext: "۴ فصل × ۳ ماه = ۱۲ ماه.",
      },
      {
        promptText: "۲ هفته چند روز است؟",
        ans: "۱۴ روز",
        opts: ["۱۰ روز", "۱۲ روز", "۱۴ روز", "۲۱ روز"],
        subtext: "هر هفته ۷ روز است!",
      },
      {
        promptText: "۳ هفته چند روز است؟",
        ans: "۲۱ روز",
        opts: ["۱۴ روز", "۱۸ روز", "۲۱ روز", "۲۸ روز"],
        subtext: "۳ تا ۷ روز را حساب کن!",
      },
      {
        promptText: "بعد از ماه خرداد کدام ماه می‌آید؟",
        ans: "تیر",
        opts: ["اردیبهشت", "تیر", "مرداد", "مهر"],
        subtext: "بعد از پایان بهار، تابستان شروع می‌شود!",
      },
      {
        promptText: "بعد از ماه آذر کدام ماه می‌آید؟",
        ans: "دی",
        opts: ["آبان", "بهمن", "دی", "مهر"],
        subtext: "اولین ماه زمستان یادت هست؟",
      },
      {
        promptText: "۶ ماه اول سال چند روزه هستند؟",
        ans: "۳۱ روزه",
        opts: ["۲۹ روزه", "۳۰ روزه", "۳۱ روزه", "۲۸ روزه"],
        subtext: "فروردین تا شهریور همگی ۳۱ روز دارند!",
      },
      {
        promptText: "مهر، آبان و آذر چند روزه هستند؟",
        ans: "۳۰ روزه",
        opts: ["۲۹ روزه", "۳۰ روزه", "۳۱ روزه", "۳۲ روزه"],
        subtext: "پنج ماه دوم سال ۳۰ روزه هستند!",
      },
      {
        promptText: "کدام ماه آخر سال است؟",
        ans: "اسفند",
        opts: ["بهمن", "دی", "اسفند", "فروردین"],
        subtext: "بعد از اسفند، عید نوروز و فروردین می‌آید!",
      },
    ];
    const picked = pool[rand(0, pool.length - 1)] ?? pool[0]!;
    return {
      mode: "clock_cal",
      promptText: picked.promptText,
      ans: picked.ans,
      subtext: picked.subtext,
      options: [...picked.opts].sort(() => Math.random() - 0.5).map((v) => ({ val: v, label: v })),
    };
  }

  if (mode === "geo_angle") {
    const kinds: ("acute" | "right" | "obtuse")[] = ["acute", "right", "obtuse"];
    const kind = kinds[rand(0, kinds.length - 1)] ?? "right";
    const deg =
      kind === "right"
        ? 90
        : kind === "acute"
          ? isHard
            ? rand(74, 85)
            : rand(30, 70)
          : isHard
            ? rand(95, 108)
            : rand(115, 150);
    const ans = kind === "right" ? "راست" : kind === "acute" ? "تند" : "باز";
    return {
      mode: "geo_angle",
      kind,
      deg,
      ans,
      subtext:
        "اگر دهانه‌ی زاویه از گوشه‌ی گونیا کوچک‌تر بود تند، برابر بود راست و بزرگ‌تر بود باز است!",
      options: [
        { val: "تند", label: "تند (حاده)" },
        { val: "راست", label: "راست (قائمه)" },
        { val: "باز", label: "باز (منفرجه)" },
      ],
    };
  }

  if (mode === "geo_symmetry") {
    const shapes: {
      shape: "square" | "rectangle" | "eq_triangle" | "iso_triangle" | "diamond";
      shapeName: string;
      axes: number;
    }[] = [
      { shape: "square", shapeName: "مربع", axes: 4 },
      { shape: "rectangle", shapeName: "مستطیل", axes: 2 },
      { shape: "eq_triangle", shapeName: "مثلث متساوی‌الاضلاع", axes: 3 },
      { shape: "iso_triangle", shapeName: "مثلث متساوی‌الساقین", axes: 1 },
      { shape: "diamond", shapeName: "لوزی", axes: 2 },
    ];
    const picked = shapes[rand(0, shapes.length - 1)] ?? shapes[0]!;
    return {
      mode: "geo_symmetry",
      shape: picked.shape,
      shapeName: picked.shapeName,
      axes: picked.axes,
      ans: picked.axes,
      subtext: "خط تقارن شکلی را به دو نیمه‌ی کاملاً روی‌هم‌افتاده تقسیم می‌کند!",
      options: [1, 2, 3, 4].map((v) => ({ val: v, label: `${fa(v)} خط تقارن` })),
    };
  }

  if (mode === "money_shop") {
    const catalog = [
      { icon: "📓", name: "دفتر", price: 3000 },
      { icon: "✏️", name: "مداد", price: 1500 },
      { icon: "📚", name: "کتاب", price: 6000 },
      { icon: "🧃", name: "آبمیوه", price: 2500 },
      { icon: "🧼", name: "پاک‌کن", price: 1000 },
      { icon: "🖍️", name: "مدادشمعی", price: 4000 },
      { icon: "🎒", name: "کیف کوچک", price: 8000 },
    ];
    const isSum = Math.random() < 0.55;
    if (isSum) {
      const i1 = rand(0, catalog.length - 1);
      let i2 = rand(0, catalog.length - 1);
      if (i2 === i1) i2 = (i1 + 1) % catalog.length;
      const items = [catalog[i1]!, catalog[i2]!];
      const ans = items[0]!.price + items[1]!.price;
      return {
        mode: "money_shop",
        kind: "sum",
        items,
        ans,
        subtext: "قیمت هر دو وسیله را با هم جمع بزن!",
        options: numOpts(ans, 1000, ans + 6000, 500).map((v) => ({
          val: v,
          label: `${fa(v)} تومان`,
        })),
      };
    }
    const item = catalog[rand(0, 5)]!;
    const paidOptions = [5000, 10000, 15000].filter((p) => p > item.price);
    const paid = paidOptions[rand(0, paidOptions.length - 1)] ?? 10000;
    const ans = paid - item.price;
    return {
      mode: "money_shop",
      kind: "change",
      items: [item],
      paid,
      ans,
      subtext: `اگر ${fa(paid)} تومان بدهی، فروشنده چقدر برمی‌گرداند؟`,
      options: numOpts(ans, 500, paid, 500).map((v) => ({
        val: v,
        label: `${fa(v)} تومان`,
      })),
    };
  }

  if (mode === "mass_convert") {
    const isMass = Math.random() < 0.55;
    const value = rand(2, 9);
    const fromUnit = isMass ? "کیلوگرم" : "لیتر";
    const toUnit = isMass ? "گرم" : "میلی‌لیتر";
    const ans = value * 1000;
    return {
      mode: "mass_convert",
      value,
      fromUnit,
      toUnit,
      icon: isMass ? "⚖️" : "🫗",
      ans,
      subtext: isMass ? "هر ۱ کیلوگرم برابر ۱۰۰۰ گرم است!" : "هر ۱ لیتر برابر ۱۰۰۰ میلی‌لیتر است!",
      options: numOpts(ans, 1000, Math.max(12000, ans + 4000), 1000).map((v) => ({
        val: v,
        label: `${fa(v)} ${toUnit}`,
      })),
    };
  }

  if (mode === "chart_read") {
    const palette = [
      { label: "سیب", icon: "🍎", color: "var(--theme-pie-a)" },
      { label: "موز", icon: "🍌", color: "var(--theme-pie-b)" },
      { label: "پرتقال", icon: "🍊", color: "var(--theme-pie-c)" },
      { label: "توت", icon: "🍓", color: "var(--theme-pie-d)" },
    ];
    const used = new Set<number>();
    const bars = palette.map((p) => {
      let v = rand(2, 10);
      while (used.has(v)) v = rand(2, 10);
      used.add(v);
      return { ...p, value: v };
    });
    const askType = rand(0, 2);
    if (askType === 0) {
      const top = bars.reduce((best, b) => (b.value > best.value ? b : best), bars[0]!);
      return {
        mode: "chart_read",
        bars,
        promptText: "کدام ستون بیشترین تعداد را دارد؟",
        ans: top.label,
        subtext: "بلندترین ستون را روی نمودار پیدا کن!",
        options: bars.map((b) => ({ val: b.label, label: `${b.icon} ${b.label}` })),
      };
    }
    if (askType === 1) {
      const i1 = rand(0, bars.length - 1);
      const i2 = (i1 + rand(1, 3)) % bars.length;
      const b1 = bars[i1]!;
      const b2 = bars[i2]!;
      const ans = b1.value + b2.value;
      return {
        mode: "chart_read",
        bars,
        promptText: `مجموع «${b1.label}» و «${b2.label}» چند تاست؟`,
        ans,
        subtext: `مقدار ${b1.label} را با مقدار ${b2.label} جمع بزن!`,
        options: uniqueNumOptions(ans, 4, 22).map((v) => ({ val: v, label: `${fa(v)} تا` })),
      };
    }
    const sorted = [...bars].sort((x, y) => y.value - x.value);
    const high = sorted[0]!;
    const low = sorted[sorted.length - 1]!;
    const ans = high.value - low.value;
    return {
      mode: "chart_read",
      bars,
      promptText: `تعداد «${high.label}» چند تا از «${low.label}» بیشتر است؟`,
      ans,
      subtext: "مقدار کمتر را از مقدار بیشتر کم کن!",
      options: uniqueNumOptions(ans, 1, 10).map((v) => ({ val: v, label: `${fa(v)} تا` })),
    };
  }

  // ── NEW GRADE 1 GENERATORS ──────────────────────────────
  if (mode === "g1_odd_even") {
    const count = rand(2, 11);
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    const isEven = count % 2 === 0;
    const ans = isEven ? "زوج" : "فرد";
    return {
      mode: "g1_odd_even",
      count,
      theme,
      ans,
      subtext: `شکل‌ها دوتا دوتا جفت شده‌اند؛ اگر یکی تنها بماند عدد «فرد» است!`,
      options: [
        { val: "زوج", label: "زوج (همه جفت دارند)" },
        { val: "فرد", label: "فرد (یکی تنهاست)" },
      ],
    };
  }

  if (mode === "g1_numline_add") {
    const maxVal = 12;
    const start = rand(1, 7);
    const jump = rand(2, Math.min(5, maxVal - start));
    const ans = start + jump;
    return {
      mode: "g1_numline_add",
      start,
      jump,
      maxVal,
      ans,
      subtext: `از عدد ${fa(start)}، دقیقاً ${fa(jump)} تا به جلو بپر!`,
      options: numOpts(ans, 1, maxVal).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_numline_sub") {
    const maxVal = 12;
    const start = rand(5, 12);
    const jump = rand(2, Math.min(5, start - 1));
    const ans = start - jump;
    return {
      mode: "g1_numline_sub",
      start,
      jump,
      maxVal,
      ans,
      subtext: `از عدد ${fa(start)}، دقیقاً ${fa(jump)} تا به عقب برگرد!`,
      options: numOpts(ans, 0, maxVal).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_tens_add_sub") {
    const isAdd = Math.random() < 0.55;
    if (isAdd) {
      const aTens = rand(1, 5);
      const bTens = rand(1, Math.min(4, 9 - aTens));
      const ans = (aTens + bTens) * 10;
      return {
        mode: "g1_tens_add_sub",
        aTens,
        bTens,
        op: "+",
        ans,
        subtext: `${fa(aTens)} ده‌تایی + ${fa(bTens)} ده‌تایی = چند؟`,
        options: numOpts(ans, 10, 100, 10).map((v) => ({ val: v, label: fa(v) })),
      };
    }
    const aTens = rand(3, 8);
    const bTens = rand(1, aTens - 1);
    const ans = (aTens - bTens) * 10;
    return {
      mode: "g1_tens_add_sub",
      aTens,
      bTens,
      op: "−",
      ans,
      subtext: `${fa(aTens)} ده‌تایی − ${fa(bTens)} ده‌تایی = چند؟`,
      options: numOpts(ans, 10, 90, 10).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_shape_pattern") {
    const sets = [
      { items: ["🔴", "🔵", "🟡", "🟢"], seq: ["🔴", "🔵", "🔴", "🔵", "🔴"], ans: "🔵" },
      { items: ["🔺", "🟦", "🟡", "🟢"], seq: ["🔺", "🔺", "🟦", "🔺", "🔺"], ans: "🟦" },
      { items: ["⭐", "🌙", "☀️", "☁️"], seq: ["⭐", "🌙", "☀️", "⭐", "🌙"], ans: "☀️" },
      { items: ["🌸", "🍀", "🌷", "🌻"], seq: ["🌸", "🍀", "🍀", "🌸", "🍀"], ans: "🍀" },
      { items: ["🟥", "🟨", "🟦", "🟩"], seq: ["🟨", "🟦", "🟨", "🟦", "🟨"], ans: "🟦" },
      { items: ["🍎", "🍌", "🍇", "🍓"], seq: ["🍎", "🍌", "🍇", "🍎", "🍌"], ans: "🍇" },
      { items: ["🐶", "🐱", "🐰", "🐻"], seq: ["🐶", "🐱", "🐶", "🐱", "🐶"], ans: "🐱" },
      { items: ["⚽", "🏀", "🎾", "🏐"], seq: ["⚽", "⚽", "🏀", "⚽", "⚽"], ans: "🏀" },
      { items: ["🚗", "🚌", "🚲", "✈️"], seq: ["🚗", "🚌", "🚲", "🚗", "🚌"], ans: "🚲" },
      { items: ["💎", "❤️", "🔶", "🟣"], seq: ["💎", "❤️", "❤️", "💎", "❤️"], ans: "❤️" },
      { items: ["🌞", "🌧️", "🌈", "⛄"], seq: ["🌞", "🌧️", "🌞", "🌧️", "🌞"], ans: "🌧️" },
      { items: ["🍉", "🍒", "🍍", "🍑"], seq: ["🍉", "🍍", "🍉", "🍍", "🍉"], ans: "🍍" },
      { items: ["🎈", "🎁", "🎉", "⭐"], seq: ["🎈", "🎁", "🎉", "🎈", "🎁"], ans: "🎉" },
      { items: ["🐟", "🐢", "🐬", "🐙"], seq: ["🐟", "🐟", "🐢", "🐟", "🐟"], ans: "🐢" },
      { items: ["🦋", "🐝", "🐞", "🌸"], seq: ["🦋", "🐝", "🐝", "🦋", "🐝"], ans: "🐝" },
    ];
    const picked = sets[rand(0, sets.length - 1)] ?? sets[0]!;
    return {
      mode: "g1_shape_pattern",
      seq: picked.seq,
      ans: picked.ans,
      subtext: "ترتیب شکل‌ها را با دقت نگاه کن و شکل بعدی را بگو!",
      options: [...picked.items]
        .sort(() => Math.random() - 0.5)
        .map((v) => ({ val: v, label: <span style={{ fontSize: "1.35em" }}>{v}</span> })),
    };
  }

  if (mode === "g1_story") {
    const names = ["سارا", "علی", "مینا", "رضا", "نازنین", "امیر"];
    const name = names[rand(0, names.length - 1)] ?? "سارا";
    const items = [
      { icon: "🍎", name: "سیب" },
      { icon: "🎈", name: "بادکنک" },
      { icon: "🍬", name: "آبنبات" },
      { icon: "🌸", name: "گل" },
      { icon: "⭐", name: "ستاره" },
    ];
    const item = items[rand(0, items.length - 1)] ?? items[0]!;
    const isAdd = Math.random() < 0.55;
    if (isAdd) {
      const a = rand(2, 7);
      const b = rand(1, 6);
      const ans = a + b;
      return {
        mode: "g1_story",
        storyText: `${name} ${fa(a)} ${item.name} داشت. دوستش ${fa(b)} ${item.name} دیگر به او داد. الان چند تا ${item.name} دارد؟`,
        icon: item.icon,
        a,
        b,
        op: "+",
        ans,
        subtext: "این داستان یک جمع است! دو عدد را با هم جمع بزن.",
        options: numOpts(ans, 1, 16).map((v) => ({ val: v, label: fa(v) })),
      };
    }
    const a = rand(5, 11);
    const b = rand(1, a - 1);
    const ans = a - b;
    return {
      mode: "g1_story",
      storyText: `${name} ${fa(a)} ${item.name} داشت و ${fa(b)} تای آن را به دوستش داد. چند تا ${item.name} برایش ماند؟`,
      icon: item.icon,
      a,
      b,
      op: "−",
      ans,
      subtext: "این داستان یک تفریق است! عدد دوم را از اولی کم کن.",
      options: numOpts(ans, 0, 12).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_tally") {
    const count = rand(3, 19);
    return {
      mode: "g1_tally",
      count,
      ans: count,
      subtext: "هر دسته که خط کج روی آن خورده یعنی ۵ تا!",
      options: numOpts(count, 1, 22).map((v) => ({ val: v, label: fa(v) })),
    };
  }

  if (mode === "g1_graph") {
    const pool = [
      { label: "سیب", icon: "🍎" },
      { label: "موز", icon: "🍌" },
      { label: "توت", icon: "🍓" },
    ];
    const used = new Set<number>();
    const rows = pool.map((p) => {
      let c = rand(1, 6);
      while (used.has(c)) c = rand(1, 6);
      used.add(c);
      return { ...p, count: c };
    });
    const askKind = rand(0, 2);
    if (askKind === 0) {
      const top = rows.reduce((b, r) => (r.count > b.count ? r : b), rows[0]!);
      return {
        mode: "g1_graph",
        rows,
        promptText: "کدام میوه از همه بیشتر است؟",
        ans: top.label,
        subtext: "ردیفی را پیدا کن که شکل‌های بیشتری دارد!",
        options: [
          ...rows.map((r) => ({ val: r.label, label: `${r.icon} ${r.label}` })),
          { val: "مساوی", label: "همه مساوی‌اند" },
        ],
      };
    }
    if (askKind === 1) {
      const low = rows.reduce((b, r) => (r.count < b.count ? r : b), rows[0]!);
      return {
        mode: "g1_graph",
        rows,
        promptText: "کدام میوه از همه کمتر است؟",
        ans: low.label,
        subtext: "ردیفی را پیدا کن که شکل‌های کمتری دارد!",
        options: [
          ...rows.map((r) => ({ val: r.label, label: `${r.icon} ${r.label}` })),
          { val: "مساوی", label: "همه مساوی‌اند" },
        ],
      };
    }
    const target = rows[rand(0, rows.length - 1)]!;
    return {
      mode: "g1_graph",
      rows,
      promptText: `در نمودار چند تا ${target.icon} (${target.label}) داریم؟`,
      ans: target.count,
      subtext: `فقط ردیف ${target.label} را با دقت بشمار!`,
      options: uniqueNumOptions(target.count, 1, 8).map((v) => ({ val: v, label: `${fa(v)} تا` })),
    };
  }

  if (mode === "g1_measure_len") {
    const lengthUnits = rand(2, 9);
    const items = [
      { itemName: "مداد", color: "var(--theme-pie-b)" },
      { itemName: "روبان", color: "var(--theme-pie-a)" },
      { itemName: "چوب‌دستی", color: "var(--theme-pie-c)" },
      { itemName: "ماژیک", color: "var(--theme-pie-d)" },
    ];
    const picked = items[rand(0, items.length - 1)] ?? items[0]!;
    return {
      mode: "g1_measure_len",
      lengthUnits,
      color: picked.color,
      itemName: picked.itemName,
      ans: lengthUnits,
      subtext: "از ابتدای خط تا انتهای شکل، تعداد مربع‌های رنگی را بشمار!",
      options: numOpts(lengthUnits, 1, 10).map((v) => ({
        val: v,
        label: `${fa(v)} واحد`,
      })),
    };
  }

  // ── INTERACTIVE LAB MINI-GAMES ──────────────────────────
  if (mode === "g3_match_pairs") {
    const usedResults = new Set<number>();
    const pairs: MatchPair[] = [];
    let guard = 0;
    while (pairs.length < 4 && guard < 100) {
      guard++;
      const a = rand(2, 9);
      const b = rand(2, 9);
      const prod = a * b;
      if (usedResults.has(prod)) continue;
      usedResults.add(prod);
      pairs.push({
        id: `p${pairs.length}`,
        left: `${fa(a)} × ${fa(b)}`,
        right: fa(prod),
        leftLtr: true,
      });
    }
    return {
      mode: "g3_match_pairs",
      pairs,
      ans: 4,
      subtext: "روی دو کارت بزن؛ وقتی ضرب و جوابش جفت شوند سبز می‌شوند!",
      options: [],
    };
  }

  if (mode === "g3_balance_scale") {
    const isMul = Math.random() < 0.6;
    let target: number;
    let expr: string;
    if (isMul) {
      const a = rand(3, 8);
      const b = rand(2, 7);
      target = a * b;
      expr = `${fa(a)} × ${fa(b)}`;
    } else {
      const a = rand(12, 35);
      const b = rand(5, 20);
      target = a + b;
      expr = `${fa(a)} + ${fa(b)}`;
    }
    const maxOffset = Math.min(target - 2, 12);
    const initialRight = Math.max(0, target - rand(3, Math.max(3, maxOffset)));
    return {
      mode: "g3_balance_scale",
      target,
      expr,
      initialRight,
      steps: [1, 5, 10],
      ans: target,
      subtext: "با دکمه‌های + و − وزنه‌ی کفه راست را طوری تنظیم کن که ترازو کاملاً صاف شود!",
      options: [],
    };
  }

  if (mode === "g3_clock_builder") {
    const targetH = rand(1, 12);
    const mins = [0, 15, 30, 45];
    const targetM = mins[rand(0, mins.length - 1)] ?? 0;
    let startH = ((targetH - 1 + rand(2, 5)) % 12) + 1;
    let startM = (targetM + 15) % 60;
    if (startH === targetH && startM === targetM) startH = (startH % 12) + 1;
    return {
      mode: "g3_clock_builder",
      targetH,
      targetM,
      startH,
      startM,
      ans: timeFa(targetH, targetM),
      subtext: "با دکمه‌های ساعت و دقیقه، عقربه‌ها را به زمان خواسته‌شده برسان!",
      options: [],
    };
  }

  if (mode === "g3_area_builder") {
    const gridSize = 6;
    const targetArea = rand(4, 18);
    return {
      mode: "g3_area_builder",
      targetArea,
      gridSize,
      ans: targetArea,
      subtext: `روی مربع‌های شبکه بزن تا دقیقاً ${fa(targetArea)} خانه رنگ شود!`,
      options: [],
    };
  }

  if (mode === "g1_match_pairs") {
    const useCounts = Math.random() < 0.5;
    const usedNums = new Set<number>();
    const pairs: MatchPair[] = [];
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    let guard = 0;
    while (pairs.length < 4 && guard < 80) {
      guard++;
      const n = rand(2, useCounts ? 6 : 9);
      if (usedNums.has(n)) continue;
      usedNums.add(n);
      if (useCounts) {
        pairs.push({
          id: `g1p${pairs.length}`,
          left: Array.from({ length: n }, () => theme.icon).join(""),
          right: fa(n),
        });
      } else {
        const a = rand(1, n - 1);
        const b = n - a;
        pairs.push({
          id: `g1p${pairs.length}`,
          left: `${fa(a)} + ${fa(b)}`,
          right: fa(n),
          leftLtr: true,
        });
      }
    }
    return {
      mode: "g1_match_pairs",
      pairs,
      ans: 4,
      subtext: "روی دو کارت بزن تا شکل یا جمع را با عدد درستش جفت کنی!",
      options: [],
    };
  }

  if (mode === "g1_ten_builder") {
    const isTen = Math.random() < 0.6;
    const frameSize: 10 | 20 = isTen ? 10 : 20;
    const target = isTen ? 10 : rand(11, 18);
    const prefilled = isTen ? rand(2, 7) : rand(6, target - 2);
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    return {
      mode: "g1_ten_builder",
      target,
      prefilled,
      frameSize,
      icon: theme.icon,
      ans: target,
      subtext: `از قبل ${fa(prefilled)} تا داریم؛ روی خانه‌های خالی بزن تا بشود ${fa(target)} تا!`,
      options: [],
    };
  }

  if (mode === "g1_order_sort") {
    const direction: "asc" | "desc" = Math.random() < 0.7 ? "asc" : "desc";
    const set = new Set<number>();
    while (set.size < 4) set.add(rand(1, 25));
    const numbers = [...set];
    const sorted = [...numbers].sort((a, b) => (direction === "asc" ? a - b : b - a));
    return {
      mode: "g1_order_sort",
      numbers,
      direction,
      ans: sorted.join(","),
      subtext:
        direction === "asc"
          ? "روی واگن‌ها از کوچک‌ترین تا بزرگ‌ترین عدد بزن!"
          : "روی واگن‌ها از بزرگ‌ترین تا کوچک‌ترین عدد بزن!",
      options: [],
    };
  }

  if (mode === "g1_balance_g1") {
    const target = rand(5, 12);
    const initialRight = Math.max(1, target - rand(2, Math.min(4, target - 1)));
    const { theme } = pickVisualTheme(previousVisualThemeIdx);
    return {
      mode: "g1_balance_g1",
      target,
      initialRight,
      icon: theme.icon,
      ans: target,
      subtext: `در کفه‌ی چپ ${fa(target)} ${theme.name} است؛ با + و − کفه‌ی راست را برابر کن!`,
      options: [],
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
    while (wrongs.size < optCount) wrongs.add(full + rand(-3, 3) * 100);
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
    options:
      distinctDigits && !isHard
        ? [th, hu, te, on].sort(() => Math.random() - 0.5).map((v) => ({ val: v, label: fa(v) }))
        : numOpts(target.val, 0, 9).map((v) => ({ val: v, label: fa(v) })),
  };
}

const MIX_POOL = [
  "mul_challenge",
  "mul_fill",
  "div_quiz",
  "div_remainder",
  "frac_read",
  "frac_add",
  "clock_read",
  "clock_add",
  "num_pattern",
  "num_round",
  "geo_perimeter",
  "geo_area",
  "geo_angle",
  "money_shop",
  "chart_read",
];

const G1_MIX_POOL = [
  "g1_count",
  "g1_before_after",
  "g1_pattern",
  "g1_add_visual",
  "g1_add_three",
  "g1_sub_visual",
  "g1_sub_ten",
  "g1_tens_read",
  "g1_shapes_sides",
  "g1_clock_half",
  "g1_between",
  "g1_doubles",
  "g1_story",
  "g1_tally",
  "g1_graph",
];

const VISUAL_THEME_MODES = new Set([
  "mul_visual",
  "g1_count",
  "g1_add_visual",
  "g1_sub_visual",
  "g1_odd_even",
]);

export function getQuestionSignature(question: Question): string {
  switch (question.mode) {
    case "mul_visual":
    case "mul_challenge":
    case "mul_speed":
    case "mul":
      return `${question.mode}:${question.a}x${question.b}`;
    case "mul_fill":
      return `${question.mode}:${question.a}x${question.b}:${question.hideSecond}`;
    case "mul_ten_hundred":
      return `${question.mode}:${question.a}x${question.factor}`;
    case "div_visual":
    case "div_remainder":
      return `${question.mode}:${question.dividend}/${question.divisor}`;
    case "div_family":
      return `${question.mode}:${question.prod}/${question.shown}`;
    case "div_quiz":
      return `${question.mode}:${question.prod}/${question.a}`;
    case "div_fill":
      return `${question.mode}:${question.prod}/${question.a}:${question.hideDivisor}`;
    case "frac_read":
    case "frac_paint":
      return `${question.mode}:${question.num}/${question.den}`;
    case "frac_compare":
      return `${question.mode}:${question.n1}/${question.d1}:${question.n2}/${question.d2}`;
    case "frac_add":
    case "frac_sub":
      return `${question.mode}:${question.n1}:${question.n2}:${question.den}`;
    case "frac_equiv":
      return `${question.mode}:${question.n1}/${question.d1}=${question.n2}/${question.d2}:${question.hideNumerator}`;
    case "clock_read":
      return `${question.mode}:${question.h}:${question.min}`;
    case "clock_24":
      return `${question.mode}:${question.h}:${question.min}:${question.isAfternoon}`;
    case "clock_elapsed":
      return `${question.mode}:${question.h1}:${question.m1}-${question.h2}:${question.m2}`;
    case "clock_add":
      return `${question.mode}:${question.h1}:${question.m1}+${question.diff}`;
    case "clock_cal":
      return `${question.mode}:${question.promptText}`;
    case "num_pattern":
    case "g1_pattern":
      return `${question.mode}:${question.seq.join(",")}`;
    case "num_compare":
    case "g1_compare":
    case "g1_tens_compare":
      return `${question.mode}:${question.a}:${question.b}`;
    case "num_round":
      return `${question.mode}:${question.value}:${question.unit}`;
    case "num_add_sub":
      return `${question.mode}:${question.a}${question.op}${question.b}`;
    case "num_place":
      return `${question.mode}:${question.placeParts ? question.placeParts.join("|") : `${question.full}:${question.targetName}`}`;
    case "geo_perimeter":
      return `${question.mode}:${question.shape}:${question.sides.join(",")}`;
    case "geo_area":
      return `${question.mode}:${question.rows}x${question.cols}`;
    case "geo_length":
      return `${question.mode}:${question.value}:${question.fromUnit}`;
    case "geo_angle":
      return `${question.mode}:${question.kind}:${question.deg}`;
    case "geo_symmetry":
      return `${question.mode}:${question.shape}`;
    case "money_shop":
      return `${question.mode}:${question.kind}:${question.items.map((x) => `${x.name}${x.price}`).join(",")}:${question.paid ?? ""}`;
    case "mass_convert":
      return `${question.mode}:${question.value}:${question.fromUnit}`;
    case "chart_read":
      return `${question.mode}:${question.promptText}:${question.bars.map((b) => b.value).join(",")}`;
    case "g1_count":
    case "g1_odd_even":
    case "g1_tally":
      return `${question.mode}:${question.count}`;
    case "g1_add_visual":
    case "g1_add_quiz":
      return `${question.mode}:${question.a}+${question.b}`;
    case "g1_add_fill":
      return `${question.mode}:${question.a}+${question.b}:${question.hideSecond}`;
    case "g1_add_three":
      return `${question.mode}:${question.a}+${question.b}+${question.c}`;
    case "g1_sub_visual":
    case "g1_sub_quiz":
      return `${question.mode}:${question.a}-${question.b}`;
    case "g1_sub_fill":
      return `${question.mode}:${question.a}-${question.b}:${question.hideSecond}`;
    case "g1_sub_ten":
      return `${question.mode}:${question.a}:${question.askMissing}`;
    case "g1_tens_read":
      return `${question.mode}:${question.full}`;
    case "g1_tens_place":
      return `${question.mode}:${question.full}:${question.targetName}`;
    case "g1_tens_add_sub":
      return `${question.mode}:${question.aTens}${question.op}${question.bTens}`;
    case "g1_shapes":
      return `${question.mode}:${question.shape}`;
    case "g1_shapes_sides":
      return `${question.mode}:${question.shape}:${question.target}`;
    case "g1_shape_pattern":
      return `${question.mode}:${question.seq.join(",")}`;
    case "g1_clock_full":
    case "g1_clock_half":
      return `${question.mode}:${question.h}`;
    case "g1_before_after":
      return `${question.mode}:${question.base}:${question.kind}`;
    case "g1_between":
      return `${question.mode}:${question.low}:${question.high}`;
    case "g1_order_pick":
      return `${question.mode}:${question.kind}:${question.numbers.join(",")}`;
    case "g1_doubles":
      return `${question.mode}:${question.n}`;
    case "g1_numline_add":
    case "g1_numline_sub":
      return `${question.mode}:${question.start}:${question.jump}`;
    case "g1_story":
      return `${question.mode}:${question.storyText}:${question.a}${question.op}${question.b}`;
    case "g1_graph":
      return `${question.mode}:${question.promptText}:${question.rows.map((r) => r.count).join(",")}`;
    case "g1_measure_len":
      return `${question.mode}:${question.lengthUnits}:${question.itemName}`;
    case "g3_match_pairs":
    case "g1_match_pairs":
      return `${question.mode}:${question.pairs
        .map((p) => p.left)
        .sort()
        .join("|")}`;
    case "g3_balance_scale":
      return `${question.mode}:${question.expr}`;
    case "g3_clock_builder":
      return `${question.mode}:${question.targetH}:${question.targetM}`;
    case "g3_area_builder":
      return `${question.mode}:${question.targetArea}`;
    case "g1_ten_builder":
      return `${question.mode}:${question.frameSize}:${question.target}:${question.prefilled}`;
    case "g1_order_sort":
      return `${question.mode}:${question.direction}:${question.numbers.join(",")}`;
    case "g1_balance_g1":
      return `${question.mode}:${question.target}:${question.initialRight}`;
  }
}

export function buildWorldQuestions(
  mode: string,
  difficulty: EffectiveDifficulty = "medium",
): Question[] {
  if (mode === "mixed") {
    return MIX_POOL.map((kind) => makeWorldQuestion(kind, -1, difficulty));
  }
  if (mode === "g1_mixed") {
    return G1_MIX_POOL.map((kind) => makeWorldQuestion(kind, -1, difficulty));
  }
  const count =
    mode === "mul_speed"
      ? 120
      : mode === "g3_match_pairs" || mode === "g1_match_pairs"
        ? 3
        : INTERACTIVE_MODES.has(mode) && mode !== "frac_paint"
          ? 6
          : 10;
  const questions: Question[] = [];
  const seen = new Set<string>();
  let prevSig = "";
  let prevAns: number | string | null = null;
  let previousVisualThemeIdx = -1;
  const maxAttempts = 80;

  for (let i = 0; i < count; i++) {
    let best: Question | null = null;
    let bestSig = "";
    let bestScore = -1;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const next = makeWorldQuestion(mode, previousVisualThemeIdx, difficulty);
      const sig = getQuestionSignature(next);
      const freshSig = !seen.has(sig);
      const diffPrevSig = sig !== prevSig;
      const diffPrevAns = prevAns === null || next.ans !== prevAns;

      if (freshSig && diffPrevSig && diffPrevAns) {
        best = next;
        bestSig = sig;
        bestScore = 100;
        break;
      }

      const score = (diffPrevSig ? 40 : 0) + (freshSig ? 30 : 0) + (diffPrevAns ? 15 : 0);
      if (score > bestScore) {
        best = next;
        bestSig = sig;
        bestScore = score;
      }
    }

    if (seen.has(bestSig)) {
      seen.clear();
    }

    const chosen = best!;
    seen.add(bestSig);
    prevSig = bestSig;
    prevAns = chosen.ans;
    if (VISUAL_THEME_MODES.has(chosen.mode) && "theme" in chosen) {
      previousVisualThemeIdx = VISUAL_THEMES.findIndex((t) => t.icon === chosen.theme.icon);
    }
    questions.push(chosen);
  }
  return questions;
}

export function isTextQuestion(question: Question): boolean {
  return TEXT_QUESTION_MODES.has(question.mode);
}

export function canTypeAnswer(question: Question): boolean {
  if (INTERACTIVE_MODES.has(question.mode)) return false;
  if (question.mode === "g1_order_pick") return false;
  return typeof question.ans === "number";
}
