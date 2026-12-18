"use client";

import { BookOpenCheck, CalendarDays, CalendarRange } from "lucide-react";

import { type AppTab, AppTabs } from "./app-tabs";
import { LessonPlans } from "./lesson-plans";
import { PlannerPanelSkeleton } from "./loading-skeletons";
import { Planner } from "./planner";
import { SaveStatus } from "./save-status";
import { type PlannerTab } from "./tab-param";
import { usePersistentTab } from "./tab-state";
import { useAppData } from "./use-app-data";
import { WeeklySchedule } from "./weekly-schedule";

type TabId = PlannerTab;

const TABS: readonly AppTab<TabId>[] = [
  { id: "calendar", label: "تقویم", icon: CalendarDays },
  { id: "weekly", label: "برنامه‌ی هفتگی", icon: CalendarRange },
  { id: "lesson", label: "طرح‌درس", icon: BookOpenCheck },
];

const TAB_IDS: readonly TabId[] = TABS.map((tab) => tab.id);

export function PlannerApp({ initialTab }: { initialTab?: TabId }) {
  const { data, ready, update, loadError, retryLoad, saveStatus, saveError, retrySave } =
    useAppData();
  const [activeTab, setActiveTab] = usePersistentTab(TAB_IDS, "calendar", initialTab);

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
          label="بخش‌های برنامه‌ریز معلم"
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
              <PlannerPanelSkeleton view={activeTab} />
            )
          ) : null}
          {ready && activeTab === "calendar" ? <Planner data={data} update={update} /> : null}
          {ready && activeTab === "weekly" ? <WeeklySchedule data={data} update={update} /> : null}
          {ready && activeTab === "lesson" ? <LessonPlans data={data} update={update} /> : null}
        </main>
      </div>
    </div>
  );
}
