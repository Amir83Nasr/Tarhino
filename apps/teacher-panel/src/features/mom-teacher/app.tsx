"use client";

import { Logo } from "@tarhino/ui/layout/logo";
import { cn } from "@tarhino/ui/lib/utils";
import { Button } from "@tarhino/ui/primitives/button";
import { BookOpenCheck, CalendarDays, type LucideIcon, NotebookPen, Settings2 } from "lucide-react";
import { useState } from "react";

import { ClassBook } from "./class-book";
import { updateProfile } from "./data";
import { LessonPlans } from "./lesson-plans";
import { Planner } from "./planner";
import { SettingsDialog } from "./settings-dialog";
import { useAppData } from "./use-app-data";

type TabId = "class" | "planner" | "lesson";

const TABS: readonly { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "class", label: "دفتر معلم", icon: NotebookPen },
  { id: "planner", label: "برنامه‌ریز", icon: CalendarDays },
  { id: "lesson", label: "طرح‌درس", icon: BookOpenCheck },
];

export function TeacherApp() {
  const { data, ready, update, replace } = useAppData();
  const [activeTab, setActiveTab] = useState<TabId>("class");
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none absolute inset-0 print:hidden"
      />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 md:pb-8 print:max-w-none print:p-0">
        <header className="flex items-center justify-between gap-3 pb-4 print:hidden">
          <Logo size="sm" subtitle="مامان‌معلم · پایهٔ سوم" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="تنظیمات و پشتیبان‌گیری"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings2 className="size-5" aria-hidden="true" />
          </Button>
        </header>

        <div
          role="tablist"
          aria-label="بخش‌های مامان‌معلم"
          className="bg-muted mb-4 hidden gap-1 rounded-2xl p-1 md:grid md:grid-cols-3 print:hidden"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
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

        <main className="flex-1">
          {!ready ? (
            <p className="text-muted-foreground py-10 text-center text-sm">
              در حال آماده‌سازی دفتر…
            </p>
          ) : null}
          {ready && activeTab === "class" ? <ClassBook data={data} update={update} /> : null}
          {ready && activeTab === "planner" ? <Planner data={data} update={update} /> : null}
          {ready && activeTab === "lesson" ? <LessonPlans data={data} update={update} /> : null}
        </main>
      </div>

      <nav
        aria-label="ناوبری اصلی"
        className="bg-popover/95 text-popover-foreground fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md md:hidden print:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1 px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => setActiveTab(tab.id)}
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

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        data={data}
        onProfileChange={(profile) => update((current) => updateProfile(current, profile))}
        onReplace={replace}
      />
    </div>
  );
}
