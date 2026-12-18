"use client";

import { EmptyState } from "@tarhino/ui/feedback/state";
import { PageHeader } from "@tarhino/ui/layout/page-header";
import { formatPersianDate } from "@tarhino/ui/lib/date";
import { toPersianDigits } from "@tarhino/ui/lib/number";
import { cn } from "@tarhino/ui/lib/utils";
import { Badge } from "@tarhino/ui/primitives/badge";
import { Button } from "@tarhino/ui/primitives/button";
import { Card, CardContent } from "@tarhino/ui/primitives/card";
import { Input } from "@tarhino/ui/primitives/input";
import { toast } from "@tarhino/ui/primitives/sonner";
import { Textarea } from "@tarhino/ui/primitives/textarea";
import { BookOpenCheck, Printer, Sparkles, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";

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

export function LessonPlans({ data, update }: LessonPlansProps) {
  const [subjectId, setSubjectId] = useState<SubjectId>("farsi");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState<number>(DEFAULT_DURATION_MINUTES);
  const [topicError, setTopicError] = useState(false);
  const [draft, setDraft] = useState<LessonPlan | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const suggestions = getSubjectTopics(subjectId);

  function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!topic.trim()) {
      setTopicError(true);
      return;
    }
    setTopicError(false);
    setDraft(generateLessonPlan({ subjectId, topic, durationMinutes: duration }));
    scrollToDraft();
  }

  function scrollToDraft() {
    if (typeof window === "undefined") return;
    window.requestAnimationFrame(() => {
      document
        .getElementById("lesson-draft")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function openPlan(plan: LessonPlan) {
    setDraft({ ...plan });
    setPendingDeleteId(null);
    scrollToDraft();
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
    setPendingDeleteId(null);
    if (draft?.id === id) setDraft(null);
    toast.success("طرح‌درس حذف شد.");
  }

  const stepMinutes = draft ? distributeMinutes(draft.durationMinutes) : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="print:hidden">
        <PageHeader
          title="طرح‌درس ۱۵ دقیقه‌ای"
          subtitle="با انتخاب درس و موضوع، یک طرح‌درس کوتاه و قابل چاپ برای پایهٔ سوم بساز"
        />
      </div>

      <Card className="gap-0 p-0 print:hidden">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={handleGenerate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-bold">درس</h2>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {SUBJECTS.map((subject) => {
                  const active = subjectId === subject.id;
                  return (
                    <button
                      key={subject.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSubjectId(subject.id)}
                      className={cn(
                        "focus-visible:ring-ring/50 h-11 rounded-xl border px-2 text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:text-sm",
                        active
                          ? "bg-primary text-primary-foreground border-transparent"
                          : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {subject.name}
                    </button>
                  );
                })}
              </div>
            </div>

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
                className="h-11 md:h-10"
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
                        "focus-visible:ring-ring/50 h-11 min-w-20 rounded-xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:text-sm",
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

            <Button type="submit" className="self-start">
              <Sparkles className="size-4" aria-hidden="true" />
              ساخت طرح‌درس
            </Button>
          </form>
        </CardContent>
      </Card>

      {draft ? (
        <div id="lesson-draft" className="flex flex-col gap-4">
          <Card className="gap-0 p-0 print:hidden">
            <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold">ویرایش طرح‌درس</h2>
                  <Badge variant="secondary">{getSubjectName(draft.subjectId)}</Badge>
                </div>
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
                          "h-10 rounded-xl border px-2.5 text-xs font-medium transition-colors",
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

              <div className="flex flex-col gap-1.5">
                <label htmlFor="draft-topic" className="text-muted-foreground text-xs">
                  موضوع درس
                </label>
                <Input
                  id="draft-topic"
                  value={draft.topic}
                  onChange={(event) =>
                    setDraft((current) =>
                      current ? { ...current, topic: event.target.value } : current,
                    )
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="draft-objectives" className="text-muted-foreground text-xs">
                    اهداف یادگیری (هر خط یک هدف)
                  </label>
                  <Textarea
                    id="draft-objectives"
                    value={draft.objectives}
                    onChange={(event) =>
                      setDraft((current) =>
                        current ? { ...current, objectives: event.target.value } : current,
                      )
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="draft-materials" className="text-muted-foreground text-xs">
                    مواد و ابزار
                  </label>
                  <Textarea
                    id="draft-materials"
                    value={draft.materials}
                    onChange={(event) =>
                      setDraft((current) =>
                        current ? { ...current, materials: event.target.value } : current,
                      )
                    }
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
                      value={draft[segment.field]}
                      onChange={(event) =>
                        setDraft((current) =>
                          current ? { ...current, [segment.field]: event.target.value } : current,
                        )
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={handleSaveDraft}>
                  ذخیرهٔ طرح‌درس
                </Button>
                <Button type="button" variant="outline" onClick={() => window.print()}>
                  <Printer className="size-4" aria-hidden="true" />
                  چاپ طرح‌درس
                </Button>
                <Button type="button" variant="ghost" onClick={() => setDraft(null)}>
                  بستن ویرایش
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2">
            <h2 className="text-muted-foreground text-sm font-bold print:hidden">پیش‌نمایش چاپ</h2>
            <LessonPlanSheet data={data} plan={draft} />
          </div>
        </div>
      ) : null}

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
            hint="درس و موضوع را انتخاب کن تا پیش‌نویس طرح‌درس‌ات ساخته شود؛ بعد می‌توانی ویرایش، ذخیره و چاپش کنی."
          />
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {data.lessonPlans.map((plan) => (
              <Card key={plan.id} size="sm" className="gap-0 p-0">
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{getSubjectName(plan.subjectId)}</Badge>
                    <span className="text-muted-foreground text-[11px]">
                      {toPersianDigits(plan.durationMinutes)} دقیقه
                    </span>
                    <span className="text-muted-foreground ms-auto text-[11px]">
                      {formatPersianDate(plan.updatedAt)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold">{plan.topic}</p>
                  {pendingDeleteId === plan.id ? (
                    <div className="border-destructive/40 bg-destructive/10 flex flex-col gap-2 rounded-xl border p-3 text-xs leading-6">
                      <p>طرح‌درس «{plan.topic}» حذف شود؟</p>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => confirmDelete(plan.id)}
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
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openPlan(plan)}
                      >
                        <Printer className="size-4" aria-hidden="true" />
                        مشاهده و چاپ
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`حذف طرح‌درس ${plan.topic}`}
                        onClick={() => setPendingDeleteId(plan.id)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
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
