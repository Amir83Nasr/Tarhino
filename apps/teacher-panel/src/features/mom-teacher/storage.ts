import { createEmptyData, sanitizeAppData } from "./data";
import type { AppData } from "./types";

export const STORAGE_KEY = "tarhino.mom-teacher.v1";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== "undefined") return window.localStorage;
  } catch {
    // storage can be blocked in private browsing
  }
  return null;
}

/** خواندن داده‌های محلی از حافظه‌ی مرورگر؛ در صورت خرابی، داده‌ی خالی برمی‌گرداند. */
export function loadAppData(storage: StorageLike | null = getDefaultStorage()): AppData {
  if (!storage) return createEmptyData();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyData();
    return sanitizeAppData(JSON.parse(raw));
  } catch {
    return createEmptyData();
  }
}

export function saveAppData(
  data: AppData,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // warn callers through the toast layer instead of crashing the app
    throw new Error("ذخیره‌سازی محلی ناموفق بود؛ حافظه‌ی مرورگر را بررسی کنید.");
  }
}

/** خروجی پشتیبان قابل انتقال (همگام‌سازی دستی بین دستگاه‌ها). */
export function exportBackup(data: AppData, now: Date = new Date()): string {
  return JSON.stringify(
    {
      app: "tarhino-mom-teacher",
      version: 1,
      exportedAt: now.toISOString(),
      data,
    },
    null,
    2,
  );
}

/** ورودی پشتیبان؛ هم فایل خروجی و هم داده‌ی خام ذخیره‌شده را می‌پذیرد. */
export function parseBackup(text: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("فایل پشتیبان معتبر نیست.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("فایل پشتیبان معتبر نیست.");
  }
  const record = parsed as Record<string, unknown>;
  const payload = "data" in record ? record.data : record;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("فایل پشتیبان معتبر نیست.");
  }
  return sanitizeAppData(payload);
}
