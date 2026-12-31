import { describe, expect, test } from "bun:test";

import { getNewlyUnlockedCompanion } from "./companions";

describe("getNewlyUnlockedCompanion", () => {
  test("returns undefined when no new companion threshold is crossed", () => {
    expect(getNewlyUnlockedCompanion(0, 10)).toBeUndefined();
    expect(getNewlyUnlockedCompanion(50, 99)).toBeUndefined();
    expect(getNewlyUnlockedCompanion(20000, 20010)).toBeUndefined();
  });

  test("returns the newly unlocked companion when reaching its exact star requirement", () => {
    expect(getNewlyUnlockedCompanion(49, 50)?.id).toBe("chick");
    expect(getNewlyUnlockedCompanion(98, 100)?.id).toBe("snail");
  });

  test("returns the highest newly unlocked companion when crossing multiple thresholds", () => {
    expect(getNewlyUnlockedCompanion(40, 160)?.id).toBe("mouse");
  });
});
