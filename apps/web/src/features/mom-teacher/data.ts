import {
  fromJalaliParts,
  JALALI_MONTH_NAMES,
  jalaliMonthLength,
  toJalaliParts,
} from "@tarhino/ui/lib/jalali";
import { toPersianDigits } from "@tarhino/ui/lib/number";

import {
  type AppData,
  type Assessment,
  ATTENDANCE_STATUSES,
  type AttendanceStatus,
  AUTO_WEEKLY_SHIFT_ANCHOR,
  EVALUATION_LEVELS,
  type EvaluationLevel,
  type EvaluationScore,
  isWeeklyShiftMode,
  type JalaliDay,
  type LessonPlan,
  type PlannerTask,
  type Profile,
  type ReportCardEntry,
  type Student,
  type SubjectId,
  SUBJECTS,
  TASK_CATEGORIES,
  type TaskCategory,
  WEEKLY_BELL_COUNT,
  WEEKLY_SHIFT_BELLS,
  WEEKLY_SHIFTS,
  type WeeklyClassItem,
  type WeeklyShift,
  type WeeklyShiftMode,
} from "./types";

const pad2 = (value: number) => String(value).padStart(2, "0");

export function createId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function normalizeName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, 80);
}

/** کلید پایدار روز جلالی؛ تاریخ میلادی نیست. */
export function dayKey(day: JalaliDay): string {
  return `${day.year}-${pad2(day.month)}-${pad2(day.day)}`;
}

export function parseDayKey(key: string): JalaliDay | null {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || year < 1200 || year > 1600) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  if (!Number.isInteger(day) || day < 1 || day > jalaliMonthLength(year, month)) return null;
  return { year, month, day };
}

export function todayJalaliDay(): JalaliDay {
  return toJalaliParts(new Date());
}

/** کلید ماه جلالی به شکل `YYYY-MM`؛ برای کارنامه‌ی ماهانه. */
export function monthKey(day: Pick<JalaliDay, "year" | "month">): string {
  return `${day.year}-${pad2(day.month)}`;
}

export function parseMonthKey(key: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (!Number.isInteger(year) || year < 1200 || year > 1600) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  return { year, month };
}

/** ماه‌های مدرسه‌ی ابتدایی به ترتیب سال تحصیلی: مهر تا اردیبهشت. */
export const SCHOOL_MONTHS = [7, 8, 9, 10, 11, 12, 1, 2] as const;

export interface SchoolMonth {
  year: number;
  month: number;
  key: string;
  label: string;
}

/** ماه‌های سال تحصیلی جاری (مهر تا اردیبهشت) با برچسب نمایشی. */
export function getSchoolMonths(reference: JalaliDay = todayJalaliDay()): SchoolMonth[] {
  const startYear = reference.month >= 7 ? reference.year : reference.year - 1;
  return SCHOOL_MONTHS.map((month) => {
    const year = month >= 7 ? startYear : startYear + 1;
    const name = JALALI_MONTH_NAMES[month - 1] ?? "";
    return {
      year,
      month,
      key: `${year}-${pad2(month)}`,
      label: `${name} ${toPersianDigits(year)}`,
    };
  });
}

export function createEmptyData(): AppData {
  return {
    version: 1,
    profile: { teacherName: "", className: "کلاس سوم", schoolName: "" },
    students: [],
    attendance: {},
    evaluations: {},
    assessments: [],
    reportCards: {},
    tasks: [],
    customHolidays: {},
    weeklyShiftMode: "auto",
    weeklySchedule: [],
    lessonPlans: [],
  };
}

// ── PROFILE ──────────────────────────────────────────────────────────────

export function updateProfile(data: AppData, patch: Partial<Profile>): AppData {
  return {
    ...data,
    profile: {
      teacherName: patch.teacherName ?? data.profile.teacherName,
      className: patch.className ?? data.profile.className,
      schoolName: patch.schoolName ?? data.profile.schoolName,
    },
  };
}

// ── STUDENTS ─────────────────────────────────────────────────────────────

/** ترتیب الفبای فارسی برای مرتب‌سازی نام خانوادگی و نام. */
const PERSIAN_ALPHABET = "ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی";

/** تبدیل حروف عربی و شکل‌های هم‌ارز به حرف فارسی پایه. */
const PERSIAN_LETTER_EQUIVALENTS: Record<string, string> = {
  آ: "ا",
  أ: "ا",
  إ: "ا",
  ٱ: "ا",
  ك: "ک",
  ي: "ی",
  ى: "ی",
  ئ: "ی",
  ة: "ه",
  ؤ: "و",
  ء: "",
  ـ: "",
};

function persianCollationKey(value: string): number[] {
  const normalized = value
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[\s\u200Cـ]/g, "")
    .split("")
    .map((char) => PERSIAN_LETTER_EQUIVALENTS[char] ?? char)
    .join("");
  const fallbackBase = PERSIAN_ALPHABET.length + 1000;
  return Array.from(normalized, (char) => {
    const index = PERSIAN_ALPHABET.indexOf(char);
    return index === -1 ? fallbackBase + char.codePointAt(0)! : index;
  });
}

/** مقایسه‌ی دو رشته بر اساس ترتیب الفبای فارسی (ا، ب، پ، …). */
export function comparePersian(a: string, b: string): number {
  const keyA = persianCollationKey(a);
  const keyB = persianCollationKey(b);
  const length = Math.min(keyA.length, keyB.length);
  for (let index = 0; index < length; index += 1) {
    if (keyA[index] !== keyB[index]) return keyA[index]! - keyB[index]!;
  }
  return keyA.length - keyB.length;
}

export function getStudentFullName(student: Pick<Student, "firstName" | "lastName">): string {
  return `${student.firstName} ${student.lastName}`.trim();
}

/** مرتب‌سازی نمایشی دانش‌آموزان: الفبای نام خانوادگی، سپس نام. */
export function sortStudents(students: readonly Student[]): Student[] {
  return students
    .slice()
    .sort(
      (a, b) =>
        comparePersian(a.lastName, b.lastName) ||
        comparePersian(a.firstName, b.firstName) ||
        a.createdAt.localeCompare(b.createdAt),
    );
}

export function addStudent(data: AppData, firstName: string, lastName: string): AppData {
  const first = normalizeName(firstName);
  const last = normalizeName(lastName);
  if (!first || !last) return data;
  const student: Student = {
    id: createId(),
    firstName: first,
    lastName: last,
    createdAt: new Date().toISOString(),
  };
  return { ...data, students: [...data.students, student] };
}

export function renameStudent(
  data: AppData,
  id: string,
  firstName: string,
  lastName: string,
): AppData {
  const first = normalizeName(firstName);
  const last = normalizeName(lastName);
  if (!first || !last) return data;
  return {
    ...data,
    students: data.students.map((student) =>
      student.id === id ? { ...student, firstName: first, lastName: last } : student,
    ),
  };
}

export function removeStudent(data: AppData, id: string): AppData {
  const attendance: AppData["attendance"] = {};
  for (const [key, record] of Object.entries(data.attendance)) {
    const next = { ...record };
    delete next[id];
    if (Object.keys(next).length > 0) attendance[key] = next;
  }
  const evaluations = { ...data.evaluations };
  delete evaluations[id];
  const reportCards: AppData["reportCards"] = {};
  for (const [month, students] of Object.entries(data.reportCards)) {
    const nextStudents = { ...students };
    delete nextStudents[id];
    if (Object.keys(nextStudents).length > 0) reportCards[month] = nextStudents;
  }
  return {
    ...data,
    students: data.students.filter((student) => student.id !== id),
    attendance,
    evaluations,
    reportCards,
  };
}

// ── ATTENDANCE ───────────────────────────────────────────────────────────

export function setAttendance(
  data: AppData,
  key: string,
  studentId: string,
  status: AttendanceStatus | null,
): AppData {
  const record = { ...(data.attendance[key] ?? {}) };
  if (status === null) {
    delete record[studentId];
  } else {
    record[studentId] = status;
  }
  const attendance = { ...data.attendance };
  if (Object.keys(record).length === 0) {
    delete attendance[key];
  } else {
    attendance[key] = record;
  }
  return { ...data, attendance };
}

export function markAllPresent(data: AppData, key: string): AppData {
  if (data.students.length === 0) return data;
  const record: Record<string, AttendanceStatus> = {};
  for (const student of data.students) {
    record[student.id] = "present";
  }
  return { ...data, attendance: { ...data.attendance, [key]: record } };
}

export interface AttendanceSummary {
  present: number;
  absent: number;
  unmarked: number;
  total: number;
}

export function getAttendanceSummary(data: AppData, key: string): AttendanceSummary {
  const record = data.attendance[key] ?? {};
  const summary: AttendanceSummary = {
    present: 0,
    absent: 0,
    unmarked: 0,
    total: data.students.length,
  };
  for (const student of data.students) {
    const status = record[student.id];
    if (status === "present") summary.present += 1;
    else if (status === "absent") summary.absent += 1;
    else summary.unmarked += 1;
  }
  return summary;
}

export interface AttendanceTotals {
  present: number;
  absent: number;
}

export function getStudentAttendanceTotals(data: AppData, studentId: string): AttendanceTotals {
  const totals: AttendanceTotals = { present: 0, absent: 0 };
  for (const record of Object.values(data.attendance)) {
    const status = record[studentId];
    if (status === "present") totals.present += 1;
    else if (status === "absent") totals.absent += 1;
  }
  return totals;
}

/** حضور و غیاب یک دانش‌آموز در یک ماه جلالی مشخص (`YYYY-MM`). */
export function getStudentMonthAttendance(
  data: AppData,
  studentId: string,
  month: string,
): AttendanceTotals {
  const prefix = `${month}-`;
  const totals: AttendanceTotals = { present: 0, absent: 0 };
  for (const [key, record] of Object.entries(data.attendance)) {
    if (!key.startsWith(prefix)) continue;
    const status = record[studentId];
    if (status === "present") totals.present += 1;
    else if (status === "absent") totals.absent += 1;
  }
  return totals;
}

// ── DESCRIPTIVE EVALUATION ───────────────────────────────────────────────

function sortAssessments(assessments: readonly Assessment[]): Assessment[] {
  return assessments
    .slice()
    .sort(
      (a, b) =>
        a.day.localeCompare(b.day) ||
        a.createdAt.localeCompare(b.createdAt) ||
        a.id.localeCompare(b.id),
    );
}

export interface AssessmentInput {
  subjectId: SubjectId;
  title: string;
  day: string;
}

function isSubjectId(value: unknown): value is SubjectId {
  return SUBJECTS.some((subject) => subject.id === value);
}

export function addAssessment(data: AppData, input: AssessmentInput): AppData {
  const title = normalizeName(input.title).slice(0, 80);
  if (!title || !isSubjectId(input.subjectId) || !parseDayKey(input.day)) return data;
  const now = new Date().toISOString();
  const assessment: Assessment = {
    id: createId(),
    subjectId: input.subjectId,
    title,
    day: input.day,
    createdAt: now,
    updatedAt: now,
  };
  return { ...data, assessments: [...data.assessments, assessment] };
}

export function updateAssessment(
  data: AppData,
  id: string,
  patch: Partial<Pick<AssessmentInput, "title" | "day">>,
): AppData {
  const title = patch.title === undefined ? undefined : normalizeName(patch.title).slice(0, 80);
  const day = patch.day !== undefined && parseDayKey(patch.day) ? patch.day : undefined;
  if (!data.assessments.some((assessment) => assessment.id === id)) return data;
  return {
    ...data,
    assessments: data.assessments.map((assessment) => {
      if (assessment.id !== id) return assessment;
      const nextTitle = title || assessment.title;
      const nextDay = day ?? assessment.day;
      if (nextTitle === assessment.title && nextDay === assessment.day) return assessment;
      return { ...assessment, title: nextTitle, day: nextDay, updatedAt: new Date().toISOString() };
    }),
  };
}

/** حذف یک ارزشیابی کلاسی همراه با نمره‌های ثبت‌شده‌ی همه‌ی دانش‌آموزان. */
export function removeAssessment(data: AppData, id: string): AppData {
  if (!data.assessments.some((assessment) => assessment.id === id)) return data;
  const evaluations: AppData["evaluations"] = {};
  for (const [studentId, scores] of Object.entries(data.evaluations)) {
    const clean = { ...scores };
    delete clean[id];
    if (Object.keys(clean).length > 0) evaluations[studentId] = clean;
  }
  return {
    ...data,
    assessments: data.assessments.filter((assessment) => assessment.id !== id),
    evaluations,
  };
}

/** همه‌ی ارزشیابی‌های کلاس به ترتیب تاریخ و سپس ترتیب درس‌ها. */
export function getAllAssessments(data: AppData): Assessment[] {
  const subjectIndex = new Map(SUBJECTS.map((subject, index) => [subject.id, index]));
  return data.assessments.slice().sort((a, b) => {
    return (
      a.day.localeCompare(b.day) ||
      (subjectIndex.get(a.subjectId) ?? 0) - (subjectIndex.get(b.subjectId) ?? 0) ||
      a.createdAt.localeCompare(b.createdAt) ||
      a.id.localeCompare(b.id)
    );
  });
}

export function getSubjectAssessments(data: AppData, subjectId: string): Assessment[] {
  return sortAssessments(
    data.assessments.filter((assessment) => assessment.subjectId === subjectId),
  );
}

export function getEvaluation(
  data: AppData,
  studentId: string,
  assessmentId: string,
): EvaluationScore | undefined {
  return data.evaluations[studentId]?.[assessmentId];
}

function writeEvaluation(
  data: AppData,
  studentId: string,
  assessmentId: string,
  update: (current: EvaluationScore) => EvaluationScore,
): AppData {
  if (!data.students.some((student) => student.id === studentId)) return data;
  if (!data.assessments.some((assessment) => assessment.id === assessmentId)) return data;
  const studentRecord = { ...(data.evaluations[studentId] ?? {}) };
  const current = studentRecord[assessmentId] ?? { level: null, note: "", updatedAt: "" };
  const next = update(current);
  if (next.level === null && next.note.trim() === "") {
    delete studentRecord[assessmentId];
  } else {
    studentRecord[assessmentId] = {
      ...next,
      note: next.note.trim(),
      updatedAt: new Date().toISOString(),
    };
  }
  const evaluations = { ...data.evaluations };
  if (Object.keys(studentRecord).length === 0) {
    delete evaluations[studentId];
  } else {
    evaluations[studentId] = studentRecord;
  }
  return { ...data, evaluations };
}

export function setEvaluationLevel(
  data: AppData,
  studentId: string,
  assessmentId: string,
  level: EvaluationLevel | null,
): AppData {
  return writeEvaluation(data, studentId, assessmentId, (current) => ({ ...current, level }));
}

export function setEvaluationNote(
  data: AppData,
  studentId: string,
  assessmentId: string,
  note: string,
): AppData {
  return writeEvaluation(data, studentId, assessmentId, (current) => ({
    ...current,
    note: note.slice(0, 400),
  }));
}

/** سطح کلی یک درس: سطح آخرین ارزشیابیِ دارای نمره (به ترتیب تاریخ ارزشیابی). */
export function getSubjectOverallLevel(
  data: AppData,
  studentId: string,
  subjectId: string,
): EvaluationLevel | null {
  let level: EvaluationLevel | null = null;
  for (const assessment of getSubjectAssessments(data, subjectId)) {
    const score = getEvaluation(data, studentId, assessment.id);
    if (score?.level) level = score.level;
  }
  return level;
}

export function getEvaluationProgress(
  data: AppData,
  studentId: string,
): { rated: number; total: number } {
  const rated = SUBJECTS.filter(
    (subject) => getSubjectOverallLevel(data, studentId, subject.id) !== null,
  ).length;
  return { rated, total: SUBJECTS.length };
}

// ── MONTHLY REPORT CARD ──────────────────────────────────────────────────

export function getReportCardEntry(
  data: AppData,
  month: string,
  studentId: string,
  subjectId: string,
): ReportCardEntry | undefined {
  return data.reportCards[month]?.[studentId]?.[subjectId];
}

function writeReportCard(
  data: AppData,
  month: string,
  studentId: string,
  subjectId: string,
  update: (current: ReportCardEntry) => ReportCardEntry,
): AppData {
  if (!parseMonthKey(month)) return data;
  if (!isSubjectId(subjectId)) return data;
  if (!data.students.some((student) => student.id === studentId)) return data;
  const monthRecord = { ...(data.reportCards[month] ?? {}) };
  const studentRecord = { ...(monthRecord[studentId] ?? {}) };
  const current = studentRecord[subjectId] ?? { level: null, note: "", updatedAt: "" };
  const next = update(current);
  if (next.level === null && next.note.trim() === "") {
    delete studentRecord[subjectId];
  } else {
    studentRecord[subjectId] = {
      level: next.level,
      note: next.note.trim(),
      updatedAt: new Date().toISOString(),
    };
  }
  if (Object.keys(studentRecord).length === 0) delete monthRecord[studentId];
  else monthRecord[studentId] = studentRecord;
  const reportCards = { ...data.reportCards };
  if (Object.keys(monthRecord).length === 0) delete reportCards[month];
  else reportCards[month] = monthRecord;
  return { ...data, reportCards };
}

export function setReportCardLevel(
  data: AppData,
  month: string,
  studentId: string,
  subjectId: SubjectId,
  level: EvaluationLevel | null,
): AppData {
  return writeReportCard(data, month, studentId, subjectId, (current) => ({ ...current, level }));
}

export function setReportCardNote(
  data: AppData,
  month: string,
  studentId: string,
  subjectId: SubjectId,
  note: string,
): AppData {
  return writeReportCard(data, month, studentId, subjectId, (current) => ({
    ...current,
    note: note.slice(0, 400),
  }));
}

// ── PLANNER ──────────────────────────────────────────────────────────────

const LEGACY_TASK_CATEGORIES: Record<string, TaskCategory> = {
  class: "school",
  kids: "school",
};

function normalizeTaskCategory(value: unknown): TaskCategory {
  if (TASK_CATEGORIES.some((item) => item.id === value)) return value as TaskCategory;
  if (typeof value === "string" && value in LEGACY_TASK_CATEGORIES) {
    return LEGACY_TASK_CATEGORIES[value] as TaskCategory;
  }
  return "school";
}

export interface AddTaskInput {
  title: string;
  day: string;
  category: TaskCategory;
  time?: string;
}

export function addTask(data: AppData, input: AddTaskInput): AppData {
  const title = input.title.replace(/\s+/g, " ").trim().slice(0, 120);
  if (!title) return data;
  if (!parseDayKey(input.day)) return data;
  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(input.time ?? "") ? (input.time ?? "") : "";
  const task: PlannerTask = {
    id: createId(),
    title,
    day: input.day,
    category: input.category,
    time,
    done: false,
    createdAt: new Date().toISOString(),
  };
  return { ...data, tasks: [...data.tasks, task] };
}

export function toggleTask(data: AppData, id: string): AppData {
  return {
    ...data,
    tasks: data.tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
  };
}

export function removeTask(data: AppData, id: string): AppData {
  return { ...data, tasks: data.tasks.filter((task) => task.id !== id) };
}

export function tasksForDay(data: AppData, key: string): PlannerTask[] {
  return data.tasks
    .filter((task) => task.day === key)
    .slice()
    .sort((a, b) => {
      const timeA = a.time || "99:99";
      const timeB = b.time || "99:99";
      return timeA.localeCompare(timeB) || a.createdAt.localeCompare(b.createdAt);
    });
}

/** همه‌ی کارهای یک روز را به روز دیگری منتقل می‌کند (برای تعطیلی ناگهانی). */
export function moveTasksToDay(data: AppData, fromKey: string, toKey: string): AppData {
  if (fromKey === toKey || !parseDayKey(toKey)) return data;
  let changed = false;
  const tasks = data.tasks.map((task) => {
    if (task.day !== fromKey) return task;
    changed = true;
    return { ...task, day: toKey };
  });
  return changed ? { ...data, tasks } : data;
}

export function markCustomHoliday(data: AppData, key: string, reason: string): AppData {
  if (!parseDayKey(key)) return data;
  const label = reason.replace(/\s+/g, " ").trim().slice(0, 80) || "تعطیلی ناگهانی";
  return { ...data, customHolidays: { ...data.customHolidays, [key]: { reason: label } } };
}

export function unmarkCustomHoliday(data: AppData, key: string): AppData {
  if (!(key in data.customHolidays)) return data;
  const customHolidays = { ...data.customHolidays };
  delete customHolidays[key];
  return { ...data, customHolidays };
}

// ── WEEKLY CLASS SCHEDULE ───────────────────────────────────────────────

export interface SetWeeklyItemInput {
  weekday: number;
  period: number;
  title: string;
}

function isValidWeekday(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 6;
}

function isValidPeriod(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value < WEEKLY_BELL_COUNT;
}

/** شیفتی که برای هفته‌ی شامل این روز به‌صورت خودکار تعیین می‌شود (هفته‌ها یکی‌درمیان). */
export function autoWeeklyShift(day: JalaliDay): WeeklyShift {
  const anchor = fromJalaliParts(AUTO_WEEKLY_SHIFT_ANCHOR).getTime();
  const target = fromJalaliParts(day).getTime();
  const week = Math.floor((target - anchor) / (7 * 24 * 60 * 60 * 1000));
  return ((week % 2) + 2) % 2 === 0 ? "morning" : "afternoon";
}

export function setWeeklyShiftMode(data: AppData, mode: WeeklyShiftMode): AppData {
  if (!isWeeklyShiftMode(mode) || data.weeklyShiftMode === mode) return data;
  return { ...data, weeklyShiftMode: mode };
}

/** شیفت مؤثر برای نمایش ساعت‌ها؛ در حالت خودکار از هفته‌ی روز داده‌شده محاسبه می‌شود. */
export function effectiveWeeklyShift(
  data: AppData,
  day: JalaliDay = todayJalaliDay(),
): WeeklyShift {
  return data.weeklyShiftMode === "auto" ? autoWeeklyShift(day) : data.weeklyShiftMode;
}

/** ثبت یا جایگزینی درس در یک زنگ مشخص از یک روز هفته. */
export function setWeeklyItem(data: AppData, input: SetWeeklyItemInput): AppData {
  const title = normalizeName(input.title).slice(0, 80);
  if (!title || !isValidWeekday(input.weekday) || !isValidPeriod(input.period)) return data;
  const existing = data.weeklySchedule.find(
    (item) => item.weekday === input.weekday && item.period === input.period,
  );
  const item: WeeklyClassItem = {
    id: existing?.id ?? createId(),
    weekday: input.weekday,
    period: input.period,
    title,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
  const rest = data.weeklySchedule.filter(
    (entry) => !(entry.weekday === input.weekday && entry.period === input.period),
  );
  return { ...data, weeklySchedule: [...rest, item] };
}

export function removeWeeklyItem(data: AppData, id: string): AppData {
  if (!data.weeklySchedule.some((item) => item.id === id)) return data;
  return { ...data, weeklySchedule: data.weeklySchedule.filter((item) => item.id !== id) };
}

export function weeklyItemAt(
  data: AppData,
  weekday: number,
  period: number,
): WeeklyClassItem | undefined {
  return data.weeklySchedule.find((item) => item.weekday === weekday && item.period === period);
}

export function weeklyItemsForDay(data: AppData, weekday: number): WeeklyClassItem[] {
  return data.weeklySchedule
    .filter((item) => item.weekday === weekday)
    .slice()
    .sort((a, b) => a.period - b.period || a.createdAt.localeCompare(b.createdAt));
}

// ── LESSON PLANS ─────────────────────────────────────────────────────────

export function saveLessonPlan(data: AppData, plan: LessonPlan): AppData {
  const exists = data.lessonPlans.some((item) => item.id === plan.id);
  const saved: LessonPlan = { ...plan, updatedAt: new Date().toISOString() };
  return {
    ...data,
    lessonPlans: exists
      ? data.lessonPlans.map((item) => (item.id === plan.id ? saved : item))
      : [saved, ...data.lessonPlans],
  };
}

export function removeLessonPlan(data: AppData, id: string): AppData {
  return { ...data, lessonPlans: data.lessonPlans.filter((plan) => plan.id !== id) };
}

// ── PERSISTENCE SAFETY ───────────────────────────────────────────────────

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asId(value: unknown): string {
  return typeof value === "string" && value.trim() ? value.trim() : createId();
}

/** تبدیل ساعت قدیمیِ زنگ (بدون شماره‌ی زنگ) به نزدیک‌ترین زنگ شیفت‌های ثابت. */
function legacyWeeklyPeriod(time: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  let bestPeriod: number | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const shift of WEEKLY_SHIFTS) {
    const bells = WEEKLY_SHIFT_BELLS[shift.id];
    for (let period = 0; period < bells.length; period += 1) {
      const start = bells[period]!.start;
      const startMinutes = Number(start.slice(0, 2)) * 60 + Number(start.slice(3, 5));
      const distance = Math.abs(minutes - startMinutes);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestPeriod = period;
      }
    }
  }
  return bestPeriod;
}

function dayKeyFromTimestamp(value: string): string {
  const date = new Date(value);
  return dayKey(toJalaliParts(Number.isNaN(date.getTime()) ? new Date() : date));
}

/** داده‌های ذخیره‌شده یا فایل پشتیبان را به شکل معتبر و امن برمی‌گرداند. */
export function sanitizeAppData(value: unknown): AppData {
  const empty = createEmptyData();
  if (!isRecord(value)) return empty;

  const rawProfile = isRecord(value.profile) ? value.profile : {};
  const profile: Profile = {
    teacherName: asString(rawProfile.teacherName),
    className: asString(rawProfile.className, empty.profile.className) || empty.profile.className,
    schoolName: asString(rawProfile.schoolName),
  };

  const students: Student[] = [];
  if (Array.isArray(value.students)) {
    for (const entry of value.students) {
      if (!isRecord(entry)) continue;
      const hasSplitName = "firstName" in entry || "lastName" in entry;
      let firstName = normalizeName(asString(entry.firstName));
      let lastName = normalizeName(asString(entry.lastName));
      if (!hasSplitName) {
        // رکوردهای قدیمی یک «نام کامل» ذخیره می‌کردند؛ آخرین بخش نام خانوادگی است.
        const legacyName = normalizeName(asString(entry.name));
        const parts = legacyName.split(" ");
        lastName = parts.length > 1 ? (parts.pop() ?? "") : "";
        firstName = parts.join(" ");
      }
      if (!firstName) continue;
      students.push({
        id: asId(entry.id),
        firstName,
        lastName,
        createdAt: asString(entry.createdAt, new Date().toISOString()),
      });
    }
  }

  const attendance: AppData["attendance"] = {};
  if (isRecord(value.attendance)) {
    for (const [key, record] of Object.entries(value.attendance)) {
      if (!parseDayKey(key) || !isRecord(record)) continue;
      const clean: Record<string, AttendanceStatus> = {};
      for (const [studentId, status] of Object.entries(record)) {
        if (ATTENDANCE_STATUSES.some((item) => item.id === status)) {
          clean[studentId] = status as AttendanceStatus;
        }
      }
      if (Object.keys(clean).length > 0) attendance[key] = clean;
    }
  }

  const assessments: Assessment[] = [];
  const assessmentsById = new Map<string, Assessment>();
  const evaluations: AppData["evaluations"] = {};

  function writeScore(studentId: string, assessmentId: string, record: unknown) {
    if (!isRecord(record)) return;
    const level = EVALUATION_LEVELS.some((item) => item.id === record.level)
      ? (record.level as EvaluationLevel)
      : null;
    const note = asString(record.note);
    if (level === null && note.trim() === "") return;
    const scores = { ...(evaluations[studentId] ?? {}) };
    scores[assessmentId] = {
      level,
      note,
      updatedAt: asString(record.updatedAt, new Date().toISOString()),
    };
    evaluations[studentId] = scores;
  }

  if (Array.isArray(value.assessments)) {
    for (const entry of value.assessments) {
      if (!isRecord(entry) || !isSubjectId(entry.subjectId)) continue;
      const title = normalizeName(asString(entry.title)).slice(0, 80);
      const day = asString(entry.day);
      if (!title || !parseDayKey(day)) continue;
      const id = asId(entry.id);
      if (assessmentsById.has(id)) continue;
      const assessment: Assessment = {
        id,
        subjectId: entry.subjectId,
        title,
        day,
        createdAt: asString(entry.createdAt, new Date().toISOString()),
        updatedAt: asString(entry.updatedAt, new Date().toISOString()),
      };
      assessments.push(assessment);
      assessmentsById.set(id, assessment);
    }
    if (isRecord(value.evaluations)) {
      for (const [studentId, scores] of Object.entries(value.evaluations)) {
        if (!isRecord(scores)) continue;
        for (const [assessmentId, record] of Object.entries(scores)) {
          if (!assessmentsById.has(assessmentId)) continue;
          writeScore(studentId, assessmentId, record);
        }
      }
    }
  } else if (isRecord(value.evaluations)) {
    // نسخه‌های قبلی نمره را داخل هر دانش‌آموز نگه می‌داشتند؛ آن‌ها را به ارزشیابی‌های کلاسی تبدیل می‌کنیم.
    const legacyIds = new Map<string, string>();
    const ensureAssessment = (subjectId: SubjectId, title: string, day: string): string => {
      const key = `${subjectId}|${title}|${day}`;
      const existing = legacyIds.get(key);
      if (existing) return existing;
      const now = new Date().toISOString();
      const assessment: Assessment = {
        id: createId(),
        subjectId,
        title,
        day,
        createdAt: now,
        updatedAt: now,
      };
      assessments.push(assessment);
      assessmentsById.set(assessment.id, assessment);
      legacyIds.set(key, assessment.id);
      return assessment.id;
    };

    for (const [studentId, subjects] of Object.entries(value.evaluations)) {
      if (!isRecord(subjects)) continue;
      for (const [subjectId, stored] of Object.entries(subjects)) {
        if (!isSubjectId(subjectId)) continue;
        const single = isRecord(stored);
        const candidates: unknown[] = Array.isArray(stored) ? stored : single ? [stored] : [];
        for (const record of candidates) {
          if (!isRecord(record)) continue;
          const title = normalizeName(asString(record.title)) || (single ? "ارزشیابی" : "");
          if (!title) continue;
          const storedDay = asString(record.day);
          const updatedAt = asString(record.updatedAt);
          const day = parseDayKey(storedDay)
            ? storedDay
            : single
              ? dayKeyFromTimestamp(updatedAt)
              : "";
          if (!day) continue;
          const assessmentId = ensureAssessment(subjectId, title.slice(0, 80), day);
          writeScore(studentId, assessmentId, record);
        }
      }
    }
  }

  const reportCards: AppData["reportCards"] = {};
  if (isRecord(value.reportCards)) {
    for (const [month, students] of Object.entries(value.reportCards)) {
      if (!parseMonthKey(month) || !isRecord(students)) continue;
      const cleanStudents: Record<string, Record<string, ReportCardEntry>> = {};
      for (const [studentId, subjects] of Object.entries(students)) {
        if (!isRecord(subjects)) continue;
        const cleanSubjects: Record<string, ReportCardEntry> = {};
        for (const [subjectId, record] of Object.entries(subjects)) {
          if (!isSubjectId(subjectId) || !isRecord(record)) continue;
          const level = EVALUATION_LEVELS.some((item) => item.id === record.level)
            ? (record.level as EvaluationLevel)
            : null;
          const note = asString(record.note).slice(0, 400);
          if (level === null && note.trim() === "") continue;
          cleanSubjects[subjectId] = {
            level,
            note,
            updatedAt: asString(record.updatedAt, new Date().toISOString()),
          };
        }
        if (Object.keys(cleanSubjects).length > 0) cleanStudents[studentId] = cleanSubjects;
      }
      if (Object.keys(cleanStudents).length > 0) reportCards[month] = cleanStudents;
    }
  }

  const tasks: PlannerTask[] = [];
  if (Array.isArray(value.tasks)) {
    for (const entry of value.tasks) {
      if (!isRecord(entry)) continue;
      const title = asString(entry.title).trim();
      const day = asString(entry.day);
      if (!title || !parseDayKey(day)) continue;
      const category = normalizeTaskCategory(entry.category);
      const time = asString(entry.time);
      tasks.push({
        id: asId(entry.id),
        title,
        day,
        category,
        time: /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : "",
        done: entry.done === true,
        createdAt: asString(entry.createdAt, new Date().toISOString()),
      });
    }
  }

  const customHolidays: AppData["customHolidays"] = {};
  if (isRecord(value.customHolidays)) {
    for (const [key, entry] of Object.entries(value.customHolidays)) {
      if (!parseDayKey(key)) continue;
      const reason = isRecord(entry) ? asString(entry.reason) : asString(entry);
      customHolidays[key] = { reason: reason.trim() || "تعطیلی ناگهانی" };
    }
  }

  const weeklyShiftMode: WeeklyShiftMode = isWeeklyShiftMode(value.weeklyShiftMode)
    ? value.weeklyShiftMode
    : empty.weeklyShiftMode;
  const weeklySchedule: WeeklyClassItem[] = [];
  const filledSlots = new Set<string>();
  if (Array.isArray(value.weeklySchedule)) {
    for (const entry of value.weeklySchedule) {
      if (!isRecord(entry)) continue;
      const title = normalizeName(asString(entry.title)).slice(0, 80);
      const weekday = Number(entry.weekday);
      if (!title || !isValidWeekday(weekday)) continue;
      const rawPeriod = Number(entry.period);
      const period = isValidPeriod(rawPeriod)
        ? rawPeriod
        : legacyWeeklyPeriod(asString(entry.time));
      if (period === null) continue;
      const slot = `${weekday}:${period}`;
      if (filledSlots.has(slot)) continue;
      filledSlots.add(slot);
      weeklySchedule.push({
        id: asId(entry.id),
        weekday,
        period,
        title,
        createdAt: asString(entry.createdAt, new Date().toISOString()),
      });
    }
  }

  const lessonPlans: LessonPlan[] = [];
  if (Array.isArray(value.lessonPlans)) {
    for (const entry of value.lessonPlans) {
      if (!isRecord(entry) || !isSubjectId(entry.subjectId)) continue;
      const topic = asString(entry.topic).trim();
      if (!topic) continue;
      const duration = Number(entry.durationMinutes);
      lessonPlans.push({
        id: asId(entry.id),
        subjectId: entry.subjectId,
        topic,
        durationMinutes:
          Number.isFinite(duration) && duration >= 5 && duration <= 120 ? Math.round(duration) : 15,
        objectives: asString(entry.objectives),
        materials: asString(entry.materials),
        opening: asString(entry.opening),
        presentation: asString(entry.presentation),
        activity: asString(entry.activity),
        closing: asString(entry.closing),
        assessment: asString(entry.assessment),
        createdAt: asString(entry.createdAt, new Date().toISOString()),
        updatedAt: asString(entry.updatedAt, new Date().toISOString()),
      });
    }
  }

  return {
    version: 1,
    profile,
    students,
    attendance,
    evaluations,
    assessments,
    reportCards,
    tasks,
    customHolidays,
    weeklyShiftMode,
    weeklySchedule,
    lessonPlans,
  };
}
