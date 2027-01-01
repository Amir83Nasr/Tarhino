import { describe, expect, it } from "bun:test";

import {
  G3_HOMOPHONE_ITEMS,
  G3_POEM_ITEMS,
  G3_PROVERB_ITEMS,
  G3_READING_ITEMS,
  G3_SENTENCE_FILL_ITEMS,
  G3_SPELLING_ITEMS,
  G3_SYNONYMS,
  G3_WORD_BANK,
  G3_WORD_FAMILY_ITEMS,
} from "./farsi-g3-data";
import {
  buildWorldQuestions,
  getQuestionSignature,
  INTERACTIVE_MODES,
  makeWorldQuestion,
} from "./farsi-questions";
import {
  FARSI_G3_WORLD_KEYS,
  getHeroMeta,
  getWorldKeys,
  getWorldSubject,
  SUBJECTS_BY_GRADE,
  WORLDS,
} from "./worlds";

describe("farsi grade 3 data integrity", () => {
  it("has unique synonyms and non-empty words", () => {
    expect(G3_SYNONYMS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(G3_SYNONYMS.map((x) => x.word)).size).toBe(G3_SYNONYMS.length);
    expect(new Set(G3_SYNONYMS.map((x) => x.synonym)).size).toBe(G3_SYNONYMS.length);
  });

  it("keeps answers inside options for every multiple-choice pool", () => {
    for (const item of G3_SPELLING_ITEMS) {
      expect(item.wrong).not.toContain(item.correct);
      expect(item.wrong.length).toBeGreaterThanOrEqual(3);
    }
    for (const item of G3_READING_ITEMS) {
      expect(item.options).toContain(item.answer);
    }
    for (const item of G3_SENTENCE_FILL_ITEMS) {
      expect(item.options).toContain(item.answer);
      expect(item.template).toContain("___");
    }
    for (const item of G3_POEM_ITEMS) {
      expect(item.options).toContain(item.answer);
      expect(item.template).toContain("___");
    }
    for (const item of G3_HOMOPHONE_ITEMS) {
      expect(item.options).toContain(item.answer);
    }
    for (const item of G3_WORD_FAMILY_ITEMS) {
      expect(item.options).toContain(item.answer);
    }
    expect(new Set(G3_PROVERB_ITEMS.map((x) => x.meaning)).size).toBe(G3_PROVERB_ITEMS.length);
    expect(G3_WORD_BANK.length).toBeGreaterThanOrEqual(30);
  });
});

describe("farsi grade 3 subject wiring", () => {
  it("offers Persian for grade 3 alongside math", () => {
    expect(SUBJECTS_BY_GRADE["3"]).toEqual(["math", "farsi"]);
    expect(getWorldKeys("3", "farsi")).toEqual(FARSI_G3_WORLD_KEYS);
    expect(getHeroMeta("3", "farsi").mixedWorldKey).toBe("g3f_mixed");
    for (const key of FARSI_G3_WORLD_KEYS) {
      expect(WORLDS[key].grade).toBe("3");
      expect(getWorldSubject(key)).toBe("farsi");
    }
  });
});

describe("farsi grade 3 question engine", () => {
  it("generates valid questions for every grade 3 Persian world mode", () => {
    for (const worldKey of FARSI_G3_WORLD_KEYS) {
      const world = WORLDS[worldKey];
      const modes = world.modes.length > 0 ? world.modes.map((m) => m.key) : [worldKey];

      for (const modeKey of modes) {
        for (const diff of ["easy", "medium", "hard"] as const) {
          const q = makeWorldQuestion(modeKey, diff);
          expect(q.prompt.length).toBeGreaterThan(0);
          expect(q.explain.length).toBeGreaterThan(0);

          if (INTERACTIVE_MODES.has(modeKey)) {
            expect(q.interactive).toBeDefined();
            expect(q.options).toHaveLength(0);
          } else {
            expect(q.options.length).toBeGreaterThanOrEqual(2);
            expect(q.options).toContain(q.answer);
            expect(new Set(q.options).size).toBe(q.options.length);
          }
        }
      }
    }
  });

  it("builds 15 mixed review questions and 5 interactive rounds", () => {
    const mixed = buildWorldQuestions("g3f_mixed", "medium");
    expect(mixed).toHaveLength(15);
    expect(new Set(mixed.map((q) => q.mode)).size).toBe(15);
    expect(buildWorldQuestions("g3f_match", "medium")).toHaveLength(5);
    expect(buildWorldQuestions("g3f_word_builder", "hard")).toHaveLength(5);
    expect(buildWorldQuestions("g3f_sentence_train", "easy")).toHaveLength(5);
  });

  it("avoids duplicate questions within a single round for every Grade 3 Persian mode", () => {
    for (const worldKey of FARSI_G3_WORLD_KEYS) {
      const world = WORLDS[worldKey];
      for (const mode of world.modes) {
        const round = buildWorldQuestions(mode.key, "medium");
        const sigs = round.map((q) => getQuestionSignature(q));
        expect(new Set(sigs).size).toBe(round.length);
      }
    }
  });
});
