"use client";

import { jalaliWeekdayIndex } from "@tarhino/ui/lib/jalali";
import { toPersianDigits } from "@tarhino/ui/lib/number";
import { cn } from "@tarhino/ui/lib/utils";
import { TimePicker } from "@tarhino/ui/persian/time-picker";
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
import { Clock, Plus, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";

import { addWeeklyItem, removeWeeklyItem, todayJalaliDay, weeklyItemsForDay } from "./data";
import { WEEKDAY_NAMES } from "./holidays";
import { type AppData, SUBJECTS } from "./types";

interface WeeklyScheduleProps {
  data: AppData;
  update: (updater: (current: AppData) => AppData) => void;
}

/** روزهای مدرسه: شنبه تا چهارشنبه (شنبه = ۰ … چهارشنبه = ۴)؛ پنجشنبه تعطیل است. */
const SCHOOL_DAYS = [0, 1, 2, 3, 4] as const;

const SUBJECT_ITEMS = SUBJECTS.map((subject) => ({ label: subject.name, value: subject.id }));

export function WeeklySchedule({ data, update }: WeeklyScheduleProps) {
  const [todayWeekday] = useState(() => jalaliWeekdayIndex(todayJalaliDay()));
  const [addOpen, setAddOpen] = useState(false);
  const [subjectId, setSubjectId] = useState("");
  const [time, setTime] = useState("");
  const [weekday, setWeekday] = useState<number>(() =>
    SCHOOL_DAYS.includes(todayWeekday as (typeof SCHOOL_DAYS)[number]) ? todayWeekday : 0,
  );

  const selectedSubject = SUBJECTS.find((subject) => subject.id === subjectId);

  function closeAddDrawer() {
    setAddOpen(false);
    setSubjectId("");
    setTime("");
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSubject) return;
    update((current) => addWeeklyItem(current, { weekday, time, title: selectedSubject.name }));
    closeAddDrawer();
    toast.success("به برنامه‌ی هفتگی کلاس اضافه شد.");
  }

  return (
    <>
      <Card className="gap-0 p-0">
        <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">برنامه‌ی هفتگی کلاس</h2>
            <Badge variant="secondary">
              {toPersianDigits(data.weeklySchedule.length)} زنگ ثبت‌شده
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {SCHOOL_DAYS.map((day) => {
              const items = weeklyItemsForDay(data, day);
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
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">{WEEKDAY_NAMES[day]}</h3>
                    {isToday ? <Badge variant="secondary">امروز</Badge> : null}
                  </div>
                  {items.length === 0 ? (
                    <p className="text-muted-foreground text-xs">زنگی ثبت نشده است</p>
                  ) : (
                    <ul className="flex flex-col gap-1.5">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="border-border bg-card flex items-center gap-2 rounded-xl border px-2.5 py-1.5"
                        >
                          {item.time ? (
                            <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-[11px]">
                              <Clock className="size-3" aria-hidden="true" />
                              {toPersianDigits(item.time)}
                            </span>
                          ) : null}
                          <span className="min-w-0 flex-1 truncate text-xs font-medium">
                            {item.title}
                          </span>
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
                        </li>
                      ))}
                    </ul>
                  )}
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
        onClick={() => setAddOpen(true)}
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
            <DrawerTitle>افزودن به برنامه‌ی هفتگی</DrawerTitle>
            <DrawerDescription>روز، درس و ساعت زنگ را انتخاب کن.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={handleAdd} className="flex flex-col gap-3">
            <div
              className="grid grid-cols-3 gap-1.5 sm:grid-cols-5"
              role="group"
              aria-label="روز هفته"
            >
              {SCHOOL_DAYS.map((day) => {
                const active = weekday === day;
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setWeekday(day)}
                    className={cn(
                      "focus-visible:ring-ring/50 h-11 rounded-xl border px-2 text-xs font-medium transition-colors outline-none focus-visible:ring-3",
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

            <div className="flex flex-col gap-2">
              <TimePicker value={time} onChange={setTime} aria-label="ساعت زنگ (اختیاری)" />
              <Button type="submit" className="w-full" disabled={!selectedSubject}>
                <Plus className="size-4" aria-hidden="true" />
                افزودن
              </Button>
            </div>
          </form>
        </DrawerContent>
      </Drawer>
    </>
  );
}
