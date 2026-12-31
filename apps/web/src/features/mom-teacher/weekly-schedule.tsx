"use client";

import { jalaliWeekdayIndex } from "@tarhino/ui/lib/jalali";
import { toPersianDigits } from "@tarhino/ui/lib/number";
import { cn } from "@tarhino/ui/lib/utils";
import { Badge } from "@tarhino/ui/primitives/badge";
import { Button } from "@tarhino/ui/primitives/button";
import { Card, CardContent } from "@tarhino/ui/primitives/card";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@tarhino/ui/primitives/drawer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tarhino/ui/primitives/select";
import { toast } from "@tarhino/ui/primitives/sonner";
import { Plus, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";

import {
  effectiveWeeklyShift,
  removeWeeklyItem,
  setWeeklyItem,
  setWeeklyShiftMode,
  todayJalaliDay,
  weeklyItemAt,
} from "./data";
import { WEEKDAY_NAMES } from "./holidays";
import {
  type AppData,
  SUBJECTS,
  WEEKLY_BELL_LABELS,
  WEEKLY_SHIFT_BELLS,
  WEEKLY_SHIFT_MODES,
  WEEKLY_SHIFTS,
  type WeeklyBell,
  type WeeklyShiftMode,
} from "./types";

interface WeeklyScheduleProps {
  data: AppData;
  update: (updater: (current: AppData) => AppData) => void;
}

/** روزهای مدرسه: شنبه تا چهارشنبه (شنبه = ۰ … چهارشنبه = ۴)؛ پنجشنبه تعطیل است. */
const SCHOOL_DAYS = [0, 1, 2, 3, 4] as const;

const PERIODS = WEEKLY_BELL_LABELS.map((_, index) => index);

const SUBJECT_ITEMS = SUBJECTS.map((subject) => ({ label: subject.name, value: subject.id }));

function shiftLabel(shift: "morning" | "afternoon"): string {
  return WEEKLY_SHIFTS.find((item) => item.id === shift)?.label ?? "";
}

/** بلوک زنگ و ساعت شروع؛ ساعت پایان چون بین دو شیفت متفاوت است نمایش داده نمی‌شود. */
function BellTime({
  period,
  bell,
  muted = false,
}: {
  period: number;
  bell: WeeklyBell;
  muted?: boolean;
}) {
  return (
    <span className="flex flex-col items-center gap-0.5 leading-none">
      <span
        className={cn("text-[10px]", muted ? "text-muted-foreground/70" : "text-muted-foreground")}
      >
        {WEEKLY_BELL_LABELS[period]}
      </span>
      <span
        className={cn(
          "text-[11px] font-semibold tracking-tight tabular-nums",
          muted ? "text-muted-foreground/70" : "text-foreground",
        )}
      >
        {toPersianDigits(bell.start)}
      </span>
    </span>
  );
}

export function WeeklySchedule({ data, update }: WeeklyScheduleProps) {
  const [today] = useState(() => todayJalaliDay());
  const todayWeekday = jalaliWeekdayIndex(today);
  const [addOpen, setAddOpen] = useState(false);
  const [subjectId, setSubjectId] = useState("");
  const [weekday, setWeekday] = useState<number>(() =>
    SCHOOL_DAYS.includes(todayWeekday as (typeof SCHOOL_DAYS)[number]) ? todayWeekday : 0,
  );
  const [period, setPeriod] = useState(0);

  const shift = effectiveWeeklyShift(data, today);
  const bells = WEEKLY_SHIFT_BELLS[shift];
  const selectedSubject = SUBJECTS.find((subject) => subject.id === subjectId);

  function openSlot(day: number, bellPeriod: number) {
    const existing = weeklyItemAt(data, day, bellPeriod);
    setWeekday(day);
    setPeriod(bellPeriod);
    setSubjectId(SUBJECTS.find((subject) => subject.name === existing?.title)?.id ?? "");
    setAddOpen(true);
  }

  function openAddDrawer() {
    const day = SCHOOL_DAYS.includes(todayWeekday as (typeof SCHOOL_DAYS)[number])
      ? todayWeekday
      : 0;
    const firstEmpty = PERIODS.find((bellPeriod) => !weeklyItemAt(data, day, bellPeriod));
    setWeekday(day);
    setPeriod(firstEmpty ?? 0);
    setSubjectId("");
    setAddOpen(true);
  }

  function closeAddDrawer() {
    setAddOpen(false);
    setSubjectId("");
  }

  function handleShiftModeChange(mode: WeeklyShiftMode) {
    update((current) => setWeeklyShiftMode(current, mode));
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSubject) return;
    update((current) => setWeeklyItem(current, { weekday, period, title: selectedSubject.name }));
    closeAddDrawer();
    toast.success("درس در برنامه‌ی هفتگی ثبت شد.");
  }

  return (
    <>
      <Card className="gap-0 p-0">
        <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">برنامه‌ی هفتگی کلاس</h2>
              <p className="text-muted-foreground text-[11px]">
                {data.weeklyShiftMode === "auto"
                  ? `این هفته: ${shiftLabel(shift)}`
                  : `شیفت دستی: ${shiftLabel(shift)}`}
              </p>
            </div>
            <div
              role="group"
              aria-label="شیفت مدرسه"
              className="bg-muted grid grid-cols-3 gap-1 rounded-2xl p-1"
            >
              {WEEKLY_SHIFT_MODES.map((mode) => {
                const active = data.weeklyShiftMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleShiftModeChange(mode.id)}
                    className={cn(
                      "focus-visible:ring-ring/50 h-10 cursor-pointer rounded-xl px-2 text-xs font-medium transition-colors outline-none focus-visible:ring-3",
                      active
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {SCHOOL_DAYS.map((day) => {
              const isToday = day === todayWeekday;
              return (
                <section
                  key={day}
                  aria-label={`برنامه‌ی ${WEEKDAY_NAMES[day]}`}
                  className={cn(
                    "border-border bg-background flex flex-col gap-2 rounded-2xl border p-3",
                    isToday && "border-primary/50 bg-primary/5",
                  )}
                >
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <h3 className="text-sm font-bold">{WEEKDAY_NAMES[day]}</h3>
                    {isToday ? <Badge variant="secondary">امروز</Badge> : null}
                  </div>
                  <ul className="flex flex-col gap-1.5">
                    {PERIODS.map((bellPeriod) => {
                      const bell = bells[bellPeriod]!;
                      const item = weeklyItemAt(data, day, bellPeriod);
                      if (!item) {
                        return (
                          <li key={bellPeriod}>
                            <button
                              type="button"
                              onClick={() => openSlot(day, bellPeriod)}
                              aria-label={`ثبت درس برای ${WEEKDAY_NAMES[day]}، ${WEEKLY_BELL_LABELS[bellPeriod]}`}
                              className="group border-border/80 hover:border-primary/40 hover:bg-primary/5 focus-visible:ring-ring/50 flex w-full cursor-pointer items-center gap-2 rounded-xl border border-dashed px-2 py-2 text-start transition-colors outline-none focus-visible:ring-3"
                            >
                              <span className="flex w-23 shrink-0 justify-center">
                                <BellTime period={bellPeriod} bell={bell} muted />
                              </span>
                              <span className="text-muted-foreground/80 flex-1 text-xs">خالی</span>
                              <Plus
                                className="text-muted-foreground/60 group-hover:text-primary me-1 size-3.5 shrink-0 transition-colors"
                                aria-hidden="true"
                              />
                            </button>
                          </li>
                        );
                      }
                      return (
                        <li key={bellPeriod}>
                          <div className="border-border bg-card hover:bg-muted/40 flex items-center gap-1 rounded-xl border pe-1 transition-colors">
                            <button
                              type="button"
                              onClick={() => openSlot(day, bellPeriod)}
                              className="focus-visible:ring-ring/50 flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-start outline-none focus-visible:ring-3"
                            >
                              <span className="bg-muted/70 border-border/60 flex w-23 shrink-0 justify-center rounded-lg border px-1.5 py-1.5">
                                <BellTime period={bellPeriod} bell={bell} />
                              </span>
                              <span className="min-w-0 flex-1 truncate text-sm font-bold">
                                {item.title}
                              </span>
                            </button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-8 shrink-0"
                              aria-label={`حذف ${item.title}`}
                              onClick={() => {
                                update((current) => removeWeeklyItem(current, item.id));
                                toast.success("از برنامه‌ی هفتگی حذف شد.");
                              }}
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Button
        type="button"
        size="icon"
        aria-label="افزودن به برنامه‌ی هفتگی"
        onClick={openAddDrawer}
        className="fixed inset-e-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 size-14 rounded-full shadow-lg md:inset-e-6 md:bottom-6 print:hidden"
      >
        <Plus className="size-6" aria-hidden="true" />
      </Button>

      <Drawer
        open={addOpen}
        onOpenChange={(open) => {
          if (open) {
            setAddOpen(true);
          } else {
            closeAddDrawer();
          }
        }}
        showSwipeHandle
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>ثبت درس در برنامه‌ی هفتگی</DrawerTitle>
            <DrawerDescription>
              {WEEKDAY_NAMES[weekday]}، {WEEKLY_BELL_LABELS[period]}
            </DrawerDescription>
          </DrawerHeader>
          <form onSubmit={handleAdd} className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="روز هفته">
              {SCHOOL_DAYS.map((day) => {
                const active = weekday === day;
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setWeekday(day)}
                    className={cn(
                      "focus-visible:ring-ring/50 h-11 rounded-xl border px-2 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3",
                      active
                        ? "bg-primary text-primary-foreground border-transparent"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {WEEKDAY_NAMES[day]}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="زنگ">
              {PERIODS.map((bellPeriod) => {
                const active = period === bellPeriod;
                return (
                  <button
                    key={bellPeriod}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPeriod(bellPeriod)}
                    className={cn(
                      "focus-visible:ring-ring/50 h-11 rounded-xl border px-1 text-[10px] font-medium transition-colors outline-none focus-visible:ring-3",
                      active
                        ? "bg-primary text-primary-foreground border-transparent"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {WEEKLY_BELL_LABELS[bellPeriod]}
                  </button>
                );
              })}
            </div>

            <Select
              items={SUBJECT_ITEMS}
              value={subjectId || null}
              onValueChange={(value) => setSubjectId(typeof value === "string" ? value : "")}
            >
              <SelectTrigger aria-label="درس">
                <SelectValue placeholder="انتخاب درس…" />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map((subject) => (
                  <SelectItem key={subject.id} value={subject.id}>
                    {subject.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button type="submit" className="w-full" disabled={!selectedSubject}>
              <Plus className="size-4" aria-hidden="true" />
              ثبت در برنامه
            </Button>
          </form>
        </DrawerContent>
      </Drawer>
    </>
  );
}
