"use client";

import { EmptyState } from "@tarhino/ui/feedback/state";
import { formatPersianDate } from "@tarhino/ui/lib/date";
import { toPersianDigits } from "@tarhino/ui/lib/number";
import { cn } from "@tarhino/ui/lib/utils";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tarhino/ui/primitives/select";
import { toast } from "@tarhino/ui/primitives/sonner";
import { Textarea } from "@tarhino/ui/primitives/textarea";
import { BookOpenCheck, ChevronLeft, Plus, Printer, Save, Sparkles, Trash2 } from "lucide-react";
import { type FormEvent, Fragment, useState } from "react";

import { removeLessonPlan, saveLessonPlan } from "./data";
import {
  DEFAULT_DURATION_MINUTES,
  distributeMinutes,
  DURATION_OPTIONS,
  generateLessonPlan,
  getLessonSteps,
  getSubjectName,
  getSubjectTopics,
  LESSON_SEGMENTS,
} from "./lesson-plan";
import { type AppData, type LessonPlan, type SubjectId, SUBJECTS } from "./types";

interface LessonPlansProps {
  data: AppData;
  update: (updater: (current: AppData) => AppData) => void;
}

const SUBJECT_ITEMS = SUBJECTS.map((subject) => ({ label: subject.name, value: subject.id }));

export function LessonPlans({ data, update }: LessonPlansProps) {
  const [subjectId, setSubjectId] = useState<SubjectId>("farsi");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState<number>(DEFAULT_DURATION_MINUTES);
  const [topicError, setTopicError] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState<LessonPlan | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const suggestions = getSubjectTopics(subjectId);

  function closeAddDrawer() {
    setAddOpen(false);
    setTopic("");
    setTopicError(false);
  }

  function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!topic.trim()) {
      setTopicError(true);
      return;
    }
    setTopicError(false);
    setDraft(generateLessonPlan({ subjectId, topic, durationMinutes: duration }));
    setPendingDeleteId(null);
    closeAddDrawer();
  }

  function openPlan(plan: LessonPlan) {
    setDraft({ ...plan });
    setPendingDeleteId(null);
  }

  function closePlanDrawer() {
    setDraft(null);
    setPendingDeleteId(null);
  }

  function handleSaveDraft() {
    if (!draft) return;
    if (!draft.topic.trim()) {
      toast.error("موضوع درس را بنویس.");
      return;
    }
    const clean: LessonPlan = { ...draft, topic: draft.topic.replace(/\s+/g, " ").trim() };
    update((current) => saveLessonPlan(current, clean));
    setDraft(clean);
    toast.success("طرح‌درس ذخیره شد.");
  }

  function confirmDelete(id: string) {
    update((current) => removeLessonPlan(current, id));
    closePlanDrawer();
    toast.success("طرح‌درس حذف شد.");
  }

  const stepMinutes = draft ? distributeMinutes(draft.durationMinutes) : null;

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 print:hidden" aria-labelledby="saved-plans-title">
        <div className="flex items-center justify-between gap-2">
          <h2 id="saved-plans-title" className="text-base font-bold">
            طرح‌درس‌های ذخیره‌شده
          </h2>
          <Badge variant="secondary">{toPersianDigits(data.lessonPlans.length)} طرح‌درس</Badge>
        </div>

        {data.lessonPlans.length === 0 ? (
          <EmptyState
            icon={<BookOpenCheck className="size-7" aria-hidden="true" />}
            title="هنوز طرح‌درسی ذخیره نشده است"
            hint="با دکمه‌ی + پایین صفحه، درس و موضوع را انتخاب کن تا طرح‌درس ساخته شود؛ بعد می‌توانی ویرایش، ذخیره و چاپش کنی."
          />
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {data.lessonPlans.map((plan) => (
              <Card key={plan.id} size="sm" className="gap-0 p-0">
                <CardContent className="p-0">
                  <button
                    type="button"
                    onClick={() => openPlan(plan)}
                    aria-label={`جزئیات و عملیات طرح‌درس ${plan.topic}`}
                    className="group hover:border-ring/40 focus-visible:ring-ring/50 flex w-full cursor-pointer items-center gap-3 rounded-2xl p-3 text-start transition-[border-color] outline-none focus-visible:ring-3 sm:p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="bg-secondary text-secondary-foreground flex size-9 shrink-0 items-center justify-center rounded-xl"
                    >
                      <BookOpenCheck className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{plan.topic}</span>
                      <span className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                        <span>{getSubjectName(plan.subjectId)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{toPersianDigits(plan.durationMinutes)} دقیقه</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatPersianDate(plan.updatedAt)}</span>
                      </span>
                    </span>
                    <span className="bg-muted text-muted-foreground group-hover:bg-secondary group-hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors">
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </span>
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Button
        type="button"
        size="icon"
        aria-label="ساخت طرح‌درس جدید"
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
        <DrawerContent className="print:hidden">
          <DrawerHeader>
            <DrawerTitle>طرح‌درس جدید</DrawerTitle>
            <DrawerDescription>درس، موضوع و مدت زمان را انتخاب کن.</DrawerDescription>
          </DrawerHeader>
          <form onSubmit={handleGenerate} className="flex flex-col gap-3">
            <Select
              items={SUBJECT_ITEMS}
              value={subjectId}
              onValueChange={(value) => {
                const next = SUBJECTS.find((subject) => subject.id === value);
                if (next) setSubjectId(next.id);
              }}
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
              <label htmlFor="lesson-topic" className="text-sm font-bold">
                موضوع یا عنوان درس
              </label>
              <Input
                id="lesson-topic"
                value={topic}
                onChange={(event) => {
                  setTopic(event.target.value);
                  if (event.target.value.trim()) setTopicError(false);
                }}
                placeholder="مثلاً کسرها، روخوانی درس، مشاهده و پیش‌بینی…"
                aria-invalid={topicError}
                autoComplete="off"
              />
              {topicError ? (
                <p role="alert" className="text-destructive text-xs">
                  موضوع درس را بنویس یا یکی از پیشنهادهای زیر را انتخاب کن.
                </p>
              ) : null}
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => {
                      setTopic(suggestion);
                      setTopicError(false);
                    }}
                    className="border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 rounded-full border px-3 py-1.5 text-xs transition-colors outline-none focus-visible:ring-2"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-bold">مدت زمان</span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="مدت زمان طرح‌درس">
                {DURATION_OPTIONS.map((option) => {
                  const active = duration === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDuration(option)}
                      className={cn(
                        "focus-visible:ring-ring/50 h-11 min-w-20 flex-1 rounded-xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:text-sm",
                        active
                          ? "bg-primary text-primary-foreground border-transparent"
                          : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {toPersianDigits(option)} دقیقه
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit" className="w-full">
              <Sparkles className="size-4" aria-hidden="true" />
              ساخت طرح‌درس
            </Button>
          </form>
        </DrawerContent>
      </Drawer>

      <Drawer
        open={draft !== null}
        onOpenChange={(open) => {
          if (!open) closePlanDrawer();
        }}
        showSwipeHandle
      >
        <DrawerContent className="print:hidden">
          {draft ? (
            <Fragment key={draft.id}>
              <DrawerHeader>
                <DrawerTitle className="w-full truncate text-start">
                  {draft.topic.trim() || "طرح‌درس جدید"}
                </DrawerTitle>
                <DrawerDescription className="w-full text-start">
                  {getSubjectName(draft.subjectId)} · {toPersianDigits(draft.durationMinutes)} دقیقه
                  {data.lessonPlans.some((plan) => plan.id === draft.id)
                    ? ` · ${formatPersianDate(draft.updatedAt)}`
                    : null}
                </DrawerDescription>
              </DrawerHeader>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="draft-topic" className="text-muted-foreground text-xs">
                  موضوع درس
                </label>
                <Input
                  id="draft-topic"
                  dir="rtl"
                  defaultValue={draft.topic}
                  onChange={(event) => {
                    const value = event.target.value;
                    setDraft((current) => (current ? { ...current, topic: value } : current));
                  }}
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-muted-foreground text-xs">مدت زمان</span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="مدت زمان">
                  {DURATION_OPTIONS.map((option) => {
                    const active = draft.durationMinutes === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setDraft((current) =>
                            current ? { ...current, durationMinutes: option } : current,
                          )
                        }
                        className={cn(
                          "focus-visible:ring-ring/50 h-11 min-w-20 flex-1 rounded-xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:text-sm",
                          active
                            ? "bg-primary text-primary-foreground border-transparent"
                            : "border-border bg-background text-muted-foreground hover:bg-muted",
                        )}
                      >
                        {toPersianDigits(option)} دقیقه
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="draft-objectives" className="text-muted-foreground text-xs">
                    اهداف یادگیری (هر خط یک هدف)
                  </label>
                  <Textarea
                    id="draft-objectives"
                    dir="rtl"
                    defaultValue={draft.objectives}
                    onChange={(event) => {
                      const value = event.target.value;
                      setDraft((current) =>
                        current ? { ...current, objectives: value } : current,
                      );
                    }}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="draft-materials" className="text-muted-foreground text-xs">
                    مواد و ابزار
                  </label>
                  <Textarea
                    id="draft-materials"
                    dir="rtl"
                    defaultValue={draft.materials}
                    onChange={(event) => {
                      const value = event.target.value;
                      setDraft((current) => (current ? { ...current, materials: value } : current));
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {LESSON_SEGMENTS.map((segment) => (
                  <div key={segment.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={`draft-${segment.field}`} className="text-xs font-medium">
                        {segment.label}
                      </label>
                      <Badge variant="outline">
                        {toPersianDigits(stepMinutes?.[segment.id] ?? 0)} دقیقه
                      </Badge>
                    </div>
                    <Textarea
                      id={`draft-${segment.field}`}
                      dir="rtl"
                      defaultValue={draft[segment.field]}
                      onChange={(event) => {
                        const value = event.target.value;
                        setDraft((current) =>
                          current ? { ...current, [segment.field]: value } : current,
                        );
                      }}
                    />
                  </div>
                ))}
              </div>

              {pendingDeleteId === draft.id ? (
                <div className="border-destructive/40 bg-destructive/10 flex flex-col gap-2 rounded-xl border p-3 text-xs leading-6">
                  <p>طرح‌درس «{draft.topic}» حذف شود؟</p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => confirmDelete(draft.id)}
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

              <DrawerFooter>
                {pendingDeleteId !== draft.id ? (
                  <>
                    <Button type="button" className="w-full" onClick={handleSaveDraft}>
                      <Save className="size-4" aria-hidden="true" />
                      ذخیره‌ی طرح‌درس
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => window.print()}
                    >
                      <Printer className="size-4" aria-hidden="true" />
                      چاپ طرح‌درس
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      className="w-full"
                      onClick={() => setPendingDeleteId(draft.id)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      حذف طرح‌درس
                    </Button>
                  </>
                ) : null}
              </DrawerFooter>
            </Fragment>
          ) : null}
        </DrawerContent>
      </Drawer>

      {draft ? (
        <div className="hidden print:block">
          <LessonPlanSheet data={data} plan={draft} />
        </div>
      ) : null}
    </div>
  );
}

function LessonPlanSheet({ data, plan }: { data: AppData; plan: LessonPlan }) {
  const steps = getLessonSteps(plan);
  const objectives = plan.objectives
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <article className="bg-card text-card-foreground mx-auto flex w-full max-w-3xl flex-col gap-5 rounded-2xl border p-5 sm:p-6 print:max-w-none print:rounded-none print:border-0 print:p-0">
      <header className="flex flex-col gap-2 border-b pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-muted-foreground text-xs">
            طرح‌درس {toPersianDigits(plan.durationMinutes)} دقیقه‌ای
          </p>
          <Badge variant="outline" className="print:border-current">
            {getSubjectName(plan.subjectId)}
          </Badge>
        </div>
        <h2 className="text-xl font-bold tracking-tight">{plan.topic}</h2>
        <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {data.profile.className ? <span>کلاس: {data.profile.className}</span> : null}
          {data.profile.teacherName ? <span>معلم: {data.profile.teacherName}</span> : null}
          {data.profile.schoolName ? <span>{data.profile.schoolName}</span> : null}
        </div>
      </header>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-bold">اهداف یادگیری</h3>
        {objectives.length > 0 ? (
          <ul className="flex list-disc flex-col gap-1 ps-5 text-xs leading-6 sm:text-sm">
            {objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-xs">—</p>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-bold">مواد و ابزار</h3>
        <p className="text-muted-foreground text-xs leading-6 sm:text-sm">
          {plan.materials || "—"}
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-bold">مراحل اجرا</h3>
        <ol className="flex flex-col gap-2">
          {steps.map((step) => (
            <li key={step.id} className="border-border rounded-2xl border p-3 print:rounded-none">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">{step.label}</p>
                <Badge variant="secondary" className="print:border print:bg-transparent">
                  {toPersianDigits(step.minutes)} دقیقه
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1 text-xs leading-6 whitespace-pre-line sm:text-sm">
                {step.text || "—"}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs">
        <span>تاریخ تهیه: {formatPersianDate(plan.createdAt)}</span>
        <span>امضای معلم</span>
      </footer>
    </article>
  );
}
