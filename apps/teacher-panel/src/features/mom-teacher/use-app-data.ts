"use client";

import { toast } from "@tarhino/ui/primitives/sonner";
import { useCallback, useEffect, useRef, useState } from "react";

import { createEmptyData } from "./data";
import { loadAppData, saveAppData } from "./storage";
import type { AppData } from "./types";

export interface AppDataController {
  data: AppData;
  ready: boolean;
  update: (updater: (current: AppData) => AppData) => void;
  replace: (next: AppData) => void;
}

export function useAppData(): AppDataController {
  const [data, setData] = useState<AppData>(() => createEmptyData());
  const [ready, setReady] = useState(false);
  const saveErrorShown = useRef(false);

  useEffect(() => {
    setData(loadAppData());
    setReady(true);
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

  const update = useCallback((updater: (current: AppData) => AppData) => {
    setData((current) => updater(current));
  }, []);

  const replace = useCallback((next: AppData) => {
    setData(next);
  }, []);

  return { data, ready, update, replace };
}
