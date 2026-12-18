"use client";

import { useCallback, useState } from "react";

import { parseTab, tabUrl } from "@/lib/tab-url";

/** نگه‌داشتن تب فعال در query string تا رفرش صفحه تب را جابه‌جا نکند. */
export function usePersistentTab<T extends string>(
  tabs: readonly T[],
  fallback: T,
  initialTab?: T,
): [T, (tab: T) => void] {
  const [activeTab, setActiveTab] = useState<T>(() => parseTab(tabs, initialTab ?? null, fallback));

  const changeTab = useCallback(
    (tab: T) => {
      setActiveTab(tab);
      window.history.replaceState(
        window.history.state,
        "",
        tabUrl(window.location.href, tab, fallback),
      );
    },
    [fallback],
  );

  return [activeTab, changeTab];
}
