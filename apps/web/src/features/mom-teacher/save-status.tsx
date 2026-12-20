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
    // شناور و خارج از جریان صفحه تا ظاهر و محو شدنش چیدمان را جابه‌جا نکند.
    return (
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-[calc(4.5rem+env(safe-area-inset-top))] z-40 flex justify-center print:hidden"
      >
        <span className="border-border bg-background/95 text-muted-foreground animate-in fade-in-0 rounded-full border px-3 py-1 text-xs shadow-sm backdrop-blur">
          در حال ذخیره…
        </span>
      </div>
    );
  }
  return null;
}
