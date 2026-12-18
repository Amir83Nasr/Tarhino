import { describe, expect, test } from "bun:test";

import { COMPANIONS, getCompanion, getSelectedId, isUnlocked, readStars } from "./companions";
import { fa, pad2, timeFa } from "./format";
import { buildWorldQuestions, makeWorldQuestion, type Question } from "./questions";
import { isWorldKey, normalizeWorldKey, WORLDS } from "./worlds";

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

const QUESTION_MODES = Array.from(
  new Set([
    ...Object.values(WORLDS).flatMap((world) => world.modes.map((mode) => mode.key)),
    ...MIX_MODES,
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
    question.mode === "frac_compare" || question.mode === "num_compare" ? 3 : 4;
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
  test("recognizes worlds and falls back to multiplication", () => {
    expect(isWorldKey("multiplication")).toBe(true);
    expect(isWorldKey("mixed")).toBe(true);
    expect(isWorldKey("unknown")).toBe(false);
    expect(normalizeWorldKey("unknown")).toBe("multiplication");
    expect(normalizeWorldKey(null)).toBe("multiplication");
  });

  test("defines modes for every world except the mixed quiz", () => {
    expect(WORLDS.multiplication.modes).toHaveLength(4);
    expect(WORLDS.division.modes).toHaveLength(3);
    expect(WORLDS.fractions.modes).toHaveLength(3);
    expect(WORLDS.clock.modes).toHaveLength(3);
    expect(WORLDS.numbers.modes).toHaveLength(3);
    expect(WORLDS.mixed.modes).toHaveLength(0);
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

  test("builds the mixed review quiz from the fixed pool", () => {
    const mixed = buildWorldQuestions("mixed");
    expect(mixed.map((q) => q.mode)).toEqual([...MIX_MODES]);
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
