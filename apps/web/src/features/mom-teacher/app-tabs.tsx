"use client";

import { cn } from "@tarhino/ui/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface AppTab<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface AppTabsProps<T extends string> {
  tabs: readonly AppTab<T>[];
  activeTab: T;
  onChange: (tab: T) => void;
  label: string;
}

/** ناوبری بخش‌ها: تب‌بار بالای دسکتاپ و نوار پایین موبایل. */
export function AppTabs<T extends string>({ tabs, activeTab, onChange, label }: AppTabsProps<T>) {
  const columns = { gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` };

  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        className="bg-muted mb-4 hidden gap-1 rounded-2xl p-1 md:grid print:hidden"
        style={columns}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={cn(
                "focus-visible:ring-ring/50 flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3",
                active
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <nav
        aria-label="ناوبری اصلی"
        className="bg-popover/95 text-popover-foreground fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md md:hidden print:hidden"
      >
        <div
          className="mx-auto grid max-w-md gap-1 px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
          style={columns}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onChange(tab.id)}
                className={cn(
                  "focus-visible:ring-ring/50 flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
