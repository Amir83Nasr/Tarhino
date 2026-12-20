import type { JalaliParts } from "@tarhino/ui/lib/jalali";

export type JalaliDay = JalaliParts;

export type SubjectId =
  "farsi" | "math" | "science" | "social" | "hediye" | "quran" | "art" | "health";

export interface Subject {
  id: SubjectId;
  name: string;
}

/** دروس پایه‌ی سوم ابتدایی برای کارنامه‌ی توصیفی. */
export const SUBJECTS: readonly Subject[] = [
  { id: "farsi", name: "فارسی" },
  { id: "math", name: "ریاضی" },
  { id: "science", name: "علوم تجربی" },
  { id: "social", name: "مطالعات اجتماعی" },
  { id: "hediye", name: "هدیه‌های آسمان" },
  { id: "quran", name: "قرآن" },
  { id: "art", name: "هنر" },
  { id: "health", name: "سلامت و تربیت بدنی" },
];

export function getSubject(id: string): Subject | undefined {
  return SUBJECTS.find((subject) => subject.id === id);
}

export type EvaluationLevel = "very-good" | "good" | "acceptable" | "needs-more-effort";

export interface EvaluationLevelInfo {
  id: EvaluationLevel;
  label: string;
}

/** سطوح ارزشیابی توصیفی پایه‌ی سوم. */
export const EVALUATION_LEVELS: readonly EvaluationLevelInfo[] = [
  { id: "very-good", label: "خیلی خوب" },
  { id: "good", label: "خوب" },
  { id: "acceptable", label: "قابل قبول" },
  { id: "needs-more-effort", label: "نیاز به تلاش بیشتر" },
];

export function isEvaluationLevel(value: unknown): value is EvaluationLevel {
  return EVALUATION_LEVELS.some((level) => level.id === value);
}

export type AttendanceStatus = "present" | "absent";

export interface AttendanceStatusInfo {
  id: AttendanceStatus;
  label: string;
}

export const ATTENDANCE_STATUSES: readonly AttendanceStatusInfo[] = [
  { id: "present", label: "حاضر" },
  { id: "absent", label: "غایب" },
];

export function isAttendanceStatus(value: unknown): value is AttendanceStatus {
  return ATTENDANCE_STATUSES.some((status) => status.id === value);
}

export type TaskCategory = "school" | "hosseiniyeh" | "home";

export interface TaskCategoryInfo {
  id: TaskCategory;
  label: string;
}

/** لایه‌های برنامه‌ریز معلم. */
export const TASK_CATEGORIES: readonly TaskCategoryInfo[] = [
  { id: "school", label: "مدرسه" },
  { id: "hosseiniyeh", label: "حسینیه" },
  { id: "home", label: "خانه" },
];

export function isTaskCategory(value: unknown): value is TaskCategory {
  return TASK_CATEGORIES.some((category) => category.id === value);
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

/** تعریف یک ارزشیابی کلاسی (مثل «آزمون میان‌ترم») برای یک درس؛ برای همه‌ی دانش‌آموزان مشترک است. */
export interface Assessment {
  id: string;
  subjectId: SubjectId;
  /** عنوان ارزشیابی، مثل «آزمون اول» یا «پرسش کلاسی». */
  title: string;
  /** کلید روز جلالی برگزاری ارزشیابی. */
  day: string;
  createdAt: string;
  updatedAt: string;
}

/** نمره و توضیح یک دانش‌آموز برای یک ارزشیابی مشخص. */
export interface EvaluationScore {
  level: EvaluationLevel | null;
  note: string;
  updatedAt: string;
}

/** نمره و توضیح ماهانه‌ی یک دانش‌آموز برای یک درس در کارنامه. */
export interface ReportCardEntry {
  level: EvaluationLevel | null;
  note: string;
  updatedAt: string;
}

export interface PlannerTask {
  id: string;
  title: string;
  /** کلید روز جلالی به شکل `YYYY-MM-DD` (میلادی نیست). */
  day: string;
  category: TaskCategory;
  /** ساعت اختیاری به شکل `HH:MM`. */
  time: string;
  done: boolean;
  createdAt: string;
}

export interface CustomHoliday {
  reason: string;
}

export type WeeklyShift = "morning" | "afternoon";

/** حالت شیفت: خودکار (جابجایی هفتگی) یا انتخاب دستی یکی از شیفت‌ها. */
export type WeeklyShiftMode = "auto" | WeeklyShift;

export interface WeeklyShiftInfo {
  id: WeeklyShift;
  label: string;
}

/** شیفت‌های مدرسه؛ ساعت زنگ‌ها برای هر شیفت ثابت است. */
export const WEEKLY_SHIFTS: readonly WeeklyShiftInfo[] = [
  { id: "morning", label: "شیفت صبح" },
  { id: "afternoon", label: "شیفت عصر" },
];

export interface WeeklyShiftModeInfo {
  id: WeeklyShiftMode;
  label: string;
}

export const WEEKLY_SHIFT_MODES: readonly WeeklyShiftModeInfo[] = [
  { id: "auto", label: "خودکار" },
  ...WEEKLY_SHIFTS,
];

export function isWeeklyShift(value: unknown): value is WeeklyShift {
  return WEEKLY_SHIFTS.some((shift) => shift.id === value);
}

export function isWeeklyShiftMode(value: unknown): value is WeeklyShiftMode {
  return value === "auto" || isWeeklyShift(value);
}

/**
 * شنبه‌ی هفته‌ای که با شیفت صبح شروع می‌شود؛ هفته‌های بعدی یکی‌درمیان عصر و صبح‌اند.
 * هفته‌ی جاری (۲۸ آذر ۱۴۰۵) شیفت صبح است.
 */
export const AUTO_WEEKLY_SHIFT_ANCHOR: JalaliDay = { year: 1405, month: 9, day: 28 };

export interface WeeklyBell {
  /** ساعت شروع زنگ به شکل `HH:MM`. */
  start: string;
  /** ساعت پایان زنگ به شکل `HH:MM`. */
  end: string;
}

/** ساعت ثابت زنگ‌های هر شیفت؛ ترتیب آرایه = شماره‌ی زنگ (۰ تا ۴). */
export const WEEKLY_SHIFT_BELLS: Record<WeeklyShift, readonly WeeklyBell[]> = {
  morning: [
    { start: "08:00", end: "08:45" },
    { start: "09:00", end: "09:45" },
    { start: "10:00", end: "10:45" },
    { start: "11:00", end: "11:45" },
    { start: "12:00", end: "12:20" },
  ],
  afternoon: [
    { start: "13:00", end: "13:45" },
    { start: "14:00", end: "14:45" },
    { start: "15:00", end: "15:45" },
    { start: "16:00", end: "16:45" },
    { start: "17:00", end: "17:20" },
  ],
};

export const WEEKLY_BELL_LABELS = [
  "زنگ اول",
  "زنگ دوم",
  "زنگ سوم",
  "زنگ چهارم",
  "زنگ پنجم",
] as const;

/** تعداد زنگ‌های هر روز مدرسه. */
export const WEEKLY_BELL_COUNT = WEEKLY_BELL_LABELS.length;

/** یک زنگ از برنامه‌ی هفتگی کلاس؛ شنبه = ۰ … جمعه = ۶ و period = شماره‌ی زنگ (۰ تا ۴). */
export interface WeeklyClassItem {
  id: string;
  weekday: number;
  period: number;
  title: string;
  createdAt: string;
}

export interface Profile {
  teacherName: string;
  className: string;
  schoolName: string;
}

export interface LessonPlan {
  id: string;
  subjectId: SubjectId;
  topic: string;
  durationMinutes: number;
  objectives: string;
  materials: string;
  opening: string;
  presentation: string;
  activity: string;
  closing: string;
  assessment: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppData {
  version: 1;
  profile: Profile;
  students: Student[];
  /** کلید روز جلالی ← شناسه‌ی دانش‌آموز ← وضعیت حضور. */
  attendance: Record<string, Record<string, AttendanceStatus>>;
  /** شناسه‌ی دانش‌آموز ← شناسه‌ی ارزشیابی ← نمره‌ی توصیفی. */
  evaluations: Record<string, Record<string, EvaluationScore>>;
  /** ارزشیابی‌های مشترک کلاس در همه‌ی دروس. */
  assessments: Assessment[];
  /** کلید ماه جلالی `YYYY-MM` ← شناسه‌ی دانش‌آموز ← شناسه‌ی درس ← نمره و توضیح کارنامه. */
  reportCards: Record<string, Record<string, Record<string, ReportCardEntry>>>;
  tasks: PlannerTask[];
  /** کلید روز جلالی ← تعطیلی ناگهانی ثبت‌شده توسط معلم. */
  customHolidays: Record<string, CustomHoliday>;
  /** حالت شیفت مدرسه؛ خودکار بین هفته‌ها جابجا می‌شود و دستی ثابت می‌ماند. */
  weeklyShiftMode: WeeklyShiftMode;
  /** برنامه‌ی هفتگی کلاس (زنگ‌های هر روز). */
  weeklySchedule: WeeklyClassItem[];
  lessonPlans: LessonPlan[];
}
