import type { StorageLike } from "./storage";
import type { AppData } from "./types";

export const SYNC_CODE_KEY = "tarhino.sync-code.v1";
export const SYNC_META_KEY = "tarhino.sync-meta.v1";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_PATTERN = /^[A-Z0-9-]{8,64}$/;

export function normalizeSyncCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidSyncCode(code: string): boolean {
  return CODE_PATTERN.test(code);
}

/** یک کد همگام‌سازی خوانا به شکل `XXXX-XXXX-XXXX` می‌سازد. */
export function generateSyncCode(
  fill: (target: Uint8Array) => Uint8Array = (target) => crypto.getRandomValues(target),
): string {
  const bytes = fill(new Uint8Array(12));
  let raw = "";
  for (const byte of bytes) {
    raw += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== "undefined") return window.localStorage;
  } catch {
    // storage can be blocked in private browsing
  }
  return null;
}

export function loadSyncCode(storage: StorageLike | null = getDefaultStorage()): string | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(SYNC_CODE_KEY);
    return raw ? normalizeSyncCode(raw) : null;
  } catch {
    return null;
  }
}

export function saveSyncCode(
  code: string,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(SYNC_CODE_KEY, normalizeSyncCode(code));
  } catch {
    // ignore storage failures; sync still works for this session
  }
}

export interface SyncMeta {
  lastSyncedAt: string | null;
}

export function loadSyncMeta(storage: StorageLike | null = getDefaultStorage()): SyncMeta {
  if (!storage) return { lastSyncedAt: null };
  try {
    const raw = storage.getItem(SYNC_META_KEY);
    if (!raw) return { lastSyncedAt: null };
    const parsed = JSON.parse(raw) as { lastSyncedAt?: unknown };
    return {
      lastSyncedAt: typeof parsed.lastSyncedAt === "string" ? parsed.lastSyncedAt : null,
    };
  } catch {
    return { lastSyncedAt: null };
  }
}

export function saveSyncMeta(
  meta: SyncMeta,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(SYNC_META_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

/** داده‌ی معناداری ندارد (برای تصمیم بازیابی خودکار روی دستگاه جدید). */
export function isEmptyAppData(data: AppData): boolean {
  return (
    data.students.length === 0 &&
    data.tasks.length === 0 &&
    data.lessonPlans.length === 0 &&
    data.weeklySchedule.length === 0 &&
    Object.keys(data.attendance).length === 0 &&
    Object.keys(data.evaluations).length === 0 &&
    Object.keys(data.customHolidays).length === 0 &&
    data.profile.teacherName.trim() === "" &&
    data.profile.schoolName.trim() === ""
  );
}

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === "string") return body.error;
  } catch {
    // ignore non-JSON responses
  }
  return fallback;
}

export async function pushBackup(code: string, data: AppData): Promise<{ updatedAt: string }> {
  const response = await fetch("/api/backup", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, data }),
  });
  if (!response.ok) {
    throw new Error(await readError(response, "ذخیره‌ی پشتیبان ابری ناموفق بود."));
  }
  const body = (await response.json()) as { updatedAt?: unknown };
  return {
    updatedAt: typeof body.updatedAt === "string" ? body.updatedAt : new Date().toISOString(),
  };
}

export async function pullBackup(
  code: string,
): Promise<{ data: unknown; updatedAt: string } | null> {
  const response = await fetch(`/api/backup?code=${encodeURIComponent(code)}`, {
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(await readError(response, "دریافت پشتیبان ابری ناموفق بود."));
  }
  const body = (await response.json()) as {
    backup?: { data?: unknown; updatedAt?: unknown };
  };
  if (!body.backup) return null;
  return {
    data: body.backup.data,
    updatedAt:
      typeof body.backup.updatedAt === "string" ? body.backup.updatedAt : new Date().toISOString(),
  };
}
