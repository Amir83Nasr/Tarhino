"use client";

import { ClipboardCheck, ClipboardList, FileText, Users } from "lucide-react";
import { useState } from "react";

import { type AppTab, AppTabs } from "./app-tabs";
import { ClassPanel, type ClassView } from "./class-book";
import { SaveStatus } from "./save-status";
import { useAppData } from "./use-app-data";

type TabId = ClassView;

const TABS: readonly AppTab<TabId>[] = [
  { id: "students", label: "دانش‌آموزان", icon: Users },
  { id: "attendance", label: "حضور و غیاب", icon: ClipboardCheck },
  { id: "evaluation", label: "ارزشیابی", icon: ClipboardList },
  { id: "report", label: "کارنامه", icon: FileText },
];

export function TeacherApp() {
  const { data, ready, update, loadError, retryLoad, saveStatus, saveError, retrySave } =
    useAppData();
  const [activeTab, setActiveTab] = useState<TabId>("students");

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none absolute inset-0 print:hidden"
      />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 md:pb-8 print:max-w-none print:p-0">
        <AppTabs
          tabs={TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
          label="بخش‌های کلاس معلم"
        />

        <SaveStatus status={saveStatus} error={saveError} onRetry={retrySave} />

        <main className="flex-1">
          {!ready ? (
            loadError ? (
              <div className="py-10 text-center">
                <p className="text-destructive text-sm">{loadError}</p>
                <button
                  type="button"
                  onClick={retryLoad}
                  className="mt-3 rounded-xl border px-4 py-2 text-sm"
                >
                  تلاش دوباره
                </button>
              </div>
            ) : (
              <p className="text-muted-foreground py-10 text-center text-sm">
                در حال آماده‌سازی کلاس معلم…
              </p>
            )
          ) : (
            <ClassPanel view={activeTab} data={data} update={update} />
          )}
        </main>
      </div>
    </div>
  );
}
