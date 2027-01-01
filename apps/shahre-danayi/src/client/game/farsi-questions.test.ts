import { describe, expect, it } from "bun:test";

import {
  COMBINATION_CONSONANTS,
  COMBINATION_WORD_ITEMS,
  LETTER_ENTRIES,
  PERSIAN_ALPHABET,
  SPELLING_CHOICE_ITEMS,
  SPOT_DIFF_WORD_PAIRS,
  TWO_PART_COMB_ITEMS,
  WORD_BANK,
} from "./farsi-data";
import {
  buildWorldQuestions,
  getQuestionSignature,
  INTERACTIVE_MODES,
  makeWorldQuestion,
} from "./farsi-questions";
import { FARSI_G1_WORLD_KEYS, WORLDS } from "./worlds";

describe("farsi-data integrity", () => {
  it("contains all 32 Persian alphabet letters", () => {
    expect(PERSIAN_ALPHABET.length).toBe(32);
    expect(LETTER_ENTRIES.length).toBe(32);
  });

  it("has non-empty syllables for every word", () => {
    for (const w of WORD_BANK) {
      expect(w.word.length).toBeGreaterThan(0);
      expect(w.syllables.length).toBeGreaterThan(0);
    }
  });

  it("has valid spelling choice items with distinct distractors", () => {
    expect(SPELLING_CHOICE_ITEMS.length).toBeGreaterThanOrEqual(50);
    for (const item of SPELLING_CHOICE_ITEMS) {
      expect(item.wrong.length).toBe(3);
      expect(item.wrong).not.toContain(item.correct);
      expect(new Set(item.wrong).size).toBe(3);
    }
  });

  it("has valid combination table and word datasets", () => {
    expect(COMBINATION_CONSONANTS.length).toBeGreaterThanOrEqual(30);
    for (const c of COMBINATION_CONSONANTS) {
      expect(Object.values(c.forms).length).toBe(6);
      for (const f of Object.values(c.forms)) {
        expect(f.length).toBeGreaterThan(0);
      }
    }
    expect(COMBINATION_WORD_ITEMS.length).toBeGreaterThanOrEqual(40);
    expect(TWO_PART_COMB_ITEMS.length).toBeGreaterThanOrEqual(30);
  });

  it("has valid spot-the-difference word pairs", () => {
    expect(SPOT_DIFF_WORD_PAIRS.length).toBeGreaterThanOrEqual(40);
    for (const pair of SPOT_DIFF_WORD_PAIRS) {
      expect(pair.same).not.toBe(pair.diff);
    }
  });
});

describe("farsi question engine", () => {
  it("generates valid questions for every farsi world mode", () => {
    for (const worldKey of FARSI_G1_WORLD_KEYS) {
      const world = WORLDS[worldKey];
      const modes = world.modes.length > 0 ? world.modes.map((m) => m.key) : [worldKey];

      for (const modeKey of modes) {
        for (const diff of ["easy", "medium", "hard"] as const) {
          const q = makeWorldQuestion(modeKey, diff);
          expect(q.prompt.length).toBeGreaterThan(0);

          if (INTERACTIVE_MODES.has(modeKey)) {
            expect(q.interactive).toBeDefined();
          } else {
            expect(q.options.length).toBeGreaterThanOrEqual(2);
            expect(q.options).toContain(q.answer);
          }
        }
      }
    }
  });

  it("builds 15 questions for the mixed review quiz", () => {
    const questions = buildWorldQuestions("farsi_mixed", "medium");
    expect(questions.length).toBe(15);
    expect(new Set(questions.map((q) => q.mode)).size).toBe(15);
  });

  it("avoids duplicate questions within a single round for every Grade 1 Persian mode", () => {
    for (const worldKey of FARSI_G1_WORLD_KEYS) {
      const world = WORLDS[worldKey];
      for (const mode of world.modes) {
        const round = buildWorldQuestions(mode.key, "medium");
        const sigs = round.map((q) => getQuestionSignature(q));
        expect(new Set(sigs).size).toBe(round.length);
      }
    }
  });

  it("builds 5 rounds for interactive lab modes", () => {
    for (const modeKey of INTERACTIVE_MODES) {
      const questions = buildWorldQuestions(modeKey, "easy");
      expect(questions.length).toBe(5);
    }
  });

  it("does not leak the correct spelling in spl_choose prompts", () => {
    for (let i = 0; i < 30; i++) {
      const q = makeWorldQuestion("spl_choose", "medium");
      expect(q.prompt).not.toContain(q.answer);
      expect(q.options).toContain(q.answer);
    }
  });

  it("puts exactly one different word in spl_spot_diff grids", () => {
    for (const diff of ["easy", "medium", "hard"] as const) {
      const q = makeWorldQuestion("spl_spot_diff", diff);
      expect(q.spotDiff).toBe(true);
      const matches = q.options.filter((o) => o === q.answer);
      const others = q.options.filter((o) => o !== q.answer);
      expect(matches.length).toBe(1);
      expect(others.length).toBeGreaterThanOrEqual(5);
      expect(new Set(others).size).toBe(1);
    }
  });
});
