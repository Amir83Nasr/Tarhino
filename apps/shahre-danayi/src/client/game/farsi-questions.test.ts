import { describe, expect, it } from "bun:test";

import { LETTER_ENTRIES, PERSIAN_ALPHABET, WORD_BANK } from "./farsi-data";
import { buildWorldQuestions, INTERACTIVE_MODES, makeWorldQuestion } from "./farsi-questions";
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
  });

  it("builds 5 rounds for interactive lab modes", () => {
    for (const modeKey of INTERACTIVE_MODES) {
      const questions = buildWorldQuestions(modeKey, "easy");
      expect(questions.length).toBe(5);
    }
  });
});
