"use client";

import type { SaveStatus as SaveStatusValue } from "./use-app-data";

interface SaveStatusProps {
  status: SaveStatusValue;
  error: string | null;
  onRetry: () => void;
}

export function SaveStatus({ status, error, onRetry }: SaveStatusProps) {
  if (status === "error") {
    return (
      <div
        role="alert"
        className="border-destructive/40 bg-destructive/10 text-destructive mb-3 flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs"
      >
        <span>{error ?? "ذخیره‌ی داده‌ها ناموفق بود."}</span>
        <button
          type="button"
          onClick={onRetry}
          className="border-destructive/40 shrink-0 rounded-lg border px-2 py-1 font-medium"
        >
          تلاش دوباره
        </button>
      </div>
    );
  }
  if (status === "saving") {
    return (
      <p aria-live="polite" className="text-muted-foreground mb-3 text-xs">
        در حال ذخیره…
      </p>
    );
  }
  return null;
}
