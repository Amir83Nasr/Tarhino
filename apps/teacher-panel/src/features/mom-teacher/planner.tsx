"use client";

import { EmptyState } from "@tarhino/ui/feedback/state";
import { PageHeader } from "@tarhino/ui/layout/page-header";
import {
  buildJalaliMonth,
  JALALI_MONTH_NAMES,
  JALALI_WEEKDAY_INITIALS,
  shiftJalaliMonth,
} from "@tarhino/ui/lib/jalali";
import { toPersianDigits } from "@tarhino/ui/lib/number";
import { cn } from "@tarhino/ui/lib/utils";
import { Button } from "@tarhino/ui/primitives/button";
import { Card, CardContent } from "@tarhino/ui/primitives/card";
import { Input } from "@tarhino/ui/primitives/input";
import { toast } from "@tarhino/ui/primitives/sonner";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudSnow,
  Flag,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { type FormEvent, useState } from "react";

import {
  addTask,
  dayKey,
  markCustomHoliday,
  moveTasksToDay,
  parseDayKey,
  removeTask,
  tasksForDay,
  todayJalaliDay,
  toggleTask,
  unmarkCustomHoliday,
} from "./data";
import {
  findNextWorkingDay,
  formatJalaliLong,
  getHolidayInfo,
  getWeekdayName,
  isHoliday,
} from "./holidays";
import { type AppData, type JalaliDay, TASK_CATEGORIES, type TaskCategory } from "./types";

interface PlannerProps {
  data: AppData;
  update: (updater: (current: AppData) => AppData) => void;
}

const CATEGORY_DOT: Record<TaskCategory, string> = {
  class: "bg-sky-400",
  home: "bg-rose-400",
  kids: "bg-amber-400",
};

const CATEGORY_ACTIVE: Record<TaskCategory, string> = {
  class: "border-sky-500/60 bg-sky-500/15 text-sky-700 dark:text-sky-300",
  home: "border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300",
  kids: "border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300",
};

function categoryLabel(category: TaskCategory): string {
  return TASK_CATEGORIES.find((item) => item.id === category)?.label ?? "";
}

export function Planner({ data, update }: PlannerProps) {
  const [today] = useState<JalaliDay>(() => todayJalaliDay());
  const todayKey = dayKey(today);
  const [view, setView] = useState<Pick<JalaliDay, "year" | "month">>({
    year: today.year,
    month: today.month,
  });
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const selectedDay = parseDayKey(selectedKey) ?? today;
  const holiday = getHolidayInfo(selectedDay, data.customHolidays);
  const customHoliday = data.customHolidays[selectedKey];
  const dayTasks = tasksForDay(data, selectedKey);
  const nextWorkingDay = findNextWorkingDay(selectedDay, data.customHolidays);
  const cells = buildJalaliMonth(view);

  function goToToday() {
    setView({ year: today.year, month: today.month });
    setSelectedKey(todayKey);
  }

  function selectDay(key: string) {
    setSelectedKey(key);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches) {
      window.requestAnimationFrame(() => {
        document
          .getElementById("day-panel")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function handleMoveTasks() {
    if (dayTasks.length === 0) return;
    const targetKey = dayKey(nextWorkingDay);
    const count = dayTasks.length;
    update((current) => moveTasksToDay(current, selectedKey, targetKey));
    toast.success(`${toPersianDigits(count)} کار به ${formatJalaliLong(nextWorkingDay)} منتقل شد.`);
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="برنامه‌ریز مامان‌معلم"
        subtitle="درس و کلاس، خانه و بچه‌ها، و کلاس‌های فوق‌برنامه در یک تقویم جلالی"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <Card className="gap-0 p-0">
          <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="ماه قبل"
                onClick={() => setView((current) => shiftJalaliMonth(current, -1))}
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
              <div className="text-center">
                <p aria-live="polite" className="text-base font-bold">
                  {JALALI_MONTH_NAMES[view.month - 1]} {toPersianDigits(view.year)}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button type="button" variant="outline" size="sm" onClick={goToToday}>
                  امروز
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="ماه بعد"
                  onClick={() => setView((current) => shiftJalaliMonth(current, 1))}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1" aria-hidden="true">
              {JALALI_WEEKDAY_INITIALS.map((initial) => (
                <span
                  key={initial}
                  className="text-muted-foreground flex h-7 items-center justify-center text-[11px]"
                >
                  {initial}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, index) => {
                if (day === null) {
                  return <span key={`empty-${index}`} aria-hidden="true" />;
                }
                const key = dayKey(day);
                const isToday = key === todayKey;
                const isSelected = key === selectedKey;
                const info = getHolidayInfo(day, data.customHolidays);
                const taskCategories = Array.from(
                  new Set(
                    data.tasks.filter((task) => task.day === key).map((task) => task.category),
                  ),
                ).slice(0, 3);

                const holidayText = isSelected
                  ? ""
                  : info?.kind === "official"
                    ? "text-rose-600 dark:text-rose-300"
                    : info?.kind === "custom"
                      ? "text-amber-600 dark:text-amber-300"
                      : info?.kind === "friday"
                        ? "text-muted-foreground"
                        : "";

                const holidaySurface = isSelected
                  ? ""
                  : info?.kind === "official"
                    ? "bg-rose-500/10"
                    : info?.kind === "custom"
                      ? "bg-amber-500/10"
                      : info?.kind === "friday"
                        ? "bg-muted/50"
                        : "";

                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${formatJalaliLong(day)}${info ? `، ${info.label}` : ""}${
                      taskCategories.length > 0 ? "، دارای کار" : ""
                    }`}
                    aria-current={isToday ? "date" : undefined}
                    onClick={() => selectDay(key)}
                    className={cn(
                      "focus-visible:ring-ring/50 relative flex h-14 flex-col items-center justify-center gap-1 rounded-xl border border-transparent text-sm transition-colors outline-none focus-visible:ring-2 sm:h-16",
                      holidayText,
                      holidaySurface,
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted hover:text-foreground",
                      isToday && !isSelected ? "ring-primary/50 ring-1" : "",
                    )}
                  >
                    <span className={cn(isToday ? "font-bold" : "font-medium")}>
                      {toPersianDigits(day.day)}
                    </span>
                    {taskCategories.length > 0 ? (
                      <span className="flex items-center gap-0.5" aria-hidden="true">
                        {taskCategories.map((category) => (
                          <span
                            key={category}
                            className={cn("size-1.5 rounded-full", CATEGORY_DOT[category])}
                          />
                        ))}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="text-muted-foreground border-border flex flex-wrap items-center gap-x-3 gap-y-1 border-t pt-3 text-[11px]">
              {TASK_CATEGORIES.map((category) => (
                <span key={category.id} className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn("size-2 rounded-full", CATEGORY_DOT[category.id])}
                  />
                  {category.label}
                </span>
              ))}
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2 rounded-full bg-rose-500" />
                تعطیل رسمی
              </span>
            </div>
          </CardContent>
        </Card>

        <DayPanel
          data={data}
          update={update}
          day={selectedDay}
          key={selectedKey}
          dayKeyString={selectedKey}
          tasks={dayTasks}
          nextWorkingDay={nextWorkingDay}
          holiday={holiday}
          customHoliday={customHoliday}
          onMoveTasks={handleMoveTasks}
        />
      </div>
    </div>
  );
}

interface DayPanelProps {
  data: AppData;
  update: (updater: (current: AppData) => AppData) => void;
  day: JalaliDay;
  dayKeyString: string;
  tasks: AppData["tasks"];
  nextWorkingDay: JalaliDay;
  holiday: ReturnType<typeof getHolidayInfo>;
  customHoliday: AppData["customHolidays"][string] | undefined;
  onMoveTasks: () => void;
}

function DayPanel({
  data,
  update,
  day,
  dayKeyString: key,
  tasks,
  nextWorkingDay,
  holiday,
  customHoliday,
  onMoveTasks,
}: DayPanelProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("class");
  const [time, setTime] = useState("");
  const [holidayFormOpen, setHolidayFormOpen] = useState(false);
  const [holidayReason, setHolidayReason] = useState("");

  const closed = isHoliday(day, data.customHolidays);

  function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    update((current) => addTask(current, { title, day: key, category, time }));
    setTitle("");
    setTime("");
  }

  function handleMarkHoliday(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    update((current) => markCustomHoliday(current, key, holidayReason));
    setHolidayReason("");
    setHolidayFormOpen(false);
    toast.success("تعطیلی ناگهانی ثبت شد.");
  }

  function handleUnmarkHoliday() {
    update((current) => unmarkCustomHoliday(current, key));
    toast.success("تعطیلی ناگهانی حذف شد.");
  }

  return (
    <Card id="day-panel" className="scroll-mt-4 gap-0 p-0">
      <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold tracking-tight">{formatJalaliLong(day)}</h2>
          <p className="text-muted-foreground text-xs">{getWeekdayName(day)}</p>
        </div>

        {holiday ? (
          <div
            className={cn(
              "flex flex-col gap-2 rounded-2xl border px-3 py-3 text-xs leading-6",
              holiday.kind === "official" &&
                "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
              holiday.kind === "custom" &&
                "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
              holiday.kind === "friday" && "bg-muted text-muted-foreground border-border",
            )}
          >
            <p className="font-medium">
              {holiday.kind === "official"
                ? `تعطیل رسمی: ${holiday.label}`
                : holiday.kind === "custom"
                  ? `تعطیلی ناگهانی: ${holiday.label}`
                  : "جمعه؛ تعطیل هفتگی"}
            </p>
            {closed && tasks.length > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={onMoveTasks}
              >
                <Flag className="size-4" aria-hidden="true" />
                انتقال {toPersianDigits(tasks.length)} کار به {formatJalaliLong(nextWorkingDay)}
              </Button>
            ) : null}
          </div>
        ) : (
          <p className="text-muted-foreground text-xs leading-6">
            این روز تعطیل نیست؛ کارهای درس، خانه و کلاس‌های فوق‌برنامه را این‌جا بنویس.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {!customHoliday ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setHolidayFormOpen((open) => !open)}
            >
              <CloudSnow className="size-4" aria-hidden="true" />
              ثبت تعطیلی ناگهانی
            </Button>
          ) : (
            <Button type="button" variant="ghost" size="sm" onClick={handleUnmarkHoliday}>
              <X className="size-4" aria-hidden="true" />
              حذف تعطیلی ناگهانی
            </Button>
          )}
        </div>

        {holidayFormOpen && !customHoliday ? (
          <form onSubmit={handleMarkHoliday} className="flex flex-col gap-2">
            <Input
              value={holidayReason}
              onChange={(event) => setHolidayReason(event.target.value)}
              placeholder="علت تعطیلی (مثلاً آلودگی هوا یا بارش برف)"
              aria-label="علت تعطیلی ناگهانی"
              autoFocus
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm">
                ثبت تعطیلی
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setHolidayFormOpen(false);
                  setHolidayReason("");
                }}
              >
                انصراف
              </Button>
            </div>
          </form>
        ) : null}

        <form onSubmit={handleAddTask} className="flex flex-col gap-2">
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="کار جدید برای این روز…"
            aria-label="عنوان کار جدید"
          />
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="دستهٔ کار">
            {TASK_CATEGORIES.map((item) => {
              const active = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(item.id)}
                  className={cn(
                    "focus-visible:ring-ring/50 h-11 rounded-xl border px-1.5 text-[11px] leading-tight font-medium transition-colors outline-none focus-visible:ring-3 sm:text-xs",
                    active
                      ? CATEGORY_ACTIVE[item.id]
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
              aria-label="ساعت کار (اختیاری)"
              dir="ltr"
              className="h-11 w-32 shrink-0 md:h-10"
            />
            <Button type="submit" className="flex-1" disabled={!title.trim()}>
              <Plus className="size-4" aria-hidden="true" />
              افزودن
            </Button>
          </div>
        </form>

        <div className="flex flex-col gap-2">
          {tasks.length === 0 ? (
            <EmptyState
              className="px-4 py-8"
              icon={<CalendarDays className="size-6" aria-hidden="true" />}
              title="کاری برای این روز نیست"
              hint="کار جدید را از فرم بالا اضافه کن."
            />
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className="border-border bg-background flex items-center gap-2 rounded-2xl border p-2.5"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={task.done}
                  aria-label={task.done ? `برگرداندن «${task.title}»` : `انجام شد «${task.title}»`}
                  onClick={() => update((current) => toggleTask(current, task.id))}
                  className={cn(
                    "focus-visible:ring-ring/50 flex size-10 shrink-0 items-center justify-center rounded-xl border transition-colors outline-none focus-visible:ring-2",
                    task.done
                      ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "border-border hover:bg-muted",
                  )}
                >
                  {task.done ? <Check className="size-4" aria-hidden="true" /> : null}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-sm leading-6 font-medium",
                      task.done && "text-muted-foreground line-through",
                    )}
                  >
                    {task.title}
                  </p>
                  <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={cn("size-1.5 rounded-full", CATEGORY_DOT[task.category])}
                      />
                      {categoryLabel(task.category)}
                    </span>
                    {task.time ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{toPersianDigits(task.time)}</span>
                      </>
                    ) : null}
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`حذف «${task.title}»`}
                  onClick={() => update((current) => removeTask(current, task.id))}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
