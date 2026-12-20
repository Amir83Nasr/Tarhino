"use client";

import { EmptyState } from "@tarhino/ui/feedback/state";
import { toPersianDigits } from "@tarhino/ui/lib/number";
import { cn } from "@tarhino/ui/lib/utils";
import { JalaliRangeCalendar } from "@tarhino/ui/persian/persian-calendar";
import { Badge } from "@tarhino/ui/primitives/badge";
import { Button } from "@tarhino/ui/primitives/button";
import { Card, CardContent } from "@tarhino/ui/primitives/card";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@tarhino/ui/primitives/drawer";
import { Input } from "@tarhino/ui/primitives/input";
import { Popover, PopoverContent, PopoverTrigger } from "@tarhino/ui/primitives/popover";
import { toast } from "@tarhino/ui/primitives/sonner";
import {
  CalendarDays,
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
import { type FormEvent, Fragment, useState } from "react";

import {
  addAssessment,
  addStudent,
  dayKey,
  getAttendanceSummary,
  getEvaluation,
  getEvaluationProgress,
  getStudentAttendanceTotals,
  getStudentFullName,
  getSubjectAssessments,
  getSubjectOverallLevel,
  markAllPresent,
  parseDayKey,
  removeAssessment,
  removeStudent,
  renameStudent,
  setAttendance,
  setEvaluationLevel,
  setEvaluationNote,
  sortStudents,
  todayJalaliDay,
  updateAssessment,
} from "./data";
import {
  addDays,
  formatJalaliLong,
  getHolidayInfo,
  getWeekdayName,
  isWeekendDay,
  nearestSchoolDay,
  stepSchoolDay,
} from "./holidays";
import {
  type AppData,
  type Assessment,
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

export type ClassView = "students" | "attendance" | "evaluation" | "report";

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
};

function levelLabel(level: EvaluationLevel): string {
  return EVALUATION_LEVELS.find((item) => item.id === level)?.label ?? "";
}

export function ClassPanel({ view, data, update }: ClassBookProps & { view: ClassView }) {
  return (
    <div className="flex flex-col gap-4">
      {view === "students" ? <StudentsPanel data={data} update={update} /> : null}
      {view === "attendance" ? <AttendancePanel data={data} update={update} /> : null}
      {view === "evaluation" ? <EvaluationPanel data={data} update={update} /> : null}
      {view === "report" ? <ReportPanel data={data} /> : null}
    </div>
  );
}

// ── STUDENTS ─────────────────────────────────────────────────────────────

function StudentsPanel({ data, update }: ClassBookProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const sortedStudents = sortStudents(data.students);
  const selectedStudent = data.students.find((student) => student.id === selectedId) ?? null;

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;
    update((current) => addStudent(current, firstName, lastName));
    setFirstName("");
    setLastName("");
    setAddOpen(false);
    toast.success("دانش‌آموز به فهرست اضافه شد.");
  }

  function openStudent(studentId: string) {
    setSelectedId(studentId);
    setEditingId(null);
    setPendingDeleteId(null);
  }

  function closeDrawer() {
    setSelectedId(null);
    setEditingId(null);
    setPendingDeleteId(null);
  }

  function startEdit(student: Student) {
    setEditingId(student.id);
    setEditFirstName(student.firstName);
    setEditLastName(student.lastName);
    setPendingDeleteId(null);
  }

  function saveEdit(studentId: string) {
    if (!editFirstName.trim() || !editLastName.trim()) return;
    update((current) => renameStudent(current, studentId, editFirstName, editLastName));
    setEditingId(null);
    toast.success("نام دانش‌آموز ویرایش شد.");
  }

  function confirmDelete(studentId: string) {
    update((current) => removeStudent(current, studentId));
    closeDrawer();
    toast.success("دانش‌آموز و سوابق او حذف شد.");
  }

  return (
    <div className="flex flex-col gap-4">
      {data.students.length === 0 ? (
        <EmptyState
          icon={<Users className="size-7" aria-hidden="true" />}
          title="هنوز دانش‌آموزی ثبت نشده است"
          hint="با دکمه‌ی + پایین صفحه، نام و نام خانوادگی دانش‌آموزان کلاس را اضافه کن تا حضور و غیاب، ارزشیابی توصیفی و کارنامه فعال شوند."
        />
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {sortedStudents.map((student, index) => {
            const fullName = getStudentFullName(student);
            const rowNumber = toPersianDigits(index + 1);
            const progress = getEvaluationProgress(data, student.id);
            const totals = getStudentAttendanceTotals(data, student.id);
            return (
              <Card key={student.id} size="sm" className="gap-0 p-0">
                <CardContent className="p-0">
                  <button
                    type="button"
                    onClick={() => openStudent(student.id)}
                    aria-label={`ردیف ${rowNumber}، جزئیات و عملیات ${fullName}`}
                    className="group hover:border-ring/40 focus-visible:ring-ring/50 flex w-full cursor-pointer items-center gap-3 rounded-2xl p-3 text-start transition-[border-color] outline-none focus-visible:ring-3 sm:p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="bg-secondary text-secondary-foreground flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold tabular-nums"
                    >
                      {rowNumber}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{fullName}</span>
                      <span className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                        <span>
                          ارزشیابی: {toPersianDigits(progress.rated)} از{" "}
                          {toPersianDigits(progress.total)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>غیبت: {toPersianDigits(totals.absent)}</span>
                      </span>
                    </span>
                    <span className="bg-muted text-muted-foreground group-hover:bg-secondary group-hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors">
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </span>
                  </button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Button
        type="button"
        size="icon"
        aria-label="افزودن دانش‌آموز"
        onClick={() => setAddOpen(true)}
        className="fixed inset-e-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 size-14 rounded-full shadow-lg md:inset-e-6 md:bottom-6 print:hidden"
      >
        <Plus className="size-6" aria-hidden="true" />
      </Button>

      <Drawer
        open={addOpen}
        onOpenChange={(open) => {
          setAddOpen(open);
          if (!open) {
            setFirstName("");
            setLastName("");
          }
        }}
        showSwipeHandle
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>افزودن دانش‌آموز</DrawerTitle>
            <DrawerDescription>نام و نام خانوادگی دانش‌آموز را وارد کن.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={handleAdd} className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <Input
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                placeholder="نام"
                aria-label="نام دانش‌آموز"
                autoComplete="off"
              />
              <Input
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                placeholder="نام خانوادگی"
                aria-label="نام خانوادگی دانش‌آموز"
                autoComplete="off"
              />
            </div>
            <Button type="submit" className="w-full">
              <Plus className="size-4" aria-hidden="true" />
              افزودن دانش‌آموز
            </Button>
          </form>
        </DrawerContent>
      </Drawer>

      <Drawer
        open={selectedStudent !== null}
        onOpenChange={(open) => {
          if (!open) closeDrawer();
        }}
        showSwipeHandle
      >
        <DrawerContent>
          {selectedStudent ? (
            <StudentDrawerBody
              key={selectedStudent.id}
              data={data}
              student={selectedStudent}
              editing={editingId === selectedStudent.id}
              editFirstName={editFirstName}
              editLastName={editLastName}
              onEditFirstNameChange={setEditFirstName}
              onEditLastNameChange={setEditLastName}
              pendingDelete={pendingDeleteId === selectedStudent.id}
              onStartEdit={() => startEdit(selectedStudent)}
              onCancelEdit={() => setEditingId(null)}
              onSaveEdit={() => saveEdit(selectedStudent.id)}
              onAskDelete={() => setPendingDeleteId(selectedStudent.id)}
              onCancelDelete={() => setPendingDeleteId(null)}
              onConfirmDelete={() => confirmDelete(selectedStudent.id)}
            />
          ) : null}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

function StudentDrawerBody({
  data,
  student,
  editing,
  editFirstName,
  editLastName,
  onEditFirstNameChange,
  onEditLastNameChange,
  pendingDelete,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete,
}: {
  data: AppData;
  student: Student;
  editing: boolean;
  editFirstName: string;
  editLastName: string;
  onEditFirstNameChange: (value: string) => void;
  onEditLastNameChange: (value: string) => void;
  pendingDelete: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}) {
  const progress = getEvaluationProgress(data, student.id);
  const totals = getStudentAttendanceTotals(data, student.id);
  const fullName = getStudentFullName(student);

  return (
    <>
      <DrawerHeader>
        <DrawerTitle className="truncate">{fullName}</DrawerTitle>
        <DrawerDescription>جزئیات و عملیات دانش‌آموز</DrawerDescription>
      </DrawerHeader>

      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-muted/50 rounded-xl px-2 py-3">
          <p className="text-muted-foreground text-[11px]">ارزشیابی‌شده</p>
          <p className="mt-0.5 text-base font-bold">
            {toPersianDigits(progress.rated)} از {toPersianDigits(progress.total)}
          </p>
        </div>
        <div className="bg-muted/50 rounded-xl px-2 py-3">
          <p className="text-muted-foreground text-[11px]">روزهای حضور</p>
          <p className="mt-0.5 text-base font-bold">{toPersianDigits(totals.present)}</p>
        </div>
        <div className="bg-muted/50 rounded-xl px-2 py-3">
          <p className="text-muted-foreground text-[11px]">روزهای غیبت</p>
          <p className="mt-0.5 text-base font-bold">{toPersianDigits(totals.absent)}</p>
        </div>
      </div>

      {editing ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSaveEdit();
          }}
          className="flex flex-col gap-2"
        >
          <div className="flex items-center gap-2">
            <Input
              value={editFirstName}
              onChange={(event) => onEditFirstNameChange(event.target.value)}
              placeholder="نام"
              aria-label={`نام جدید ${fullName}`}
              autoComplete="off"
              autoFocus
            />
            <Input
              value={editLastName}
              onChange={(event) => onEditLastNameChange(event.target.value)}
              placeholder="نام خانوادگی"
              aria-label={`نام خانوادگی جدید ${fullName}`}
              autoComplete="off"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" className="flex-1">
              <Check className="size-4" aria-hidden="true" />
              ذخیره‌ی نام
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={onCancelEdit}>
              <X className="size-4" aria-hidden="true" />
              انصراف
            </Button>
          </div>
        </form>
      ) : null}

      {pendingDelete ? (
        <div className="border-destructive/40 bg-destructive/10 flex flex-col gap-2 rounded-xl border p-3 text-xs leading-6">
          <p>«{fullName}» و همه‌ی حضور و ارزشیابی‌های او حذف شود؟</p>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="destructive" onClick={onConfirmDelete}>
              حذف قطعی
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onCancelDelete}>
              انصراف
            </Button>
          </div>
        </div>
      ) : null}

      <DrawerFooter>
        {!editing && !pendingDelete ? (
          <>
            <Button type="button" variant="outline" className="w-full" onClick={onStartEdit}>
              <Pencil className="size-4" aria-hidden="true" />
              تغییر نام
            </Button>
            <Button type="button" variant="destructive" className="w-full" onClick={onAskDelete}>
              <Trash2 className="size-4" aria-hidden="true" />
              حذف دانش‌آموز
            </Button>
          </>
        ) : null}
      </DrawerFooter>
    </>
  );
}

// ── ATTENDANCE ───────────────────────────────────────────────────────────

function AttendancePanel({ data, update }: ClassBookProps) {
  const [todayKey] = useState(() => dayKey(nearestSchoolDay(todayJalaliDay())));
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const day = parseDayKey(selectedKey) ?? todayJalaliDay();

  const holiday = getHolidayInfo(day, data.customHolidays);
  const summary = getAttendanceSummary(data, selectedKey);

  function shiftDay(offset: 1 | -1) {
    setSelectedKey(dayKey(stepSchoolDay(day, offset)));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 print:hidden">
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
                <Badge variant="outline">ثبت‌نشده {toPersianDigits(summary.unmarked)}</Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={data.students.length === 0 || summary.unmarked === 0}
                onClick={() => {
                  update((current) => markAllPresent(current, selectedKey));
                  toast.success("حضور همه‌ی دانش‌آموزان برای این روز ثبت شد.");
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
          <div className="flex flex-col gap-1.5">
            {sortStudents(data.students).map((student, index) => {
              const fullName = getStudentFullName(student);
              const status = data.attendance[selectedKey]?.[student.id] ?? null;
              return (
                <Card key={student.id} size="sm" className="gap-0 p-0">
                  <CardContent className="flex items-center gap-2 px-3 py-2 sm:gap-3 sm:px-3.5 sm:py-2.5">
                    <span
                      aria-hidden="true"
                      className="bg-secondary text-secondary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums"
                    >
                      {toPersianDigits(index + 1)}
                    </span>
                    <p className="min-w-0 flex-1 truncate text-sm font-semibold">{fullName}</p>
                    <div className="grid shrink-0 grid-cols-2 gap-1">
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
                              "focus-visible:ring-ring/50 h-10 w-16 rounded-xl border text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:h-8 sm:w-16",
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

      {data.students.length > 0 ? (
        <Button
          type="button"
          size="icon"
          aria-label="چاپ لیست حضور و غیاب هفته‌ی اخیر"
          onClick={() => window.print()}
          className="fixed inset-e-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 size-14 rounded-full shadow-lg md:inset-e-6 md:bottom-6 print:hidden"
        >
          <Printer className="size-6" aria-hidden="true" />
        </Button>
      ) : null}

      <WeeklyAttendanceSheet data={data} />
    </div>
  );
}

function WeeklyAttendanceSheet({ data }: { data: AppData }) {
  const today = todayJalaliDay();
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6)).filter(
    (day) => !isWeekendDay(day),
  );
  const students = sortStudents(data.students);
  const firstDay = days[0];
  const lastDay = days[days.length - 1];

  return (
    <article className="bg-card text-card-foreground mx-auto hidden w-full max-w-2xl flex-col gap-4 rounded-2xl border p-5 sm:p-6 print:flex print:max-w-none print:rounded-none print:border-0 print:p-0">
      <header className="flex flex-col gap-1 border-b pb-4">
        {data.profile.schoolName ? (
          <p className="text-muted-foreground text-xs">{data.profile.schoolName}</p>
        ) : null}
        <h2 className="text-xl font-bold tracking-tight">لیست حضور و غیاب هفتگی</h2>
        <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span>کلاس: {data.profile.className || "کلاس سوم"}</span>
          {data.profile.teacherName ? <span>معلم: {data.profile.teacherName}</span> : null}
          <span>
            بازه‌ی زمانی:{" "}
            {firstDay && lastDay
              ? `${formatJalaliLong(firstDay)} تا ${formatJalaliLong(lastDay)}`
              : ""}
          </span>
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b">
              <th className="px-2 py-2 text-start font-medium">نام دانش‌آموز</th>
              {days.map((day) => {
                const holiday = getHolidayInfo(day, data.customHolidays);
                return (
                  <th key={dayKey(day)} className="px-1.5 py-2 text-center font-medium">
                    <span className="block">{getWeekdayName(day)}</span>
                    <span className="text-muted-foreground block text-[10px] font-normal">
                      {formatJalaliLong(day)}
                    </span>
                    {holiday ? (
                      <span className="text-muted-foreground block text-[10px] font-normal">
                        {holiday.kind === "official"
                          ? `تعطیل رسمی: ${holiday.label}`
                          : `تعطیل: ${holiday.label}`}
                      </span>
                    ) : null}
                  </th>
                );
              })}
              <th className="px-1.5 py-2 text-center font-medium">غیبت</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const fullName = getStudentFullName(student);
              const absents = days.filter(
                (day) => data.attendance[dayKey(day)]?.[student.id] === "absent",
              ).length;
              return (
                <tr key={student.id} className="border-b last:border-b-0">
                  <td className="px-2 py-2 font-medium whitespace-nowrap">{fullName}</td>
                  {days.map((day) => {
                    const key = dayKey(day);
                    const holiday = getHolidayInfo(day, data.customHolidays);
                    const status = data.attendance[key]?.[student.id] ?? null;
                    return (
                      <td key={key} className="px-1.5 py-2 text-center">
                        {holiday ? (
                          <span className="text-muted-foreground">تعطیل</span>
                        ) : status === "present" ? (
                          "حاضر"
                        ) : status === "absent" ? (
                          <span className="font-semibold">غایب</span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-1.5 py-2 text-center font-semibold">
                    {toPersianDigits(absents)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <footer className="text-muted-foreground flex items-center justify-between border-t pt-4 text-xs">
        <span>امضای معلم</span>
        <span>{formatJalaliLong(today)}</span>
      </footer>
    </article>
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
    <div
      className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6"
      role="group"
      aria-label="انتخاب دانش‌آموز"
    >
      {sortStudents(data.students).map((student, index) => {
        const active = student.id === selectedId;
        return (
          <button
            key={student.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(student.id)}
            className={cn(
              "focus-visible:ring-ring/50 flex h-11 shrink-0 snap-start items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:text-sm",
              active
                ? "bg-primary text-primary-foreground border-transparent"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold tabular-nums",
                active
                  ? "bg-primary-foreground/15 text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {toPersianDigits(index + 1)}
            </span>
            <span className="max-w-28 truncate">{getStudentFullName(student)}</span>
          </button>
        );
      })}
    </div>
  );
}

function SubjectChips({
  counts,
  selectedId,
  onSelect,
}: {
  counts: Record<string, number>;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6"
      role="group"
      aria-label="انتخاب درس"
    >
      {SUBJECTS.map((subject) => {
        const active = subject.id === selectedId;
        const count = counts[subject.id] ?? 0;
        return (
          <button
            key={subject.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(subject.id)}
            className={cn(
              "focus-visible:ring-ring/50 flex h-11 shrink-0 snap-start items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:text-sm",
              active
                ? "bg-primary text-primary-foreground border-transparent"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            <span>{subject.name}</span>
            {count > 0 ? (
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold tabular-nums",
                  active
                    ? "bg-primary-foreground/15 text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {toPersianDigits(count)}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function JalaliDayPicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (day: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const day = parseDayKey(value) ?? todayJalaliDay();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        aria-label={label}
        className="border-input bg-background text-foreground focus-visible:border-ring focus-visible:ring-ring/50 data-[popup-open]:border-ring flex h-11 w-full items-center gap-2 rounded-2xl border px-3 text-base transition-colors outline-none focus-visible:ring-3 md:h-10 md:text-sm"
      >
        <CalendarDays className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1 text-start">{formatJalaliLong(day)}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <JalaliRangeCalendar
          from={day}
          to={day}
          onSelect={(parts) => {
            onChange(dayKey(parts));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function AssessmentEditor({
  subjectName,
  initial,
  nextNumber,
  onCancel,
  onSave,
}: {
  subjectName: string;
  initial: Assessment | null;
  nextNumber: number;
  onCancel: () => void;
  onSave: (input: { title: string; day: string }) => void;
}) {
  const [title, setTitle] = useState(
    () => initial?.title ?? `ارزشیابی ${toPersianDigits(nextNumber)}`,
  );
  const [day, setDay] = useState(() => initial?.day ?? dayKey(todayJalaliDay()));
  const valid = title.trim().length > 0;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        onSave({ title, day });
      }}
      className="flex flex-col gap-3"
    >
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">عنوان ارزشیابی</span>
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="مثلاً آزمون میان‌ترم"
          aria-label={`عنوان ارزشیابی ${subjectName}`}
          autoComplete="off"
          autoFocus
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">تاریخ ارزشیابی</span>
        <JalaliDayPicker value={day} onChange={setDay} label={`تاریخ ارزشیابی ${subjectName}`} />
      </div>

      <p className="text-muted-foreground text-xs leading-6">
        این ارزشیابی برای همه‌ی دانش‌آموزان کلاس نمایش داده می‌شود؛ نمره‌ی هر دانش‌آموز را جداگانه
        ثبت می‌کنی.
      </p>

      <div className="flex items-center gap-2 pt-1">
        <Button type="submit" className="flex-1" disabled={!valid}>
          <Check className="size-4" aria-hidden="true" />
          {initial ? "ذخیره‌ی تغییرات" : "ثبت ارزشیابی"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          انصراف
        </Button>
      </div>
    </form>
  );
}

function EvaluationPanel({ data, update }: ClassBookProps) {
  const [selectedId, setSelectedId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(SUBJECTS[0]?.id ?? "farsi");
  const [editor, setEditor] = useState<{ assessment: Assessment | null } | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const sortedStudents = sortStudents(data.students);
  const activeStudent =
    sortedStudents.find((student) => student.id === selectedId) ?? sortedStudents[0];

  if (!activeStudent) {
    return (
      <EmptyState
        icon={<Users className="size-7" aria-hidden="true" />}
        title="دانش‌آموزی برای ارزشیابی نیست"
        hint="ابتدا در بخش «دانش‌آموزان» فهرست کلاس را کامل کن."
      />
    );
  }

  const activeSubject =
    SUBJECTS.find((subject) => subject.id === selectedSubjectId) ?? SUBJECTS[0]!;
  const assessments = getSubjectAssessments(data, activeSubject.id);
  const counts: Record<string, number> = {};
  for (const subject of SUBJECTS) {
    counts[subject.id] = getSubjectAssessments(data, subject.id).length;
  }
  const progress = getEvaluationProgress(data, activeStudent.id);
  const percent = progress.total > 0 ? Math.round((progress.rated / progress.total) * 100) : 0;

  function selectStudent(id: string) {
    setSelectedId(id);
    setEditor(null);
    setPendingDeleteId(null);
  }

  function selectSubject(id: string) {
    setSelectedSubjectId(id);
    setEditor(null);
    setPendingDeleteId(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <StudentChips data={data} selectedId={activeStudent.id} onSelect={selectStudent} />

      <Card size="sm" className="gap-0 p-0">
        <CardContent className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium">{getStudentFullName(activeStudent)}</span>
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

      <SubjectChips counts={counts} selectedId={activeSubject.id} onSelect={selectSubject} />

      <Card size="sm" className="gap-0 p-0">
        <CardContent className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold">{activeSubject.name}</h3>
              <p className="text-muted-foreground text-xs">
                {assessments.length > 0
                  ? `${toPersianDigits(assessments.length)} ارزشیابی برای کلاس`
                  : "هنوز ارزشیابی‌ای تعریف نشده"}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setPendingDeleteId(null);
                setEditor({ assessment: null });
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              افزودن ارزشیابی
            </Button>
          </div>

          {assessments.length === 0 ? (
            <p className="text-muted-foreground border-border rounded-xl border border-dashed px-3 py-6 text-center text-xs leading-6">
              برای این درس ارزشیابی‌ای تعریف نشده است. با دکمه‌ی «افزودن ارزشیابی» یک آزمون یا پرسش
              کلاسی تعریف کن تا برای همه‌ی دانش‌آموزان ظاهر شود.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {assessments.map((assessment) => {
                const assessmentDay = parseDayKey(assessment.day) ?? todayJalaliDay();
                const score = getEvaluation(data, activeStudent.id, assessment.id);
                const pendingDelete = pendingDeleteId === assessment.id;
                return (
                  <div
                    key={assessment.id}
                    className="border-border flex flex-col gap-3 rounded-xl border p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{assessment.title}</p>
                        <p className="text-muted-foreground mt-0.5 text-[11px]">
                          {formatJalaliLong(assessmentDay)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {score?.level ? (
                          <Badge variant="outline" className={LEVEL_BADGE[score.level]}>
                            {levelLabel(score.level)}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-xs">نمره ثبت نشده</span>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`ویرایش ${assessment.title}`}
                          onClick={() => {
                            setPendingDeleteId(null);
                            setEditor({ assessment });
                          }}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`حذف ${assessment.title}`}
                          onClick={() => setPendingDeleteId(assessment.id)}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {EVALUATION_LEVELS.map((level) => {
                        const active = score?.level === level.id;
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
                                  assessment.id,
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
                      key={`${activeStudent.id}-${assessment.id}`}
                      defaultValue={score?.note ?? ""}
                      onBlur={(event) => {
                        const value = event.target.value;
                        const current =
                          getEvaluation(data, activeStudent.id, assessment.id)?.note ?? "";
                        if (value.trim() === current.trim()) return;
                        update((draft) =>
                          setEvaluationNote(draft, activeStudent.id, assessment.id, value),
                        );
                      }}
                      placeholder="توضیح کوتاه برای کارنامه (اختیاری)"
                      aria-label={`توضیح معلم برای ${assessment.title}`}
                    />

                    {pendingDelete ? (
                      <div className="border-destructive/40 bg-destructive/10 flex flex-col gap-2 rounded-xl border p-2.5 text-xs leading-6">
                        <p>
                          ارزشیابی «{assessment.title}» و نمره‌های همه‌ی دانش‌آموزان در آن حذف شود؟
                        </p>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              update((current) => removeAssessment(current, assessment.id));
                              setPendingDeleteId(null);
                              toast.success("ارزشیابی حذف شد.");
                            }}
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
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Drawer
        open={editor !== null}
        onOpenChange={(open) => {
          if (!open) setEditor(null);
        }}
        showSwipeHandle
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>
              {editor?.assessment ? "ویرایش ارزشیابی" : "افزودن ارزشیابی"} — {activeSubject.name}
            </DrawerTitle>
            <DrawerDescription>
              عنوان و تاریخ ارزشیابی کلاسی را مشخص کن؛ بعد نمره‌ی هر دانش‌آموز را جداگانه ثبت
              می‌کنی.
            </DrawerDescription>
          </DrawerHeader>
          {editor ? (
            <AssessmentEditor
              key={editor.assessment?.id ?? "new"}
              subjectName={activeSubject.name}
              initial={editor.assessment}
              nextNumber={assessments.length + 1}
              onCancel={() => setEditor(null)}
              onSave={(input) => {
                if (editor.assessment) {
                  update((current) => updateAssessment(current, editor.assessment!.id, input));
                  toast.success("ارزشیابی ویرایش شد.");
                } else {
                  update((current) =>
                    addAssessment(current, {
                      subjectId: activeSubject.id,
                      title: input.title,
                      day: input.day,
                    }),
                  );
                  toast.success("ارزشیابی برای همه‌ی دانش‌آموزان اضافه شد.");
                }
                setEditor(null);
              }}
            />
          ) : null}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

// ── REPORT CARD ──────────────────────────────────────────────────────────

function ReportPanel({ data }: { data: AppData }) {
  const [selectedId, setSelectedId] = useState("");
  const sortedStudents = sortStudents(data.students);
  const activeStudent =
    sortedStudents.find((student) => student.id === selectedId) ?? sortedStudents[0] ?? null;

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
      </div>
      <Button
        type="button"
        size="icon"
        aria-label="چاپ کارنامه"
        onClick={() => window.print()}
        className="fixed inset-e-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 size-14 rounded-full shadow-lg md:inset-e-6 md:bottom-6 print:hidden"
      >
        <Printer className="size-6" aria-hidden="true" />
      </Button>
      <ReportCardSheet data={data} student={activeStudent} />
    </div>
  );
}

function ReportCardSheet({ data, student }: { data: AppData; student: Student }) {
  const today = todayJalaliDay();

  return (
    <article className="bg-card text-card-foreground mx-auto flex w-full max-w-2xl flex-col gap-5 rounded-2xl border p-5 sm:p-6 print:max-w-none print:rounded-none print:border-0 print:p-0">
      <header className="flex flex-col gap-1 border-b pb-4">
        {data.profile.schoolName ? (
          <p className="text-muted-foreground text-xs">{data.profile.schoolName}</p>
        ) : null}
        <h2 className="text-xl font-bold tracking-tight">کارنامه‌ی توصیفی پایه‌ی سوم</h2>
        <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span>کلاس: {data.profile.className || "کلاس سوم"}</span>
          {data.profile.teacherName ? <span>معلم: {data.profile.teacherName}</span> : null}
          <span>تاریخ: {formatJalaliLong(today)}</span>
        </div>
      </header>

      <div className="bg-muted/50 rounded-2xl px-4 py-3 print:bg-transparent print:px-0">
        <p className="text-muted-foreground text-xs">نام دانش‌آموز</p>
        <p className="mt-0.5 text-base font-bold">{getStudentFullName(student)}</p>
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
              const assessments = getSubjectAssessments(data, subject.id);
              const overall = getSubjectOverallLevel(data, student.id, subject.id);
              return (
                <Fragment key={subject.id}>
                  <tr className="border-b">
                    <td className="px-2 py-2.5 align-top font-medium whitespace-nowrap">
                      {subject.name}
                    </td>
                    <td className="px-2 py-2.5 align-top">
                      {overall ? (
                        <Badge
                          variant="outline"
                          className={cn(
                            LEVEL_BADGE[overall],
                            "print:text-foreground print:border-current print:bg-transparent",
                          )}
                        >
                          {levelLabel(overall)}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">ثبت نشده</span>
                      )}
                    </td>
                    <td className="text-muted-foreground px-2 py-2.5 align-top text-xs leading-6">
                      {assessments.length > 0
                        ? `جمع‌بندی ${toPersianDigits(assessments.length)} ارزشیابی`
                        : "—"}
                    </td>
                  </tr>
                  {assessments.map((assessment) => {
                    const assessmentDay = parseDayKey(assessment.day) ?? todayJalaliDay();
                    const score = getEvaluation(data, student.id, assessment.id);
                    return (
                      <tr key={assessment.id} className="border-b last:border-b-0">
                        <td className="text-muted-foreground px-2 py-2 ps-6 text-xs leading-6">
                          <span className="block font-medium">{assessment.title}</span>
                          <span className="block text-[11px]">
                            {formatJalaliLong(assessmentDay)}
                          </span>
                        </td>
                        <td className="px-2 py-2 align-top">
                          {score?.level ? (
                            <Badge
                              variant="outline"
                              className={cn(
                                LEVEL_BADGE[score.level],
                                "print:text-foreground print:border-current print:bg-transparent",
                              )}
                            >
                              {levelLabel(score.level)}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-xs">ثبت نشده</span>
                          )}
                        </td>
                        <td className="text-muted-foreground px-2 py-2 text-xs leading-6">
                          {score?.note || "—"}
                        </td>
                      </tr>
                    );
                  })}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <footer className="text-muted-foreground flex items-center justify-between border-t pt-4 text-xs">
        <span>امضای معلم</span>
        <span>{formatJalaliLong(today)}</span>
      </footer>
    </article>
  );
}
