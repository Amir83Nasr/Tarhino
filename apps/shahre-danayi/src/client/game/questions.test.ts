import { describe, expect, test } from "bun:test";

import { COMPANIONS, getCompanion, getSelectedId, isUnlocked, readStars } from "./companions";
import {
  type EffectiveDifficulty,
  normalizeDifficulty,
  starsForAnswer,
  stepAdaptiveDifficulty,
} from "./difficulty";
import { fa, pad2, timeFa } from "./format";
import {
  buildWorldQuestions,
  canTypeAnswer,
  getQuestionSignature,
  INTERACTIVE_MODES,
  makeWorldQuestion,
  type Question,
} from "./questions";
import {
  getWorldKeys,
  getWorldPacing,
  getWorldSubject,
  isGrade,
  isWorldKey,
  normalizeGrade,
  normalizeWorldKey,
  type WorldKey,
  WORLDS,
} from "./worlds";

const MIX_MODES = [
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
] as const;

const G1_MIX_MODES = [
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
] as const;

const MATH_WORLDS = (Object.keys(WORLDS) as WorldKey[]).filter(
  (key) => getWorldSubject(key) === "math",
);

const QUESTION_MODES = Array.from(
  new Set([
    ...MATH_WORLDS.flatMap((key) => WORLDS[key].modes.map((mode) => mode.key)),
    ...MIX_MODES,
    ...G1_MIX_MODES,
  ]),
).filter((mode) => mode !== "mul_tables");

const FIXED_FOUR_MODES = new Set([
  "clock_elapsed",
  "clock_cal",
  "geo_symmetry",
  "chart_read",
  "g1_shapes",
  "g1_shapes_sides",
  "g1_shape_pattern",
  "g1_order_pick",
  "g1_graph",
]);

function expectValidQuestion(question: Question, difficulty: EffectiveDifficulty = "medium") {
  expect(question.subtext.length).toBeGreaterThan(0);

  if (question.mode === "frac_paint") {
    expect(question.options).toHaveLength(0);
    expect(question.num).toBeGreaterThan(0);
    expect(question.num).toBeLessThan(question.den);
    return;
  }

  if (INTERACTIVE_MODES.has(question.mode)) {
    expect(question.options).toHaveLength(0);
    if (question.mode === "g3_match_pairs" || question.mode === "g1_match_pairs") {
      expect(question.pairs).toHaveLength(4);
      expect(new Set(question.pairs.map((p) => p.right)).size).toBe(4);
    }
    if (question.mode === "g1_order_sort") {
      expect(new Set(question.numbers).size).toBe(4);
    }
    return;
  }

  const expectedOptions =
    question.mode === "g1_odd_even"
      ? 2
      : question.mode === "frac_compare" ||
          question.mode === "num_compare" ||
          question.mode === "g1_compare" ||
          question.mode === "g1_tens_compare" ||
          question.mode === "geo_angle"
        ? 3
        : difficulty === "hard" && !FIXED_FOUR_MODES.has(question.mode)
          ? 6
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
    expect(WORLDS.multiplication.modes).toHaveLength(6);
    expect(WORLDS.division.modes).toHaveLength(5);
    expect(WORLDS.fractions.modes).toHaveLength(6);
    expect(WORLDS.clock.modes).toHaveLength(5);
    expect(WORLDS.numbers.modes).toHaveLength(5);
    expect(WORLDS.geometry.modes).toHaveLength(5);
    expect(WORLDS.data_money.modes).toHaveLength(3);
    expect(WORLDS.g3_lab.modes).toHaveLength(4);
    expect(WORLDS.mixed.modes).toHaveLength(0);
    expect(WORLDS.g1_counting.modes).toHaveLength(5);
    expect(WORLDS.g1_addition.modes).toHaveLength(5);
    expect(WORLDS.g1_subtraction.modes).toHaveLength(5);
    expect(WORLDS.g1_tens.modes).toHaveLength(4);
    expect(WORLDS.g1_shapes_clock.modes).toHaveLength(5);
    expect(WORLDS.g1_measure.modes).toHaveLength(3);
    expect(WORLDS.g1_stories.modes).toHaveLength(4);
    expect(WORLDS.g1_lab.modes).toHaveLength(4);
    expect(WORLDS.g1_mixed.modes).toHaveLength(0);
  });
});

describe("question generation", () => {
  test("builds valid questions for every mode and difficulty level", () => {
    const levels: EffectiveDifficulty[] = ["easy", "medium", "hard"];
    for (const level of levels) {
      for (const mode of QUESTION_MODES) {
        for (let i = 0; i < 20; i++) {
          expectValidQuestion(makeWorldQuestion(mode, -1, level), level);
        }
      }
    }
  });

  test("steps adaptive difficulty and star rewards properly", () => {
    expect(normalizeDifficulty("invalid")).toBe("adaptive");
    expect(starsForAnswer("easy", false)).toBe(1);
    expect(starsForAnswer("medium", false)).toBe(1);
    expect(starsForAnswer("hard", false)).toBe(2);
    expect(starsForAnswer("easy", true)).toBe(3);

    const s1 = stepAdaptiveDifficulty("easy", 0, true);
    expect(s1).toEqual({ next: "easy", nextStreak: 1, changed: null });
    const s2 = stepAdaptiveDifficulty(s1.next, s1.nextStreak, true);
    expect(s2).toEqual({ next: "medium", nextStreak: 0, changed: "up" });
    const s3 = stepAdaptiveDifficulty("medium", 1, true);
    expect(s3).toEqual({ next: "hard", nextStreak: 0, changed: "up" });
    const s4 = stepAdaptiveDifficulty("hard", 1, false);
    expect(s4).toEqual({ next: "medium", nextStreak: 0, changed: "down" });

    expect(canTypeAnswer(makeWorldQuestion("mul_challenge"))).toBe(true);
    expect(canTypeAnswer(makeWorldQuestion("g1_order_pick"))).toBe(false);
    expect(canTypeAnswer(makeWorldQuestion("g3_match_pairs"))).toBe(false);
    expect(canTypeAnswer(makeWorldQuestion("frac_read"))).toBe(false);
  });

  test("builds the expected question counts", () => {
    expect(buildWorldQuestions("mul_challenge")).toHaveLength(10);
    expect(buildWorldQuestions("mul_speed")).toHaveLength(120);
    expect(buildWorldQuestions("g3_match_pairs")).toHaveLength(3);
    expect(buildWorldQuestions("g1_match_pairs")).toHaveLength(3);
    expect(buildWorldQuestions("g3_balance_scale")).toHaveLength(6);
    expect(buildWorldQuestions("g1_order_sort")).toHaveLength(6);
  });

  test("builds the mixed review quizzes from the fixed pools", () => {
    const mixed = buildWorldQuestions("mixed");
    expect(mixed.map((q) => q.mode)).toEqual([...MIX_MODES]);
    const g1Mixed = buildWorldQuestions("g1_mixed");
    expect(g1Mixed.map((q) => q.mode)).toEqual([...G1_MIX_MODES]);
  });

  test("avoids duplicate questions in a round and consecutive repeats in speed mode", () => {
    const checkedModes = [
      "mul_challenge",
      "mul_visual",
      "div_quiz",
      "frac_read",
      "clock_read",
      "g1_doubles",
      "g1_clock_full",
      "g1_clock_half",
      "g1_add_quiz",
      "g1_sub_quiz",
    ];
    for (const mode of checkedModes) {
      const round = buildWorldQuestions(mode, "medium");
      const sigs = round.map((q) => getQuestionSignature(q));
      expect(new Set(sigs).size).toBe(round.length);
    }

    const speed = buildWorldQuestions("mul_speed", "medium");
    for (let i = 1; i < speed.length; i++) {
      expect(getQuestionSignature(speed[i]!)).not.toBe(getQuestionSignature(speed[i - 1]!));
    }
  });

  test("defines strictly ordered textbook pacing with valid prerequisites for every track", () => {
    const tracks = [
      getWorldKeys("3", "math"),
      getWorldKeys("1", "math"),
      getWorldKeys("1", "farsi"),
      getWorldKeys("3", "farsi"),
    ];
    for (const keys of tracks) {
      keys.forEach((key, idx) => {
        const pacing = getWorldPacing(key);
        expect(pacing).toBeDefined();
        expect(pacing?.order).toBe(idx + 1);
        expect(pacing?.period.length).toBeGreaterThan(0);
        expect(pacing?.chapter.length).toBeGreaterThan(0);
        if (pacing?.requires) {
          const reqIdx = keys.indexOf(pacing.requires as WorldKey);
          expect(reqIdx).toBeGreaterThanOrEqual(0);
          expect(reqIdx).toBeLessThan(idx);
        }
      });
    }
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

  test("keeps new Grade 3 and Grade 1 game modes mathematically consistent", () => {
    for (let i = 0; i < 30; i++) {
      const mul10 = makeWorldQuestion("mul_ten_hundred");
      if (mul10.mode === "mul_ten_hundred") expect(mul10.ans).toBe(mul10.a * mul10.factor);

      const fsub = makeWorldQuestion("frac_sub");
      if (fsub.mode === "frac_sub") {
        expect(fsub.n1).toBeGreaterThan(fsub.n2);
        expect(fsub.ans).toBe(`${fsub.n1 - fsub.n2}/${fsub.den}`);
      }

      const mass = makeWorldQuestion("mass_convert");
      if (mass.mode === "mass_convert") expect(mass.ans).toBe(mass.value * 1000);

      const shop = makeWorldQuestion("money_shop");
      if (shop.mode === "money_shop") {
        if (shop.kind === "sum") {
          expect(shop.ans).toBe(shop.items[0]!.price + shop.items[1]!.price);
        } else {
          expect(shop.paid).toBeGreaterThan(shop.items[0]!.price);
          expect(shop.ans).toBe((shop.paid ?? 0) - shop.items[0]!.price);
        }
      }

      const oddEven = makeWorldQuestion("g1_odd_even");
      if (oddEven.mode === "g1_odd_even") {
        expect(oddEven.ans).toBe(oddEven.count % 2 === 0 ? "زوج" : "فرد");
      }

      const nlAdd = makeWorldQuestion("g1_numline_add");
      if (nlAdd.mode === "g1_numline_add") {
        expect(nlAdd.ans).toBe(nlAdd.start + nlAdd.jump);
        expect(Number(nlAdd.ans)).toBeLessThanOrEqual(nlAdd.maxVal);
      }

      const nlSub = makeWorldQuestion("g1_numline_sub");
      if (nlSub.mode === "g1_numline_sub") {
        expect(nlSub.ans).toBe(nlSub.start - nlSub.jump);
        expect(Number(nlSub.ans)).toBeGreaterThanOrEqual(0);
      }

      const tensMath = makeWorldQuestion("g1_tens_add_sub");
      if (tensMath.mode === "g1_tens_add_sub") {
        const expected =
          tensMath.op === "+"
            ? (tensMath.aTens + tensMath.bTens) * 10
            : (tensMath.aTens - tensMath.bTens) * 10;
        expect(tensMath.ans).toBe(expected);
      }

      const story = makeWorldQuestion("g1_story");
      if (story.mode === "g1_story") {
        expect(story.ans).toBe(story.op === "+" ? story.a + story.b : story.a - story.b);
      }

      const tally = makeWorldQuestion("g1_tally");
      if (tally.mode === "g1_tally") expect(tally.ans).toBe(tally.count);

      const len = makeWorldQuestion("g1_measure_len");
      if (len.mode === "g1_measure_len") expect(len.ans).toBe(len.lengthUnits);
    }
  });
});

describe("companions", () => {
  test("unlocks companions according to strictly increasing star thresholds", () => {
    expect(COMPANIONS.length).toBe(79);
    expect(COMPANIONS.at(-1)?.id).toBe("alien");
    expect(COMPANIONS.at(-1)?.req).toBe(30000);
    expect(COMPANIONS.at(-11)?.id).toBe("dragon");
    expect(COMPANIONS.at(-11)?.req).toBe(20000);
    expect(new Set(COMPANIONS.map((c) => c.icon)).size).toBe(COMPANIONS.length);
    for (let i = 0; i < COMPANIONS.length; i++) {
      expect(COMPANIONS[i]!.req % 50).toBe(0);
      if (i > 0) expect(COMPANIONS[i]!.req).toBeGreaterThan(COMPANIONS[i - 1]!.req);
    }

    const fox = getCompanion("fox");
    const snail = getCompanion("snail");
    const robot = getCompanion("robot");
    const hero = getCompanion("hero");
    const peacock = getCompanion("peacock");
    const dragon = getCompanion("dragon");
    expect(fox).toBeDefined();
    expect(snail).toBeDefined();
    expect(robot).toBeDefined();
    expect(hero).toBeDefined();
    expect(peacock).toBeDefined();
    expect(dragon).toBeDefined();
    if (!fox || !snail || !robot || !hero || !peacock || !dragon) return;
    expect(isUnlocked(fox, 0)).toBe(true);
    expect(isUnlocked(snail, snail.req - 1)).toBe(false);
    expect(isUnlocked(snail, snail.req)).toBe(true);
    expect(isUnlocked(robot, robot.req)).toBe(true);
    expect(isUnlocked(hero, hero.req)).toBe(true);
    expect(isUnlocked(peacock, peacock.req - 1)).toBe(false);
    expect(isUnlocked(peacock, peacock.req)).toBe(true);
    expect(isUnlocked(dragon, 19999)).toBe(false);
    expect(isUnlocked(dragon, 20000)).toBe(true);
  });

  test("falls back safely when storage is unavailable", () => {
    expect(readStars()).toBe(0);
    expect(getSelectedId()).toBe("fox");
    expect(new Set(COMPANIONS.map((c) => c.id)).size).toBe(COMPANIONS.length);
  });
});
