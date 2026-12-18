import { Skeleton } from "@tarhino/ui/primitives/skeleton";

import type { ClassTab, PlannerTab } from "./tab-param";

const SKELETON_ROWS = [0, 1, 2, 3, 4, 5];
const SKELETON_WEEKDAY_ROWS = [0, 1, 2, 3, 4];
const SKELETON_WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];
const SKELETON_TASKS = [0, 1, 2];
const SKELETON_CHIPS = [0, 1, 2, 3];
const SKELETON_SUBJECTS = [0, 1, 2];
const SKELETON_LEVELS = [0, 1, 2, 3];
const SKELETON_SCHOOL_DAYS = [0, 1, 2, 3, 4];
const SKELETON_PLANS = [0, 1, 2, 3];
const SKELETON_REPORT_ROWS = [0, 1, 2, 3, 4];

function StudentChipsSkeleton() {
  return (
    <div className="flex gap-2 overflow-hidden">
      {SKELETON_CHIPS.map((chip) => (
        <div
          key={chip}
          className="border-border bg-background flex h-11 shrink-0 items-center gap-2 rounded-xl border px-3"
        >
          <Skeleton className="size-6 rounded-md" />
          <Skeleton className="h-3.5 w-20" />
        </div>
      ))}
    </div>
  );
}

function StudentsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {SKELETON_ROWS.map((row) => (
        <div
          key={row}
          className="bg-card ring-foreground/10 flex items-center gap-3 rounded-2xl border p-3 ring-1 sm:p-3.5"
        >
          <Skeleton className="size-9 shrink-0 rounded-xl" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <Skeleton className="size-8 shrink-0 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function AttendanceSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-2xl border p-4 ring-1 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Skeleton className="size-9 rounded-xl" />
            <Skeleton className="size-9 rounded-xl" />
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-14" />
          </div>
          <Skeleton className="h-8 w-14 rounded-xl" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-5 w-14 rounded-md" />
            <Skeleton className="h-5 w-14 rounded-md" />
            <Skeleton className="h-5 w-16 rounded-md" />
          </div>
          <Skeleton className="h-8 w-20 rounded-xl" />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {SKELETON_ROWS.map((row) => (
          <div
            key={row}
            className="bg-card ring-foreground/10 flex items-center gap-2 rounded-2xl border px-3 py-2 ring-1 sm:gap-3 sm:px-3.5 sm:py-2.5"
          >
            <Skeleton className="size-8 shrink-0 rounded-lg" />
            <Skeleton className="h-4 min-w-0 flex-1" />
            <div className="grid shrink-0 grid-cols-2 gap-1">
              <Skeleton className="h-10 w-16 rounded-xl sm:h-8" />
              <Skeleton className="h-10 w-16 rounded-xl sm:h-8" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EvaluationSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <StudentChipsSkeleton />
      <div className="bg-card ring-foreground/10 flex flex-col gap-2 rounded-2xl border p-4 ring-1">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-32" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
      <div className="flex flex-col gap-3">
        {SKELETON_SUBJECTS.map((subject) => (
          <div
            key={subject}
            className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-2xl border p-4 ring-1"
          >
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3.5 w-16" />
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {SKELETON_LEVELS.map((level) => (
                <Skeleton key={level} className="h-11 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-11 w-full rounded-2xl md:h-9" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <StudentChipsSkeleton />
      <article className="bg-card text-card-foreground mx-auto flex w-full max-w-2xl flex-col gap-5 rounded-2xl border p-5 sm:p-6">
        <header className="flex flex-col gap-1.5 border-b pb-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-56" />
          <div className="flex flex-wrap gap-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-28" />
          </div>
        </header>
        <div className="bg-muted/50 flex flex-col gap-2 rounded-2xl px-4 py-3">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-5 w-36" />
        </div>
        <div className="flex flex-col">
          {SKELETON_REPORT_ROWS.map((row) => (
            <div
              key={row}
              className="border-border flex items-center gap-4 border-b py-2.5 last:border-b-0"
            >
              <Skeleton className="h-4 w-16 shrink-0" />
              <Skeleton className="h-5 w-20 shrink-0 rounded-md" />
              <Skeleton className="h-3 min-w-0 flex-1" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
        </div>
        <div className="flex items-center justify-between border-t pt-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-24" />
        </div>
      </article>
    </div>
  );
}

/** اسکلتون اولیه‌ی «کلاس معلم» هم‌شکل تب فعال، تا وقتی داده‌ها از سرور برسند. */
export function ClassPanelSkeleton({ view }: { view: ClassTab }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">در حال آماده‌سازی کلاس معلم…</span>
      <div aria-hidden="true" className="flex flex-col gap-4">
        {view === "students" ? <StudentsSkeleton /> : null}
        {view === "attendance" ? <AttendanceSkeleton /> : null}
        {view === "evaluation" ? <EvaluationSkeleton /> : null}
        {view === "report" ? <ReportSkeleton /> : null}
      </div>
    </div>
  );
}

function CalendarSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-2xl border p-4 ring-1 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="size-9 rounded-xl" />
          <Skeleton className="h-5 w-28" />
          <div className="flex items-center gap-1">
            <Skeleton className="h-8 w-14 rounded-xl" />
            <Skeleton className="size-9 rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {SKELETON_WEEKDAYS.map((weekday) => (
            <Skeleton key={weekday} className="mx-auto h-3.5 w-4 rounded-sm" />
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {SKELETON_WEEKDAY_ROWS.map((week) =>
            SKELETON_WEEKDAYS.map((weekday) => (
              <Skeleton key={`${week}-${weekday}`} className="h-14 rounded-xl sm:h-16" />
            )),
          )}
        </div>

        <div className="border-border flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-3">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>

      <div className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-2xl border p-4 ring-1 sm:p-5">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-16" />
        </div>
        <div className="flex flex-col gap-2">
          {SKELETON_TASKS.map((task) => (
            <div
              key={task}
              className="border-border flex items-center gap-2 rounded-2xl border p-2.5"
            >
              <Skeleton className="size-10 shrink-0 rounded-xl" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="size-8 shrink-0 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WeeklySkeleton() {
  return (
    <div className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-2xl border p-4 ring-1 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-20 rounded-md" />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {SKELETON_SCHOOL_DAYS.map((day) => (
          <div
            key={day}
            className="border-border bg-background flex flex-col gap-2 rounded-2xl border p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-14" />
              {day === 0 ? <Skeleton className="h-5 w-12 rounded-md" /> : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="border-border flex items-center gap-2 rounded-xl border px-2.5 py-1.5">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-3 min-w-0 flex-1" />
                <Skeleton className="size-6 shrink-0 rounded-lg" />
              </div>
              <div className="border-border flex items-center gap-2 rounded-xl border px-2.5 py-1.5">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-3 min-w-0 flex-1" />
                <Skeleton className="size-6 shrink-0 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LessonPlansSkeleton() {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-20 rounded-md" />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {SKELETON_PLANS.map((plan) => (
          <div
            key={plan}
            className="bg-card ring-foreground/10 flex items-center gap-3 rounded-2xl border p-3 ring-1 sm:p-3.5"
          >
            <Skeleton className="size-9 shrink-0 rounded-xl" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="size-8 shrink-0 rounded-xl" />
          </div>
        ))}
      </div>
    </section>
  );
}

/** اسکلتون اولیه‌ی «برنامه‌ریز معلم» هم‌شکل تب فعال، تا وقتی داده‌ها از سرور برسند. */
export function PlannerPanelSkeleton({ view }: { view: PlannerTab }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">در حال آماده‌سازی برنامه‌ریز معلم…</span>
      <div aria-hidden="true" className="flex flex-col gap-4">
        {view === "calendar" ? <CalendarSkeleton /> : null}
        {view === "weekly" ? <WeeklySkeleton /> : null}
        {view === "lesson" ? <LessonPlansSkeleton /> : null}
      </div>
    </div>
  );
}
