import { createId } from "./data";
import { type LessonPlan, type SubjectId, SUBJECTS } from "./types";

export type LessonSegmentId = "opening" | "presentation" | "activity" | "closing" | "assessment";
export type LessonSegmentField = "opening" | "presentation" | "activity" | "closing" | "assessment";

export interface LessonSegmentSpec {
  id: LessonSegmentId;
  field: LessonSegmentField;
  label: string;
  weight: number;
}

/** بخش‌های ثابت یک طرح‌درس ۱۵ دقیقه‌ای و سهم زمانی هر بخش. */
export const LESSON_SEGMENTS: readonly LessonSegmentSpec[] = [
  { id: "opening", field: "opening", label: "شروع و انگیزه‌سازی", weight: 3 },
  { id: "presentation", field: "presentation", label: "ارائه‌ی مفهوم", weight: 5 },
  { id: "activity", field: "activity", label: "فعالیت دانش‌آموزان", weight: 4 },
  { id: "closing", field: "closing", label: "جمع‌بندی", weight: 2 },
  { id: "assessment", field: "assessment", label: "ارزشیابی سریع", weight: 1 },
];

export const DURATION_OPTIONS = [10, 15, 20, 30] as const;
export const DEFAULT_DURATION_MINUTES = 15;

export function clampDurationMinutes(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DURATION_MINUTES;
  return Math.min(120, Math.max(5, Math.round(value)));
}

/**
 * تقسیم دقیقه‌های کل بین بخش‌های طرح‌درس با روش بزرگ‌ترین باقیمانده؛
 * مجموع خروجی همیشه برابر کل و هر بخش دست‌کم یک دقیقه است.
 */
export function distributeMinutes(totalMinutes: number): Record<LessonSegmentId, number> {
  const total = clampDurationMinutes(totalMinutes);
  const weightSum = LESSON_SEGMENTS.reduce((sum, segment) => sum + segment.weight, 0);
  const shares = LESSON_SEGMENTS.map((segment) => (total * segment.weight) / weightSum);
  const minutes = shares.map((share) => Math.floor(share));
  let remaining = total - minutes.reduce((sum, value) => sum + value, 0);

  const order = shares
    .map((share, index) => ({ index, remainder: share - Math.floor(share) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);

  let cursor = 0;
  while (remaining > 0) {
    const target = order[cursor % order.length];
    if (target) minutes[target.index] = (minutes[target.index] ?? 0) + 1;
    remaining -= 1;
    cursor += 1;
  }

  // هر بخش باید دست‌کم یک دقیقه داشته باشد؛ کمبود را از بزرگ‌ترین بخش می‌گیریم.
  for (let index = 0; index < minutes.length; index += 1) {
    if ((minutes[index] ?? 0) >= 1) continue;
    let largestIndex = 0;
    for (let candidate = 1; candidate < minutes.length; candidate += 1) {
      if ((minutes[candidate] ?? 0) > (minutes[largestIndex] ?? 0)) largestIndex = candidate;
    }
    minutes[largestIndex] = (minutes[largestIndex] ?? 2) - 1;
    minutes[index] = 1;
  }

  const result = {} as Record<LessonSegmentId, number>;
  LESSON_SEGMENTS.forEach((segment, index) => {
    result[segment.id] = minutes[index] ?? 1;
  });
  return result;
}

interface SubjectGuide {
  materials: string;
  suggestions: readonly string[];
  objectives: (topic: string) => string;
  opening: (topic: string) => string;
  presentation: (topic: string) => string;
  activity: (topic: string) => string;
  closing: (topic: string) => string;
  assessment: (topic: string) => string;
}

const GUIDES: Record<SubjectId, SubjectGuide> = {
  farsi: {
    materials: "کتاب فارسی سوم، تخته یا مقوا، کارت واژه‌ها، مداد و دفتر",
    suggestions: ["روخوانی و درک متن", "واژه‌آموزی", "جمله‌سازی", "نگارش خلاق", "درک شنیداری"],
    objectives: (topic) =>
      [
        `خواندن روان و رسای متن مربوط به «${topic}»`,
        `درک معنای واژه‌ها و پیام اصلی درس «${topic}»`,
        `به کار بردن واژه‌های تازه‌ی «${topic}» در جمله‌سازی`,
      ].join("\n"),
    opening: (topic) =>
      `با یک پرسش کوتاه از تجربه‌های دانش‌آموزان درباره‌ی «${topic}» شروع کن و یک تصویر یا نکته‌ی جالب نشان بده تا کنجکاو شوند.`,
    presentation: (topic) =>
      `متن کوتاه «${topic}» را الگودهی و بلندخوانی کن؛ سپس واژه‌های کلیدی را روی تخته بنویس و معنا را با هم‌کلاسی‌ها بساز.`,
    activity: (topic) =>
      `دانش‌آموزان در جفت‌ها متن «${topic}» را برای هم بخوانند و دو پرسش از متن بسازند؛ چند جفت پرسش خود را بپرسند.`,
    closing: (topic) =>
      `با هم چند جمله‌ی کوتاه درباره‌ی پیام اصلی «${topic}» بگو و نکته‌ی کلیدی را روی تخته جمع‌بندی کن.`,
    assessment: (topic) =>
      `از سه دانش‌آموز بخواه یک جمله با واژه‌های تازه‌ی «${topic}» بسازند و درک متن را با یک پرسش کوتاه بسنج.`,
  },
  math: {
    materials: "کتاب ریاضی سوم، چینه یا مکعب، تخته، برگه‌ی تمرین",
    suggestions: [
      "الگوها",
      "عددهای چهار رقمی",
      "کسرها",
      "ضرب و تقسیم",
      "محیط و مساحت",
      "جمع و تفریق",
      "آمار و احتمال",
    ],
    objectives: (topic) =>
      [
        `درک مفهوم «${topic}» و بیان آن با زبان خود دانش‌آموز`,
        `حل یک مسئله‌ی ساده درباره‌ی «${topic}» با کمک دست‌ورزی`,
        `توضیح راه‌حل خود برای هم‌کلاسی`,
      ].join("\n"),
    opening: (topic) =>
      `با یک مسئله‌ی کوتاه از زندگی روزمره درباره‌ی «${topic}» و یک دست‌ورزی سریع با چینه یا اشیای کلاس شروع کن.`,
    presentation: (topic) =>
      `مفهوم «${topic}» را با یک مثال روی تخته گام‌به‌گام توضیح بده؛ از دانش‌آموزان بخواه هر گام را با هم تکرار کنند.`,
    activity: (topic) =>
      `دانش‌آموزان در گروه‌های دونفره تمرین «${topic}» را با دست‌ورزی یا رسم حل کنند و راه‌حل یک گروه روی تخته بررسی شود.`,
    closing: (topic) =>
      `با یک مثال دیگر، قاعده یا نکته‌ی کلیدی «${topic}» را جمع‌بندی کن و بپرس چه چیزی هنوز مبهم است.`,
    assessment: (topic) =>
      `یک پرسش کوتاه «${topic}» را روی تخته بنویس و از دانش‌آموزان بخواه پاسخ را روی برگه بنویسند.`,
  },
  science: {
    materials: "کتاب علوم سوم، وسایل ساده‌ی مشاهده (لیوان، آب، چراغ‌قوه)، برگه‌ی مشاهده",
    suggestions: [
      "مشاهده و پیش‌بینی",
      "مواد اطراف ما",
      "آب و هوا",
      "نور و سایه",
      "نیرو و حرکت",
      "گیاهان",
      "انرژی",
    ],
    objectives: (topic) =>
      [
        `مشاهده و توصیف ویژگی‌های مربوط به «${topic}»`,
        `پیش‌بینی و ثبت نتیجه‌ی یک مشاهده‌ی ساده درباره‌ی «${topic}»`,
        `گفت‌وگو درباره‌ی کاربرد «${topic}» در زندگی روزمره`,
      ].join("\n"),
    opening: (topic) =>
      `با یک پرسش یا نمایش کوتاه درباره‌ی «${topic}» کنجکاوی دانش‌آموزان را برانگیز و پیش‌بینی‌هایشان را روی تخته بنویس.`,
    presentation: (topic) =>
      `مفهوم «${topic}» را با یک مشاهده‌ی ساده یا نمایش عملی توضیح بده و از دانش‌آموزان بخواه آنچه می‌بینند را توصیف کنند.`,
    activity: (topic) =>
      `دانش‌آموزان در گروه‌های کوچک مشاهده‌ی «${topic}» را انجام دهند و نتیجه را در برگه‌ی مشاهده ثبت کنند.`,
    closing: (topic) =>
      `نتیجه‌های گروه‌ها را با هم مقایسه کن و جمع‌بندی کوتاهی درباره‌ی «${topic}» بگو.`,
    assessment: (topic) =>
      `از هر گروه یک پرسش درباره‌ی مشاهده‌ی «${topic}» بپرس و از آن‌ها بخواه نتیجه را در یک جمله بگویند.`,
  },
  social: {
    materials: "کتاب مطالعات اجتماعی سوم، نقشه یا تصویر، تخته",
    suggestions: ["خانواده و همکاری", "محله و شهر ما", "نقشه و جهت‌ها", "قوانین و مقررات", "مشاغل"],
    objectives: (topic) =>
      [
        `شناخت «${topic}» و بیان یک نمونه از زندگی روزمره`,
        `گفت‌وگو و همکاری با هم‌کلاسی‌ها درباره‌ی «${topic}»`,
        `احترام به قوانین و مسئولیت‌ها در «${topic}»`,
      ].join("\n"),
    opening: (topic) =>
      `با یک تصویر یا داستان کوتاه درباره‌ی «${topic}» گفت‌وگو را شروع کن و نظر دانش‌آموزان را بپرس.`,
    presentation: (topic) =>
      `مفهوم «${topic}» را با تصویر یا نقشه توضیح بده و دو نمونه از زندگی واقعی بگو.`,
    activity: (topic) =>
      `دانش‌آموزان در گروه‌ها درباره‌ی «${topic}» گفت‌وگو کنند و یک نتیجه‌ی گروهی روی برگه بنویسند.`,
    closing: (topic) =>
      `نتیجه‌های گروه‌ها را بخوان و نکته‌ی اصلی «${topic}» را با هم جمع‌بندی کنید.`,
    assessment: (topic) =>
      `از دو دانش‌آموز بخواه یک جمله درباره‌ی «${topic}» بگویند یا یک نمونه از تجربه‌ی خودشان تعریف کنند.`,
  },
  hediye: {
    materials: "کتاب هدیه‌های آسمان سوم، تصویر یا قصه‌ی کوتاه، تخته",
    suggestions: ["راستگویی و امانت", "مهربانی و کمک", "قصه‌های قرآنی", "نماز و نیایش"],
    objectives: (topic) =>
      [
        `آشنایی با پیام «${topic}» از طریق قصه یا آیه`,
        `بیان یک رفتار خوب متناسب با «${topic}»`,
        `گفت‌وگو درباره‌ی کاربرد «${topic}» در زندگی روزمره`,
      ].join("\n"),
    opening: (topic) =>
      `با یک قصه‌ی کوتاه یا پرسش ساده درباره‌ی «${topic}» شروع کن و از دانش‌آموزان بخواه تجربه‌های خود را بگویند.`,
    presentation: (topic) =>
      `پیام «${topic}» را با متن کتاب و یک مثال ساده توضیح بده و دانش‌آموزان را در گفت‌وگو مشارکت بده.`,
    activity: (topic) =>
      `دانش‌آموزان در جفت‌ها یک موقعیت از «${topic}» را نمایش دهند یا یک نقاشی کوتاه درباره‌ی آن بکشند.`,
    closing: (topic) => `با هم یک جمله‌ی زیبا درباره‌ی «${topic}» بسازید و آن را بلند بخوانید.`,
    assessment: (topic) =>
      `از دانش‌آموزان بپرس امروز چه کار خوبی متناسب با «${topic}» می‌توانند انجام دهند.`,
  },
  quran: {
    materials: "کتاب قرآن سوم، لوح یا تخته، پخش تلاوت (در صورت امکان)",
    suggestions: ["روخوانی سوره‌ها", "آموزش حروف و حرکات", "پیام‌های قرآنی", "گوش‌دادن به تلاوت"],
    objectives: (topic) =>
      [
        `روخوانی درست بخش کوتاهی از «${topic}»`,
        `شناخت پیام یا واژه‌های کلیدی «${topic}»`,
        `گوش‌دادن با دقت و تکرار صحیح «${topic}»`,
      ].join("\n"),
    opening: (topic) =>
      `با پخش یا خواندن آهنگین یک بخش کوتاه از «${topic}» شروع کن و از دانش‌آموزان بخواه با دقت گوش بدهند.`,
    presentation: (topic) =>
      `بخش کوتاه «${topic}» را الگودهی و تکرار کن؛ واژه‌ها یا پیام کلیدی آن را ساده توضیح بده.`,
    activity: (topic) =>
      `دانش‌آموزان در گروه‌های دونفره «${topic}» را برای هم تکرار کنند و یکدیگر را در خواندن همراهی کنند.`,
    closing: (topic) =>
      `همه با هم بخش کوتاه «${topic}» را یک‌بار بلند بخوانند و پیام آن را مرور کنید.`,
    assessment: (topic) =>
      `از چند دانش‌آموز بخواه یک بخش کوتاه از «${topic}» را بخوانند یا پیام آن را در یک جمله بگویند.`,
  },
  art: {
    materials: "مداد رنگی یا ماژیک، کاغذ، چسب و وسایل ساده‌ی کلاس",
    suggestions: ["نقاشی خلاق", "کاردستی با مواد دورریختنی", "طنین و ریتم", "نمایش خلاق"],
    objectives: (topic) =>
      [
        `پرورش خلاقیت از طریق فعالیت «${topic}»`,
        `بیان یک ایده‌ی شخصی با «${topic}»`,
        `معرفی اثر خود به هم‌کلاسی‌ها`,
      ].join("\n"),
    opening: (topic) =>
      `با نمایش یک نمونه یا پرسش درباره‌ی «${topic}» شروع کن و از دانش‌آموزان بخواه ایده‌هایشان را بگویند.`,
    presentation: (topic) =>
      `روش انجام «${topic}» را در چند گام ساده نشان بده و یک نمونه‌ی کوچک بساز.`,
    activity: (topic) =>
      `دانش‌آموزان با مواد در دسترس یک اثر ساده برای «${topic}» بسازند و هر کس کار خود را کوتاه معرفی کند.`,
    closing: (topic) =>
      `چند اثر مربوط به «${topic}» را با احترام نمایش بده و از دانش‌آموزان بخواه یک نکته‌ی زیبا در کار دوستانشان بگویند.`,
    assessment: (topic) =>
      `از هر دانش‌آموز بپرس چه ایده‌ای برای «${topic}» داشت و چرا آن را انتخاب کرد.`,
  },
  health: {
    materials: "فضای باز یا کلاس با جای کافی، توپ یا وسایل ساده‌ی ورزشی",
    suggestions: ["بازی گروهی و همکاری", "تغذیه‌ی سالم", "حرکات کششی و نرمشی", "بهداشت شخصی"],
    objectives: (topic) =>
      [
        `انجام درست فعالیت «${topic}»`,
        `رعایت همکاری و ایمنی در «${topic}»`,
        `بیان یک عادت سالم مرتبط با «${topic}»`,
      ].join("\n"),
    opening: (topic) =>
      `با چند حرکت گرم‌کردنی کوتاه و یک پرسش درباره‌ی «${topic}» شروع کن و قوانین ایمنی را یادآوری کن.`,
    presentation: (topic) =>
      `روش صحیح «${topic}» را نشان بده و دانش‌آموزان حرکت یا رفتار را با هم تکرار کنند.`,
    activity: (topic) =>
      `دانش‌آموزان در گروه‌های کوچک فعالیت «${topic}» را انجام دهند و نوبت‌ها را رعایت کنند.`,
    closing: (topic) =>
      `با چند حرکت آرام‌سازی جمع‌بندی کن و یک نکته‌ی سالم درباره‌ی «${topic}» یادآوری کن.`,
    assessment: (topic) =>
      `از دانش‌آموزان بپرس امروز چه عادت سالمی متناسب با «${topic}» را در خانه انجام می‌دهند.`,
  },
};

export function getSubjectGuide(subjectId: SubjectId): SubjectGuide {
  return GUIDES[subjectId];
}

export function getSubjectTopics(subjectId: SubjectId): readonly string[] {
  return GUIDES[subjectId].suggestions;
}

export function getSubjectName(subjectId: SubjectId): string {
  return SUBJECTS.find((subject) => subject.id === subjectId)?.name ?? subjectId;
}

export interface GenerateLessonPlanInput {
  subjectId: SubjectId;
  topic: string;
  durationMinutes?: number;
  now?: Date;
}

/** ساخت پیش‌نویس طرح‌درس با متن‌های آماده‌ی متناسب با درس و موضوع. */
export function generateLessonPlan(input: GenerateLessonPlanInput): LessonPlan {
  const guide = GUIDES[input.subjectId];
  const topic = input.topic.replace(/\s+/g, " ").trim() || guide.suggestions[0] || "موضوع درس";
  const timestamp = (input.now ?? new Date()).toISOString();
  return {
    id: createId(),
    subjectId: input.subjectId,
    topic,
    durationMinutes: clampDurationMinutes(input.durationMinutes ?? DEFAULT_DURATION_MINUTES),
    objectives: guide.objectives(topic),
    materials: guide.materials,
    opening: guide.opening(topic),
    presentation: guide.presentation(topic),
    activity: guide.activity(topic),
    closing: guide.closing(topic),
    assessment: guide.assessment(topic),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export interface LessonStep {
  id: LessonSegmentId;
  field: LessonSegmentField;
  label: string;
  minutes: number;
  text: string;
}

export function getLessonSteps(plan: LessonPlan): LessonStep[] {
  const minutes = distributeMinutes(plan.durationMinutes);
  return LESSON_SEGMENTS.map((segment) => ({
    id: segment.id,
    field: segment.field,
    label: segment.label,
    minutes: minutes[segment.id],
    text: plan[segment.field],
  }));
}
