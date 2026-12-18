"use client";

import { EmptyState } from "@tarhino/ui/feedback/state";
import { PageHeader } from "@tarhino/ui/layout/page-header";
import { toPersianDigits } from "@tarhino/ui/lib/number";
import { cn } from "@tarhino/ui/lib/utils";
import { Badge } from "@tarhino/ui/primitives/badge";
import { Button } from "@tarhino/ui/primitives/button";
import { Card, CardContent } from "@tarhino/ui/primitives/card";
import { Input } from "@tarhino/ui/primitives/input";
import { toast } from "@tarhino/ui/primitives/sonner";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Printer,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { type FormEvent, useState } from "react";

import {
  addStudent,
  dayKey,
  getAttendanceSummary,
  getEvaluation,
  getEvaluationProgress,
  getStudentAttendanceTotals,
  markAllPresent,
  parseDayKey,
  removeStudent,
  renameStudent,
  setAttendance,
  setEvaluationLevel,
  setEvaluationNote,
  todayJalaliDay,
} from "./data";
import { addDays, formatJalaliLong, getHolidayInfo, getWeekdayName } from "./holidays";
import {
  type AppData,
  ATTENDANCE_STATUSES,
  type AttendanceStatus,
  EVALUATION_LEVELS,
  type EvaluationLevel,
  type Student,
  SUBJECTS,
} from "./types";

interface ClassBookProps {
  data: AppData;
  update: (updater: (current: AppData) => AppData) => void;
}

type ClassView = "students" | "attendance" | "evaluation" | "report";

const CLASS_VIEWS: readonly { id: ClassView; label: string }[] = [
  { id: "students", label: "دانش‌آموزان" },
  { id: "attendance", label: "حضور و غیاب" },
  { id: "evaluation", label: "ارزشیابی توصیفی" },
  { id: "report", label: "کارنامه" },
];

const LEVEL_ACTIVE: Record<EvaluationLevel, string> = {
  "very-good": "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  good: "border-sky-500/60 bg-sky-500/15 text-sky-700 dark:text-sky-300",
  acceptable: "border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "needs-more-effort": "border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300",
};

const LEVEL_BADGE: Record<EvaluationLevel, string> = {
  "very-good": "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  good: "border-sky-500/50 bg-sky-500/15 text-sky-700 dark:text-sky-300",
  acceptable: "border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "needs-more-effort": "border-rose-500/50 bg-rose-500/15 text-rose-700 dark:text-rose-300",
};

const ATTENDANCE_ACTIVE: Record<AttendanceStatus, string> = {
  present: "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  absent: "border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300",
  late: "border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300",
};

function levelLabel(level: EvaluationLevel): string {
  return EVALUATION_LEVELS.find((item) => item.id === level)?.label ?? "";
}

export function ClassBook({ data, update }: ClassBookProps) {
  const [view, setView] = useState<ClassView>("students");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 print:hidden">
        <PageHeader
          title="دفتر معلم ۳"
          subtitle="دانش‌آموزان، حضور و غیاب، ارزشیابی توصیفی و کارنامهٔ پایهٔ سوم"
        />
        <div
          role="tablist"
          aria-label="بخش‌های دفتر معلم"
          className="bg-muted grid grid-cols-2 gap-1 rounded-2xl p-1 sm:grid-cols-4"
        >
          {CLASS_VIEWS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(item.id)}
                className={cn(
                  "focus-visible:ring-ring/50 h-11 cursor-pointer rounded-xl px-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3",
                  active
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {view === "students" ? <StudentsPanel data={data} update={update} /> : null}
      {view === "attendance" ? <AttendancePanel data={data} update={update} /> : null}
      {view === "evaluation" ? <EvaluationPanel data={data} update={update} /> : null}
      {view === "report" ? <ReportPanel data={data} /> : null}
    </div>
  );
}

// ── STUDENTS ─────────────────────────────────────────────────────────────

function StudentsPanel({ data, update }: ClassBookProps) {
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    update((current) => addStudent(current, name));
    setName("");
    toast.success("دانش‌آموز به فهرست اضافه شد.");
  }

  function startEdit(student: Student) {
    setEditingId(student.id);
    setEditName(student.name);
    setPendingDeleteId(null);
  }

  function saveEdit(studentId: string) {
    if (!editName.trim()) return;
    update((current) => renameStudent(current, studentId, editName));
    setEditingId(null);
    toast.success("نام دانش‌آموز ویرایش شد.");
  }

  function confirmDelete(studentId: string) {
    update((current) => removeStudent(current, studentId));
    setPendingDeleteId(null);
    toast.success("دانش‌آموز و سوابق او حذف شد.");
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="gap-0 p-0">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="نام و نام خانوادگی دانش‌آموز"
              aria-label="نام دانش‌آموز"
              className="h-11 flex-1 md:h-10"
            />
            <Button type="submit" className="shrink-0">
              <Plus className="size-4" aria-hidden="true" />
              افزودن دانش‌آموز
            </Button>
          </form>
        </CardContent>
      </Card>

      {data.students.length === 0 ? (
        <EmptyState
          icon={<Users className="size-7" aria-hidden="true" />}
          title="هنوز دانش‌آموزی ثبت نشده است"
          hint="نام دانش‌آموزان کلاس را اضافه کن تا حضور و غیاب، ارزشیابی توصیفی و کارنامه فعال شوند."
        />
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {data.students.map((student) => {
            const progress = getEvaluationProgress(data, student.id);
            const totals = getStudentAttendanceTotals(data, student.id);
            const editing = editingId === student.id;
            return (
              <Card key={student.id} size="sm" className="gap-0 p-0">
                <CardContent className="flex flex-col gap-3 p-3 sm:p-4">
                  {editing ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        aria-label={`نام جدید ${student.name}`}
                        autoFocus
                      />
                      <Button
                        type="button"
                        size="icon"
                        aria-label="ذخیرهٔ نام"
                        onClick={() => saveEdit(student.id)}
                      >
                        <Check className="size-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="انصراف"
                        onClick={() => setEditingId(null)}
                      >
                        <X className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="bg-secondary text-secondary-foreground flex size-10 shrink-0 items-center justify-center rounded-2xl text-sm font-bold"
                      >
                        {student.name.slice(0, 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{student.name}</p>
                        <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                          <span>
                            ارزشیابی: {toPersianDigits(progress.rated)} از{" "}
                            {toPersianDigits(progress.total)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>غیبت: {toPersianDigits(totals.absent)}</span>
                        </div>
                      </div>
                      {pendingDeleteId !== student.id ? (
                        <div className="flex shrink-0 items-center gap-0.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`ویرایش نام ${student.name}`}
                            onClick={() => startEdit(student)}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`حذف ${student.name}`}
                            onClick={() => setPendingDeleteId(student.id)}
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  )}
                  {pendingDeleteId === student.id ? (
                    <div className="border-destructive/40 bg-destructive/10 flex flex-col gap-2 rounded-xl border p-3 text-xs leading-6">
                      <p>«{student.name}» و همهٔ حضور و ارزشیابی‌های او حذف شود؟</p>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => confirmDelete(student.id)}
                        >
                          حذف قطعی
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setPendingDeleteId(null)}
                        >
                          انصراف
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── ATTENDANCE ───────────────────────────────────────────────────────────

function AttendancePanel({ data, update }: ClassBookProps) {
  const [todayKey] = useState(() => dayKey(todayJalaliDay()));
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const day = parseDayKey(selectedKey) ?? todayJalaliDay();

  const holiday = getHolidayInfo(day, data.customHolidays);
  const summary = getAttendanceSummary(data, selectedKey);

  function shiftDay(offset: number) {
    setSelectedKey(dayKey(addDays(day, offset)));
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="gap-0 p-0">
        <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="روز قبل"
                onClick={() => shiftDay(-1)}
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="روز بعد"
                onClick={() => shiftDay(1)}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="min-w-0 text-center">
              <p className="text-sm font-bold">{formatJalaliLong(day)}</p>
              <p className="text-muted-foreground text-xs">{getWeekdayName(day)}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={selectedKey === todayKey}
              onClick={() => setSelectedKey(todayKey)}
            >
              امروز
            </Button>
          </div>

          {holiday ? (
            <div
              className={cn(
                "flex flex-col gap-1 rounded-2xl border px-3 py-2.5 text-xs leading-6",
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
              <p>اگر کلاس برگزار شد، می‌توانی حضور و غیاب همین روز را ثبت کنی.</p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <Badge variant="success">حاضر {toPersianDigits(summary.present)}</Badge>
              <Badge variant="destructive">غایب {toPersianDigits(summary.absent)}</Badge>
              <Badge variant="warning">دیر {toPersianDigits(summary.late)}</Badge>
              <Badge variant="outline">ثبت‌نشده {toPersianDigits(summary.unmarked)}</Badge>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={data.students.length === 0 || summary.unmarked === 0}
              onClick={() => {
                update((current) => markAllPresent(current, selectedKey));
                toast.success("حضور همهٔ دانش‌آموزان برای این روز ثبت شد.");
              }}
            >
              همه حاضر
            </Button>
          </div>
        </CardContent>
      </Card>

      {data.students.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="size-7" aria-hidden="true" />}
          title="فهرست دانش‌آموزان خالی است"
          hint="ابتدا در بخش «دانش‌آموزان» نام بچه‌های کلاس را اضافه کن."
        />
      ) : (
        <div className="flex flex-col gap-2">
          {data.students.map((student) => {
            const status = data.attendance[selectedKey]?.[student.id] ?? null;
            return (
              <Card key={student.id} size="sm" className="gap-0 p-0">
                <CardContent className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="bg-secondary text-secondary-foreground flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold"
                    >
                      {student.name.slice(0, 1)}
                    </span>
                    <p className="truncate text-sm font-semibold">{student.name}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 sm:w-64">
                    {ATTENDANCE_STATUSES.map((info) => {
                      const active = status === info.id;
                      return (
                        <button
                          key={info.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            update((current) =>
                              setAttendance(
                                current,
                                selectedKey,
                                student.id,
                                active ? null : info.id,
                              ),
                            )
                          }
                          className={cn(
                            "focus-visible:ring-ring/50 h-11 rounded-xl border text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:text-sm",
                            active
                              ? ATTENDANCE_ACTIVE[info.id]
                              : "border-border bg-background text-muted-foreground hover:bg-muted",
                          )}
                        >
                          {info.label}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── EVALUATION ───────────────────────────────────────────────────────────

function StudentChips({
  data,
  selectedId,
  onSelect,
}: {
  data: AppData;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="انتخاب دانش‌آموز">
      {data.students.map((student) => {
        const active = student.id === selectedId;
        return (
          <button
            key={student.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(student.id)}
            className={cn(
              "focus-visible:ring-ring/50 h-11 rounded-xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:text-sm",
              active
                ? "bg-primary text-primary-foreground border-transparent"
                : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {student.name}
          </button>
        );
      })}
    </div>
  );
}

function EvaluationPanel({ data, update }: ClassBookProps) {
  const [selectedId, setSelectedId] = useState("");
  const activeStudent =
    data.students.find((student) => student.id === selectedId) ?? data.students[0];

  if (!activeStudent) {
    return (
      <EmptyState
        icon={<Users className="size-7" aria-hidden="true" />}
        title="دانش‌آموزی برای ارزشیابی نیست"
        hint="ابتدا در بخش «دانش‌آموزان» فهرست کلاس را کامل کن."
      />
    );
  }

  const progress = getEvaluationProgress(data, activeStudent.id);
  const percent = progress.total > 0 ? Math.round((progress.rated / progress.total) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <StudentChips data={data} selectedId={activeStudent.id} onSelect={setSelectedId} />

      <Card size="sm" className="gap-0 p-0">
        <CardContent className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium">{activeStudent.name}</span>
            <span className="text-muted-foreground">
              {toPersianDigits(progress.rated)} از {toPersianDigits(progress.total)} درس ارزشیابی
              شده
            </span>
          </div>
          <div className="bg-muted h-2 w-full overflow-hidden rounded-full" aria-hidden="true">
            <div
              className="bg-primary h-full rounded-full transition-[width]"
              style={{ width: `${percent}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        {SUBJECTS.map((subject) => {
          const record = getEvaluation(data, activeStudent.id, subject.id);
          return (
            <Card key={subject.id} size="sm" className="gap-0 p-0">
              <CardContent className="flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">{subject.name}</h3>
                  {record?.level ? (
                    <Badge variant="outline" className={LEVEL_BADGE[record.level]}>
                      {levelLabel(record.level)}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground text-xs">ثبت نشده</span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {EVALUATION_LEVELS.map((level) => {
                    const active = record?.level === level.id;
                    return (
                      <button
                        key={level.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          update((current) =>
                            setEvaluationLevel(
                              current,
                              activeStudent.id,
                              subject.id,
                              active ? null : level.id,
                            ),
                          )
                        }
                        className={cn(
                          "focus-visible:ring-ring/50 h-11 rounded-xl border px-2 text-xs font-medium transition-colors outline-none focus-visible:ring-3",
                          active
                            ? LEVEL_ACTIVE[level.id]
                            : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        {level.label}
                      </button>
                    );
                  })}
                </div>
                <Input
                  key={`${activeStudent.id}-${subject.id}`}
                  defaultValue={record?.note ?? ""}
                  onBlur={(event) => {
                    const value = event.target.value;
                    const current = getEvaluation(data, activeStudent.id, subject.id)?.note ?? "";
                    if (value.trim() === current.trim()) return;
                    update((draft) =>
                      setEvaluationNote(draft, activeStudent.id, subject.id, value),
                    );
                  }}
                  placeholder="توضیح کوتاه برای کارنامه (اختیاری)"
                  aria-label={`توضیح معلم برای ${subject.name}`}
                />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ── REPORT CARD ──────────────────────────────────────────────────────────

function ReportPanel({ data }: { data: AppData }) {
  const [selectedId, setSelectedId] = useState("");
  const activeStudent =
    data.students.find((student) => student.id === selectedId) ?? data.students[0] ?? null;

  if (!activeStudent) {
    return (
      <EmptyState
        icon={<Users className="size-7" aria-hidden="true" />}
        title="کارنامه‌ای برای نمایش نیست"
        hint="ابتدا دانش‌آموزان کلاس را اضافه و ارزشیابی توصیفی آن‌ها را ثبت کن."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 print:hidden">
        <StudentChips data={data} selectedId={activeStudent.id} onSelect={setSelectedId} />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => window.print()}
        >
          <Printer className="size-4" aria-hidden="true" />
          چاپ کارنامه
        </Button>
      </div>
      <ReportCardSheet data={data} student={activeStudent} />
    </div>
  );
}

function ReportCardSheet({ data, student }: { data: AppData; student: Student }) {
  const totals = getStudentAttendanceTotals(data, student.id);
  const today = todayJalaliDay();

  return (
    <article className="bg-card text-card-foreground mx-auto flex w-full max-w-2xl flex-col gap-5 rounded-2xl border p-5 sm:p-6 print:max-w-none print:rounded-none print:border-0 print:p-0">
      <header className="flex flex-col gap-1 border-b pb-4">
        {data.profile.schoolName ? (
          <p className="text-muted-foreground text-xs">{data.profile.schoolName}</p>
        ) : null}
        <h2 className="text-xl font-bold tracking-tight">کارنامهٔ توصیفی پایهٔ سوم</h2>
        <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span>کلاس: {data.profile.className || "کلاس سوم"}</span>
          {data.profile.teacherName ? <span>معلم: {data.profile.teacherName}</span> : null}
          <span>تاریخ: {formatJalaliLong(today)}</span>
        </div>
      </header>

      <div className="bg-muted/50 rounded-2xl px-4 py-3 print:bg-transparent print:px-0">
        <p className="text-muted-foreground text-xs">نام دانش‌آموز</p>
        <p className="mt-0.5 text-base font-bold">{student.name}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-muted-foreground px-2 py-2 text-start font-medium">درس</th>
              <th className="text-muted-foreground px-2 py-2 text-start font-medium">سطح عملکرد</th>
              <th className="text-muted-foreground px-2 py-2 text-start font-medium">توضیح معلم</th>
            </tr>
          </thead>
          <tbody>
            {SUBJECTS.map((subject) => {
              const record = getEvaluation(data, student.id, subject.id);
              return (
                <tr key={subject.id} className="border-b last:border-b-0">
                  <td className="px-2 py-2.5 font-medium whitespace-nowrap">{subject.name}</td>
                  <td className="px-2 py-2.5">
                    {record?.level ? (
                      <Badge
                        variant="outline"
                        className={cn(
                          LEVEL_BADGE[record.level],
                          "print:text-foreground print:border-current print:bg-transparent",
                        )}
                      >
                        {levelLabel(record.level)}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-xs">ثبت نشده</span>
                    )}
                  </td>
                  <td className="text-muted-foreground px-2 py-2.5 text-xs leading-6">
                    {record?.note || "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-muted/50 rounded-xl px-2 py-3 print:bg-transparent">
          <p className="text-muted-foreground text-[11px]">روزهای حضور</p>
          <p className="mt-0.5 text-base font-bold">{toPersianDigits(totals.present)}</p>
        </div>
        <div className="bg-muted/50 rounded-xl px-2 py-3 print:bg-transparent">
          <p className="text-muted-foreground text-[11px]">روزهای غیبت</p>
          <p className="mt-0.5 text-base font-bold">{toPersianDigits(totals.absent)}</p>
        </div>
        <div className="bg-muted/50 rounded-xl px-2 py-3 print:bg-transparent">
          <p className="text-muted-foreground text-[11px]">تأخیر</p>
          <p className="mt-0.5 text-base font-bold">{toPersianDigits(totals.late)}</p>
        </div>
      </div>

      <footer className="text-muted-foreground flex items-center justify-between border-t pt-4 text-xs">
        <span>امضای معلم</span>
        <span>{formatJalaliLong(today)}</span>
      </footer>
    </article>
  );
}
