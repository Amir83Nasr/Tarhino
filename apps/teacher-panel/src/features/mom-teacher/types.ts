import type { JalaliParts } from "@tarhino/ui/lib/jalali";

export type JalaliDay = JalaliParts;

export type SubjectId =
  "farsi" | "math" | "science" | "social" | "hediye" | "quran" | "art" | "health";

export interface Subject {
  id: SubjectId;
  name: string;
}

/** دروس پایهٔ سوم ابتدایی برای کارنامهٔ توصیفی. */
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

/** سطوح ارزشیابی توصیفی پایهٔ سوم. */
export const EVALUATION_LEVELS: readonly EvaluationLevelInfo[] = [
  { id: "very-good", label: "خیلی خوب" },
  { id: "good", label: "خوب" },
  { id: "acceptable", label: "قابل قبول" },
  { id: "needs-more-effort", label: "نیاز به تلاش بیشتر" },
];

export function isEvaluationLevel(value: unknown): value is EvaluationLevel {
  return EVALUATION_LEVELS.some((level) => level.id === value);
}

export type AttendanceStatus = "present" | "absent" | "late";

export interface AttendanceStatusInfo {
  id: AttendanceStatus;
  label: string;
}

export const ATTENDANCE_STATUSES: readonly AttendanceStatusInfo[] = [
  { id: "present", label: "حاضر" },
  { id: "absent", label: "غایب" },
  { id: "late", label: "دیر" },
];

export function isAttendanceStatus(value: unknown): value is AttendanceStatus {
  return ATTENDANCE_STATUSES.some((status) => status.id === value);
}

export type TaskCategory = "class" | "home" | "kids";

export interface TaskCategoryInfo {
  id: TaskCategory;
  label: string;
}

/** لایه‌های برنامهٔ «مامان‌معلم». */
export const TASK_CATEGORIES: readonly TaskCategoryInfo[] = [
  { id: "class", label: "درس و کلاس" },
  { id: "home", label: "خانه و بچه‌ها" },
  { id: "kids", label: "کلاس‌های فوق‌برنامه" },
];

export function isTaskCategory(value: unknown): value is TaskCategory {
  return TASK_CATEGORIES.some((category) => category.id === value);
}

export interface Student {
  id: string;
  name: string;
  createdAt: string;
}

export interface EvaluationRecord {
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
  /** کلید روز جلالی ← شناسهٔ دانش‌آموز ← وضعیت حضور. */
  attendance: Record<string, Record<string, AttendanceStatus>>;
  /** شناسهٔ دانش‌آموز ← شناسهٔ درس ← ارزشیابی توصیفی. */
  evaluations: Record<string, Record<string, EvaluationRecord>>;
  tasks: PlannerTask[];
  /** کلید روز جلالی ← تعطیلی ناگهانی ثبت‌شده توسط معلم. */
  customHolidays: Record<string, CustomHoliday>;
  lessonPlans: LessonPlan[];
}
