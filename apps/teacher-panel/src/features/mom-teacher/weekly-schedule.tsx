"use client";

import { jalaliWeekdayIndex } from "@tarhino/ui/lib/jalali";
import { toPersianDigits } from "@tarhino/ui/lib/number";
import { cn } from "@tarhino/ui/lib/utils";
import { Badge } from "@tarhino/ui/primitives/badge";
import { Button } from "@tarhino/ui/primitives/button";
import { Card, CardContent } from "@tarhino/ui/primitives/card";
import { Input } from "@tarhino/ui/primitives/input";
import { Select } from "@tarhino/ui/primitives/select";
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

export function WeeklySchedule({ data, update }: WeeklyScheduleProps) {
  const [todayWeekday] = useState(() => jalaliWeekdayIndex(todayJalaliDay()));
  const [subjectId, setSubjectId] = useState("");
  const [time, setTime] = useState("");
  const [weekday, setWeekday] = useState<number>(() =>
    SCHOOL_DAYS.includes(todayWeekday as (typeof SCHOOL_DAYS)[number]) ? todayWeekday : 0,
  );

  const selectedSubject = SUBJECTS.find((subject) => subject.id === subjectId);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSubject) return;
    update((current) => addWeeklyItem(current, { weekday, time, title: selectedSubject.name }));
    setSubjectId("");
    setTime("");
    toast.success("به برنامه‌ی هفتگی کلاس اضافه شد.");
  }

  return (
    <Card className="gap-0 p-0">
      <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">برنامه‌ی هفتگی کلاس</h2>
          <Badge variant="secondary">
            {toPersianDigits(data.weeklySchedule.length)} زنگ ثبت‌شده
          </Badge>
        </div>

        <form onSubmit={handleAdd} className="flex flex-col gap-2">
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
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
              aria-label="درس"
              wrapperClassName="sm:flex-1"
            >
              <option value="" disabled>
                انتخاب درس…
              </option>
              {SUBJECTS.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </Select>
            <div className="flex items-center gap-2">
              <Input
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                aria-label="ساعت زنگ (اختیاری)"
                dir="ltr"
                className="w-32 shrink-0"
              />
              <Button type="submit" className="flex-1 sm:flex-none" disabled={!selectedSubject}>
                <Plus className="size-4" aria-hidden="true" />
                افزودن
              </Button>
            </div>
          </div>
        </form>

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
  );
}
