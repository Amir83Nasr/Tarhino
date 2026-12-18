"use client";

import { toast } from "@tarhino/ui/primitives/sonner";
import { useCallback, useEffect, useRef, useState } from "react";

import { createEmptyData, sanitizeAppData } from "./data";
import { loadAppData, saveAppData } from "./storage";
import {
  generateSyncCode,
  isEmptyAppData,
  isValidSyncCode,
  loadSyncCode,
  loadSyncMeta,
  normalizeSyncCode,
  pullBackup,
  pushBackup,
  saveSyncCode,
  saveSyncMeta,
} from "./sync";
import type { AppData } from "./types";

export type SyncStatus = "idle" | "syncing" | "synced" | "error";

export interface AppDataController {
  data: AppData;
  ready: boolean;
  update: (updater: (current: AppData) => AppData) => void;
  replace: (next: AppData) => void;
  syncCode: string | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncedAt: string | null;
  connectSyncCode: (rawCode: string) => Promise<"restored" | "created">;
  retrySync: () => void;
}

const SYNC_DEBOUNCE_MS = 1200;

export function useAppData(): AppDataController {
  const [data, setData] = useState<AppData>(() => createEmptyData());
  const [ready, setReady] = useState(false);
  const [syncCode, setSyncCode] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const saveErrorShown = useRef(false);
  const syncInitialized = useRef(false);
  const applyingRemote = useRef(false);

  useEffect(() => {
    setData(loadAppData());
    setReady(true);
    const storedCode = loadSyncCode();
    const code = storedCode ?? generateSyncCode();
    if (!storedCode) saveSyncCode(code);
    setSyncCode(code);
    const meta = loadSyncMeta();
    setLastSyncedAt(meta.lastSyncedAt);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      saveAppData(data);
    } catch (error) {
      if (!saveErrorShown.current) {
        saveErrorShown.current = true;
        toast.error(error instanceof Error ? error.message : "ذخیره‌سازی محلی ناموفق بود.");
      }
    }
  }, [data, ready]);

  // ── CLOUD SYNC / BACKUP ──────────────────────────────────────────────
  useEffect(() => {
    if (!ready || !syncCode || syncInitialized.current) return;
    syncInitialized.current = true;

    let cancelled = false;
    (async () => {
      setSyncStatus("syncing");
      setSyncError(null);
      try {
        const remote = await pullBackup(syncCode);
        const local = loadAppData();
        const meta = loadSyncMeta();
        if (remote) {
          const remoteData = sanitizeAppData(remote.data);
          const preferRemote =
            isEmptyAppData(local) ||
            (meta.lastSyncedAt !== null && remote.updatedAt > meta.lastSyncedAt);
          if (preferRemote) {
            if (!cancelled) {
              applyingRemote.current = true;
              setData(remoteData);
            }
            saveSyncMeta({ lastSyncedAt: remote.updatedAt });
            if (!cancelled) {
              setLastSyncedAt(remote.updatedAt);
              setSyncStatus("synced");
            }
            applyingRemote.current = false;
            return;
          }
        }
        const saved = await pushBackup(syncCode, local);
        saveSyncMeta({ lastSyncedAt: saved.updatedAt });
        if (!cancelled) {
          setLastSyncedAt(saved.updatedAt);
          setSyncStatus("synced");
        }
      } catch (error) {
        if (!cancelled) {
          setSyncStatus("error");
          setSyncError(error instanceof Error ? error.message : "همگام‌سازی ابری در دسترس نیست.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, syncCode]);

  useEffect(() => {
    if (!ready || !syncCode || !syncInitialized.current) return;
    if (applyingRemote.current) return;
    const timer = window.setTimeout(async () => {
      setSyncStatus("syncing");
      try {
        const saved = await pushBackup(syncCode, data);
        saveSyncMeta({ lastSyncedAt: saved.updatedAt });
        setLastSyncedAt(saved.updatedAt);
        setSyncStatus("synced");
        setSyncError(null);
      } catch (error) {
        setSyncStatus("error");
        setSyncError(error instanceof Error ? error.message : "همگام‌سازی ابری ناموفق بود.");
      }
    }, SYNC_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [data, ready, syncCode, retryTick]);

  const connectSyncCode = useCallback(async (rawCode: string): Promise<"restored" | "created"> => {
    const code = normalizeSyncCode(rawCode);
    if (!isValidSyncCode(code)) {
      throw new Error("کد همگام‌سازی نامعتبر است.");
    }
    setSyncStatus("syncing");
    setSyncError(null);
    try {
      const remote = await pullBackup(code);
      syncInitialized.current = true;
      saveSyncCode(code);
      setSyncCode(code);
      if (remote) {
        const restored = sanitizeAppData(remote.data);
        applyingRemote.current = true;
        setData(restored);
        saveSyncMeta({ lastSyncedAt: remote.updatedAt });
        setLastSyncedAt(remote.updatedAt);
        setSyncStatus("synced");
        applyingRemote.current = false;
        return "restored";
      }
      const current = loadAppData();
      const saved = await pushBackup(code, current);
      saveSyncMeta({ lastSyncedAt: saved.updatedAt });
      setLastSyncedAt(saved.updatedAt);
      setSyncStatus("synced");
      return "created";
    } catch (error) {
      setSyncStatus("error");
      const message = error instanceof Error ? error.message : "همگام‌سازی ابری ناموفق بود.";
      setSyncError(message);
      throw new Error(message);
    }
  }, []);

  const retrySync = useCallback(() => {
    setRetryTick((tick) => tick + 1);
  }, []);

  const update = useCallback((updater: (current: AppData) => AppData) => {
    setData((current) => updater(current));
  }, []);

  const replace = useCallback((next: AppData) => {
    setData(next);
  }, []);

  return {
    data,
    ready,
    update,
    replace,
    syncCode,
    syncStatus,
    syncError,
    lastSyncedAt,
    connectSyncCode,
    retrySync,
  };
}
