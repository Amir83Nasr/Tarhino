import { describe, expect, test } from "bun:test";

import { COMPANIONS, getCompanion, getSelectedId, isUnlocked, readStars } from "./companions";
import { fa, pad2, timeFa } from "./format";
import { buildWorldQuestions, makeWorldQuestion, type Question } from "./questions";
import { isGrade, isWorldKey, normalizeGrade, normalizeWorldKey, WORLDS } from "./worlds";

const MIX_MODES = [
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
] as const;

const G1_MIX_MODES = [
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
] as const;

const QUESTION_MODES = Array.from(
  new Set([
    ...Object.values(WORLDS).flatMap((world) => world.modes.map((mode) => mode.key)),
    ...MIX_MODES,
    ...G1_MIX_MODES,
  ]),
).filter((mode) => mode !== "mul_tables");

function expectValidQuestion(question: Question) {
  expect(question.subtext.length).toBeGreaterThan(0);

  if (question.mode === "frac_paint") {
    expect(question.options).toHaveLength(0);
    expect(question.num).toBeGreaterThan(0);
    expect(question.num).toBeLessThan(question.den);
    return;
  }

  const expectedOptions =
    question.mode === "frac_compare" ||
    question.mode === "num_compare" ||
    question.mode === "g1_compare"
      ? 3
      : 4;
  expect(question.options).toHaveLength(expectedOptions);

  const values = new Set(question.options.map((option) => option.val));
  expect(values.size).toBe(expectedOptions);
  expect(values.has(question.ans)).toBe(true);
}

describe("format helpers", () => {
  test("formats Persian digits and times", () => {
    expect(fa(123)).toBe("۱۲۳");
    expect(fa("0")).toBe("۰");
    expect(pad2(5)).toBe("05");
    expect(timeFa(3, 5)).toBe("۳:۰۵");
  });
});

describe("world configuration", () => {
  test("recognizes worlds and falls back to grade defaults", () => {
    expect(isGrade("1")).toBe(true);
    expect(isGrade("3")).toBe(true);
    expect(isGrade("2")).toBe(false);
    expect(normalizeGrade("2")).toBe("3");
    expect(isWorldKey("multiplication")).toBe(true);
    expect(isWorldKey("g1_counting")).toBe(true);
    expect(isWorldKey("mixed")).toBe(true);
    expect(isWorldKey("g1_mixed")).toBe(true);
    expect(isWorldKey("unknown")).toBe(false);
    expect(normalizeWorldKey("unknown")).toBe("multiplication");
    expect(normalizeWorldKey("unknown", "1")).toBe("g1_counting");
    expect(normalizeWorldKey(null)).toBe("multiplication");
  });

  test("defines modes for every world except the mixed quizzes", () => {
    expect(WORLDS.multiplication.modes).toHaveLength(4);
    expect(WORLDS.division.modes).toHaveLength(3);
    expect(WORLDS.fractions.modes).toHaveLength(3);
    expect(WORLDS.clock.modes).toHaveLength(3);
    expect(WORLDS.numbers.modes).toHaveLength(3);
    expect(WORLDS.mixed.modes).toHaveLength(0);
    expect(WORLDS.g1_counting.modes).toHaveLength(3);
    expect(WORLDS.g1_addition.modes).toHaveLength(3);
    expect(WORLDS.g1_subtraction.modes).toHaveLength(3);
    expect(WORLDS.g1_tens.modes).toHaveLength(2);
    expect(WORLDS.g1_shapes_clock.modes).toHaveLength(2);
    expect(WORLDS.g1_mixed.modes).toHaveLength(0);
  });
});

describe("question generation", () => {
  test("builds valid questions for every mode", () => {
    for (const mode of QUESTION_MODES) {
      for (let i = 0; i < 12; i++) {
        expectValidQuestion(makeWorldQuestion(mode));
      }
    }
  });

  test("builds the expected question counts", () => {
    expect(buildWorldQuestions("mul_challenge")).toHaveLength(10);
    expect(buildWorldQuestions("mul_speed")).toHaveLength(120);
  });

  test("builds the mixed review quizzes from the fixed pools", () => {
    const mixed = buildWorldQuestions("mixed");
    expect(mixed.map((q) => q.mode)).toEqual([...MIX_MODES]);
    const g1Mixed = buildWorldQuestions("g1_mixed");
    expect(g1Mixed.map((q) => q.mode)).toEqual([...G1_MIX_MODES]);
  });

  test("keeps Grade 1 addition, subtraction, and tens questions consistent", () => {
    for (let i = 0; i < 20; i++) {
      const add = makeWorldQuestion("g1_add_quiz");
      if (add.mode === "g1_add_quiz") expect(add.ans).toBe(add.a + add.b);

      const sub = makeWorldQuestion("g1_sub_quiz");
      if (sub.mode === "g1_sub_quiz") {
        expect(sub.a).toBeGreaterThanOrEqual(sub.b);
        expect(sub.ans).toBe(sub.a - sub.b);
      }

      const tens = makeWorldQuestion("g1_tens_read");
      if (tens.mode === "g1_tens_read") expect(tens.ans).toBe(tens.tens * 10 + tens.ones);
    }
  });

  test("keeps multiplication table facts consistent", () => {
    for (let i = 0; i < 20; i++) {
      const question = makeWorldQuestion("mul_challenge");
      expect(question.mode).toBe("mul_challenge");
      if (question.mode !== "mul_challenge") continue;
      expect(question.ans).toBe(question.a * question.b);
    }
  });

  test("keeps division family questions consistent", () => {
    for (let i = 0; i < 20; i++) {
      const question = makeWorldQuestion("div_family");
      if (question.mode !== "div_family") continue;
      expect(question.prod).toBe(question.a * question.b);
      expect(question.prod / question.shown).toBe(Number(question.ans));
    }
  });
});

describe("companions", () => {
  test("unlocks companions according to star thresholds", () => {
    const fox = getCompanion("fox");
    const lion = getCompanion("lion");
    expect(fox).toBeDefined();
    expect(lion).toBeDefined();
    if (!fox || !lion) return;
    expect(isUnlocked(fox, 0)).toBe(true);
    expect(isUnlocked(lion, 0)).toBe(false);
    expect(isUnlocked(lion, lion.req)).toBe(true);
  });

  test("falls back safely when storage is unavailable", () => {
    expect(readStars()).toBe(0);
    expect(getSelectedId()).toBe("fox");
    expect(new Set(COMPANIONS.map((c) => c.id)).size).toBe(COMPANIONS.length);
  });
});
