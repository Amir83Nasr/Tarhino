import { describe, expect, it } from "bun:test";

import { createEmptyData } from "./data";
import type { StorageLike } from "./storage";
import {
  generateSyncCode,
  isEmptyAppData,
  isValidSyncCode,
  loadSyncCode,
  loadSyncMeta,
  normalizeSyncCode,
  saveSyncCode,
  saveSyncMeta,
} from "./sync";

function memoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe("sync code helpers", () => {
  it("generates a valid grouped code", () => {
    const code = generateSyncCode((target) => target.fill(7));
    expect(code).toBe("HHHH-HHHH-HHHH");
    expect(isValidSyncCode(code)).toBe(true);
  });

  it("normalizes and validates user input", () => {
    expect(normalizeSyncCode(" abcd-efgh-2345 ")).toBe("ABCD-EFGH-2345");
    expect(isValidSyncCode("ABCD-EFGH-2345")).toBe(true);
    expect(isValidSyncCode("short")).toBe(false);
    expect(isValidSyncCode("has space")).toBe(false);
  });

  it("persists code and metadata in storage", () => {
    const storage = memoryStorage();
    expect(loadSyncCode(storage)).toBeNull();
    saveSyncCode("abcd-efgh-2345", storage);
    expect(loadSyncCode(storage)).toBe("ABCD-EFGH-2345");
    saveSyncMeta({ lastSyncedAt: "2026-01-01T00:00:00.000Z" }, storage);
    expect(loadSyncMeta(storage)).toEqual({ lastSyncedAt: "2026-01-01T00:00:00.000Z" });
  });
});

describe("isEmptyAppData", () => {
  it("treats fresh data as empty and any entry as non-empty", () => {
    const empty = createEmptyData();
    expect(isEmptyAppData(empty)).toBe(true);
    expect(
      isEmptyAppData({ ...empty, profile: { ...empty.profile, teacherName: "خانم رضایی" } }),
    ).toBe(false);
    expect(
      isEmptyAppData({
        ...empty,
        tasks: [
          {
            id: "1",
            title: "x",
            day: "1405-01-01",
            category: "school",
            time: "",
            done: false,
            createdAt: "",
          },
        ],
      }),
    ).toBe(false);
  });
});
