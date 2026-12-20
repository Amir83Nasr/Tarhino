import { sanitizeAppData } from "./data";
import type { AppData } from "./types";

/** Legacy key used before data moved to PostgreSQL (read once for migration). */
export const LEGACY_STORAGE_KEY = "tarhino.mom-teacher.v1";

export interface StorageLike {
  getItem(key: string): string | null;
  removeItem(key: string): void;
}

export type AppDataUpdater = (current: AppData) => AppData;

export interface TeacherDataSnapshot {
  data: AppData | null;
  version: number;
  updatedAt: string | null;
}

export type SaveResult =
  | { status: "saved"; version: number; updatedAt: string | null }
  | { status: "conflict"; snapshot: TeacherDataSnapshot };

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== "undefined") return window.localStorage;
  } catch {
    // storage can be blocked in private browsing
  }
  return null;
}

/** Reads teacher data left in localStorage before the PostgreSQL migration. */
export function readLegacyLocalData(
  storage: StorageLike | null = getDefaultStorage(),
): AppData | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    return sanitizeAppData(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function clearLegacyLocalData(storage: StorageLike | null = getDefaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // ignore storage failures
  }
}

/** Applies queued updaters in order to a base document (used after a 409 conflict). */
export function applyUpdaters(base: AppData, updaters: readonly AppDataUpdater[]): AppData {
  return updaters.reduce((current, updater) => updater(current), base);
}

export function isEmptyAppData(data: AppData): boolean {
  return (
    data.students.length === 0 &&
    data.tasks.length === 0 &&
    data.lessonPlans.length === 0 &&
    data.weeklySchedule.length === 0 &&
    Object.keys(data.attendance).length === 0 &&
    Object.keys(data.evaluations).length === 0 &&
    data.assessments.length === 0 &&
    Object.keys(data.reportCards).length === 0 &&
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

function parseSnapshot(body: {
  data?: unknown;
  version?: unknown;
  updatedAt?: unknown;
}): TeacherDataSnapshot {
  return {
    data: body.data == null ? null : sanitizeAppData(body.data),
    version: typeof body.version === "number" && Number.isFinite(body.version) ? body.version : 0,
    updatedAt: typeof body.updatedAt === "string" ? body.updatedAt : null,
  };
}

export async function fetchTeacherData(): Promise<TeacherDataSnapshot> {
  const response = await fetch("/api/teacher-data", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(await readError(response, "دریافت داده‌ها از سرور ناموفق بود."));
  }
  const body = (await response.json()) as {
    data?: unknown;
    version?: unknown;
    updatedAt?: unknown;
  };
  return parseSnapshot(body);
}

export async function putTeacherData(baseVersion: number, data: AppData): Promise<SaveResult> {
  const response = await fetch("/api/teacher-data", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ baseVersion, data }),
  });
  if (response.status === 409) {
    try {
      const body = (await response.json()) as {
        data?: unknown;
        version?: unknown;
        updatedAt?: unknown;
      };
      return { status: "conflict", snapshot: parseSnapshot(body) };
    } catch {
      return {
        status: "conflict",
        snapshot: { data: null, version: baseVersion, updatedAt: null },
      };
    }
  }
  if (!response.ok) {
    throw new Error(await readError(response, "ذخیره‌ی داده‌ها روی سرور ناموفق بود."));
  }
  const body = (await response.json()) as { version?: unknown; updatedAt?: unknown };
  return {
    status: "saved",
    version:
      typeof body.version === "number" && Number.isFinite(body.version)
        ? body.version
        : baseVersion + 1,
    updatedAt: typeof body.updatedAt === "string" ? body.updatedAt : null,
  };
}
