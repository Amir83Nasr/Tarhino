"use client";

import { toast } from "@tarhino/ui/primitives/sonner";
import { useCallback, useEffect, useRef, useState } from "react";

import { createEmptyData } from "./data";
import {
  type AppDataUpdater,
  clearLegacyLocalData,
  fetchTeacherData,
  isEmptyAppData,
  putTeacherData,
  readLegacyLocalData,
} from "./teacher-data";
import type { AppData } from "./types";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface AppDataController {
  data: AppData;
  ready: boolean;
  update: (updater: AppDataUpdater) => void;
  loadError: string | null;
  retryLoad: () => void;
  saveStatus: SaveStatus;
  saveError: string | null;
  retrySave: () => void;
}

const SAVE_DEBOUNCE_MS = 500;
const POLL_INTERVAL_MS = 20_000;
const MAX_CONFLICT_RETRIES = 3;

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function useAppData(): AppDataController {
  const [data, setData] = useState<AppData>(() => createEmptyData());
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadTick, setLoadTick] = useState(0);

  const dataRef = useRef<AppData>(data);
  const versionRef = useRef(0);
  const pendingRef = useRef<AppDataUpdater[]>([]);
  const inFlightRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const readyRef = useRef(false);
  const errorToastShownRef = useRef(false);

  const flush = useCallback(async (): Promise<void> => {
    if (inFlightRef.current || pendingRef.current.length === 0) return;
    inFlightRef.current = true;
    let conflicts = 0;
    let failed = false;
    try {
      while (pendingRef.current.length > 0) {
        setSaveStatus("saving");
        const batchCount = pendingRef.current.length;
        const payload = dataRef.current;
        const baseVersion = versionRef.current;
        const result = await putTeacherData(baseVersion, payload);

        if (result.status === "saved") {
          pendingRef.current = pendingRef.current.slice(batchCount);
          versionRef.current = result.version;
          conflicts = 0;
          errorToastShownRef.current = false;
          setSaveError(null);
          continue;
        }

        conflicts += 1;
        if (conflicts > MAX_CONFLICT_RETRIES) {
          failed = true;
          setSaveStatus("error");
          setSaveError("داده روی دستگاه دیگری تغییر کرده است؛ لطفاً دوباره تلاش کنید.");
          return;
        }
        const pending = pendingRef.current.slice();
        let merged = result.snapshot.data ?? createEmptyData();
        for (const updater of pending) merged = updater(merged);
        versionRef.current = result.snapshot.version;
        dataRef.current = merged;
        setData(merged);
      }
      setSaveStatus("saved");
    } catch (error) {
      failed = true;
      const message = errorMessage(error, "ذخیره‌ی داده‌ها روی سرور ناموفق بود.");
      setSaveStatus("error");
      setSaveError(message);
      if (!errorToastShownRef.current) {
        errorToastShownRef.current = true;
        toast.error(message);
      }
    } finally {
      inFlightRef.current = false;
    }
    if (!failed && pendingRef.current.length > 0) void flush();
  }, []);

  useEffect(() => {
    let cancelled = false;
    readyRef.current = false;
    setReady(false);
    setLoadError(null);

    (async () => {
      try {
        const snapshot = await fetchTeacherData();
        if (cancelled) return;
        let version = snapshot.version;
        let resolved: AppData | null = snapshot.data;
        let queuedLegacy = false;

        if (!resolved || snapshot.version === 0) {
          const legacy = readLegacyLocalData();
          if (legacy && !isEmptyAppData(legacy)) {
            try {
              const result = await putTeacherData(snapshot.version, legacy);
              if (cancelled) return;
              if (result.status === "saved") {
                clearLegacyLocalData();
                version = result.version;
                resolved = legacy;
              } else {
                version = result.snapshot.version;
                resolved = result.snapshot.data ?? legacy;
              }
            } catch {
              if (cancelled) return;
              version = snapshot.version;
              resolved = legacy;
              pendingRef.current.push(() => legacy);
              queuedLegacy = true;
            }
          }
        }

        const initial = resolved ?? createEmptyData();
        versionRef.current = version;
        dataRef.current = initial;
        setData(initial);
        readyRef.current = true;
        setReady(true);
        if (queuedLegacy) void flush();
      } catch (error) {
        if (cancelled) return;
        setLoadError(errorMessage(error, "دریافت داده‌ها از سرور ناموفق بود."));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loadTick, flush]);

  useEffect(() => {
    if (!ready) return;

    const refresh = async () => {
      if (!readyRef.current || inFlightRef.current || pendingRef.current.length > 0) return;
      try {
        const snapshot = await fetchTeacherData();
        if (!readyRef.current || inFlightRef.current || pendingRef.current.length > 0) return;
        if (snapshot.version > versionRef.current && snapshot.data) {
          versionRef.current = snapshot.version;
          dataRef.current = snapshot.data;
          setData(snapshot.data);
        }
      } catch {
        // background refresh failures are ignored; the user still has the loaded data
      }
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [ready]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const update = useCallback(
    (updater: AppDataUpdater) => {
      const next = updater(dataRef.current);
      dataRef.current = next;
      setData(next);
      pendingRef.current.push(updater);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        void flush();
      }, SAVE_DEBOUNCE_MS);
    },
    [flush],
  );

  const retryLoad = useCallback(() => {
    setLoadTick((tick) => tick + 1);
  }, []);

  const retrySave = useCallback(() => {
    errorToastShownRef.current = false;
    setSaveError(null);
    void flush();
  }, [flush]);

  return {
    data,
    ready,
    update,
    loadError,
    retryLoad,
    saveStatus,
    saveError,
    retrySave,
  };
}
