import { describe, expect, it } from "bun:test";

import { addStudent, addTask, createEmptyData, getStudentFullName } from "./data";
import {
  exportBackup,
  loadAppData,
  parseBackup,
  saveAppData,
  STORAGE_KEY,
  type StorageLike,
} from "./storage";
import type { AppData } from "./types";

function memoryStorage(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
  };
}

describe("local storage", () => {
  it("round-trips app data through the storage key", () => {
    const storage = memoryStorage();
    let data = addStudent(createEmptyData(), "سارا", "محمدی");
    data = addTask(data, { title: "تکلیف ریاضی", day: "1405-09-27", category: "school" });

    saveAppData(data, storage);
    expect(storage.map.has(STORAGE_KEY)).toBe(true);

    const loaded = loadAppData(storage);
    expect(loaded.students.map(getStudentFullName)).toEqual(["سارا محمدی"]);
    expect(loaded.tasks[0]?.title).toBe("تکلیف ریاضی");
  });

  it("returns empty data for missing or corrupted storage", () => {
    const storage = memoryStorage();
    expect(loadAppData(storage)).toEqual(createEmptyData());

    storage.map.set(STORAGE_KEY, "{broken json");
    expect(loadAppData(storage)).toEqual(createEmptyData());

    storage.map.set(STORAGE_KEY, JSON.stringify({ students: "nope" }));
    expect(loadAppData(storage)).toEqual(createEmptyData());
  });

  it("reports write failures with a Persian message", () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(() => saveAppData(createEmptyData(), storage)).toThrow("ذخیره‌سازی محلی ناموفق بود");
  });
});

describe("backup import/export", () => {
  it("exports an envelope and restores it", () => {
    let data = addStudent(createEmptyData(), "علی", "کریمی");
    data = addTask(data, { title: "جلسه", day: "1405-09-28", category: "hosseiniyeh" });
    const backup = exportBackup(data, new Date("2026-12-18T00:00:00.000Z"));
    expect(backup).toContain('"app": "tarhino-mom-teacher"');

    const restored = parseBackup(backup);
    expect(restored.students.map(getStudentFullName)).toEqual(["علی کریمی"]);
    expect(restored.tasks.map((task) => task.title)).toEqual(["جلسه"]);
  });

  it("accepts raw app data as well as envelopes", () => {
    const data: AppData = createEmptyData();
    const restored = parseBackup(JSON.stringify(data));
    expect(restored).toEqual(data);
  });

  it("rejects malformed backup files", () => {
    expect(() => parseBackup("not json")).toThrow("فایل پشتیبان معتبر نیست");
    expect(() => parseBackup("[]")).toThrow("فایل پشتیبان معتبر نیست");
    expect(() => parseBackup('{"data": 42}')).toThrow("فایل پشتیبان معتبر نیست");
  });
});
