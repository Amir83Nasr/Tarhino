import { afterEach, describe, expect, it } from "bun:test";

import { addStudent, createEmptyData } from "./data";
import {
  applyUpdaters,
  clearLegacyLocalData,
  fetchTeacherData,
  isEmptyAppData,
  LEGACY_STORAGE_KEY,
  putTeacherData,
  readLegacyLocalData,
  type StorageLike,
} from "./teacher-data";
import type { AppData } from "./types";

function memoryStorage(initial: Record<string, string> = {}): StorageLike & {
  values: Record<string, string>;
} {
  const values = { ...initial };
  return {
    values,
    getItem: (key) => values[key] ?? null,
    removeItem: (key) => {
      delete values[key];
    },
  };
}

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("legacy localStorage migration helpers", () => {
  it("reads and clears legacy teacher data", () => {
    const data = addStudent(createEmptyData(), "سارا", "محمدی");
    const storage = memoryStorage({ [LEGACY_STORAGE_KEY]: JSON.stringify(data) });
    const loaded = readLegacyLocalData(storage);
    expect(loaded?.students.map((student) => student.firstName)).toEqual(["سارا"]);
    clearLegacyLocalData(storage);
    expect(readLegacyLocalData(storage)).toBeNull();
  });

  it("returns null for malformed legacy values", () => {
    expect(readLegacyLocalData(memoryStorage({ [LEGACY_STORAGE_KEY]: "{" }))).toBeNull();
    expect(readLegacyLocalData(null)).toBeNull();
  });
});

describe("applyUpdaters and isEmptyAppData", () => {
  it("applies updaters in order and detects empty data", () => {
    const initial = createEmptyData();
    expect(isEmptyAppData(initial)).toBe(true);
    const merged = applyUpdaters(initial, [
      (current) => addStudent(current, "علی", "رضایی"),
      (current) => ({ ...current, profile: { ...current.profile, teacherName: "خانم احمدی" } }),
    ]);
    expect(merged.students).toHaveLength(1);
    expect(merged.profile.teacherName).toBe("خانم احمدی");
    expect(isEmptyAppData(merged)).toBe(false);
  });
});

describe("teacher data API client", () => {
  it("fetches and sanitizes the snapshot", async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          data: { students: [{ id: "s1", firstName: "مریم", lastName: "", createdAt: "x" }] },
          version: 4,
          updatedAt: "2026-12-18T00:00:00.000Z",
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      )) as unknown as typeof fetch;

    const snapshot = await fetchTeacherData();
    expect(snapshot.version).toBe(4);
    expect(snapshot.updatedAt).toBe("2026-12-18T00:00:00.000Z");
    expect(snapshot.data?.students[0]?.firstName).toBe("مریم");
  });

  it("returns the server snapshot on a 409 conflict", async () => {
    const serverData: AppData = addStudent(createEmptyData(), "زهرا", "کریمی");
    let sentBody: unknown;
    globalThis.fetch = (async (_url: RequestInfo | URL, init?: RequestInit) => {
      sentBody = init?.body ? JSON.parse(String(init.body)) : null;
      return new Response(
        JSON.stringify({ error: "conflict", data: serverData, version: 7, updatedAt: null }),
        { status: 409, headers: { "content-type": "application/json" } },
      );
    }) as unknown as typeof fetch;

    const result = await putTeacherData(3, createEmptyData());
    expect(sentBody).toMatchObject({ baseVersion: 3 });
    expect(result.status).toBe("conflict");
    if (result.status === "conflict") {
      expect(result.snapshot.version).toBe(7);
      expect(result.snapshot.data?.students[0]?.firstName).toBe("زهرا");
    }
  });

  it("throws the server error message on failed saves", async () => {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: "ذخیره ناموفق" }), {
        status: 500,
        headers: { "content-type": "application/json" },
      })) as unknown as typeof fetch;

    await expect(putTeacherData(1, createEmptyData())).rejects.toThrow("ذخیره ناموفق");
  });
});
