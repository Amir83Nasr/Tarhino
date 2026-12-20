import { describe, expect, it } from "bun:test";

import {
  addAssessment,
  addStudent,
  addTask,
  autoWeeklyShift,
  comparePersian,
  createEmptyData,
  createId,
  dayKey,
  effectiveWeeklyShift,
  getAttendanceSummary,
  getEvaluation,
  getEvaluationProgress,
  getReportCardEntry,
  getStudentAttendanceTotals,
  getStudentFullName,
  getStudentMonthAttendance,
  getSubjectAssessments,
  getSubjectOverallLevel,
  markAllPresent,
  markCustomHoliday,
  monthKey,
  moveTasksToDay,
  parseDayKey,
  removeAssessment,
  removeLessonPlan,
  removeStudent,
  removeTask,
  removeWeeklyItem,
  renameStudent,
  sanitizeAppData,
  saveLessonPlan,
  setAttendance,
  setEvaluationLevel,
  setEvaluationNote,
  setReportCardLevel,
  setReportCardNote,
  setWeeklyItem,
  setWeeklyShiftMode,
  sortStudents,
  tasksForDay,
  toggleTask,
  unmarkCustomHoliday,
  updateAssessment,
  weeklyItemsForDay,
} from "./data";
import type { LessonPlan } from "./types";

function withStudent(
  firstName = "سارا",
  lastName = "محمدی",
): {
  data: ReturnType<typeof createEmptyData>;
  id: string;
} {
  const data = addStudent(createEmptyData(), firstName, lastName);
  const student = data.students[0];
  if (!student) throw new Error("student was not added");
  return { data, id: student.id };
}

function makeLessonPlan(overrides: Partial<LessonPlan> = {}): LessonPlan {
  const now = new Date("2026-12-18T08:00:00.000Z").toISOString();
  return {
    id: "plan-1",
    subjectId: "math",
    topic: "کسرها",
    durationMinutes: 15,
    objectives: "هدف اول",
    materials: "کتاب",
    opening: "شروع",
    presentation: "ارائه",
    activity: "فعالیت",
    closing: "جمع‌بندی",
    assessment: "ارزشیابی",
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe("day keys", () => {
  it("builds and parses valid Jalali day keys", () => {
    expect(dayKey({ year: 1405, month: 9, day: 27 })).toBe("1405-09-27");
    expect(parseDayKey("1405-09-27")).toEqual({ year: 1405, month: 9, day: 27 });
    expect(parseDayKey("1405-12-30")).toBeNull();
    expect(parseDayKey("not-a-day")).toBeNull();
    expect(parseDayKey("1405-13-01")).toBeNull();
  });
});

describe("students", () => {
  it("stores, renames, and removes students with their records", () => {
    const { data, id } = withStudent("  سارا  ", "  محمدی ");
    expect(data.students[0]).toMatchObject({ firstName: "سارا", lastName: "محمدی" });
    expect(getStudentFullName(data.students[0]!)).toBe("سارا محمدی");

    const renamed = renameStudent(data, id, "سارا", "رضایی");
    expect(renamed.students[0]).toMatchObject({ firstName: "سارا", lastName: "رضایی" });
    expect(addStudent(data, "   ", "رضایی").students).toHaveLength(1);
    expect(addStudent(data, "سارا", "   ").students).toHaveLength(1);
    expect(renameStudent(data, id, "", "رضایی")).toBe(data);

    const assessed = addAssessment(setAttendance(data, "1405-09-27", id, "present"), {
      subjectId: "math",
      title: "آزمون",
      day: "1405-09-27",
    });
    const withRecords = setEvaluationLevel(assessed, id, assessed.assessments[0]!.id, "good");
    const removed = removeStudent(withRecords, id);
    expect(removed.students).toHaveLength(0);
    expect(removed.attendance).toEqual({});
    expect(removed.evaluations).toEqual({});
  });

  it("sorts by last name Persian alphabet, then by first name", () => {
    let data = createEmptyData();
    for (const [firstName, lastName] of [
      ["شهریار", "فدایی"],
      ["رضا", "احمدی"],
      ["عباس", "بوعذار"],
      ["علی", "احمدی"],
      ["پوریا", "جعفری"],
      ["امیر", "احمدی"],
    ] as const) {
      data = addStudent(data, firstName, lastName);
    }

    expect(sortStudents(data.students).map(getStudentFullName)).toEqual([
      "امیر احمدی",
      "رضا احمدی",
      "علی احمدی",
      "عباس بوعذار",
      "پوریا جعفری",
      "شهریار فدایی",
    ]);
    expect(comparePersian("آرش", "ارش")).toBe(0);
    expect(comparePersian("كريمی", "کریمی")).toBe(0);
    expect(comparePersian("پوریا", "جعفری")).toBeLessThan(0);
  });
});

describe("attendance", () => {
  it("tracks statuses, summaries, and totals", () => {
    const { data, id } = withStudent();
    const second = addStudent(data, "علی", "کریمی");
    const otherId = second.students[1]?.id;
    if (!otherId) throw new Error("second student missing");

    let next = setAttendance(second, "1405-09-27", id, "absent");
    next = setAttendance(next, "1405-09-27", otherId, "present");
    expect(getAttendanceSummary(next, "1405-09-27")).toEqual({
      present: 1,
      absent: 1,
      unmarked: 0,
      total: 2,
    });

    next = setAttendance(next, "1405-09-27", id, null);
    expect(getAttendanceSummary(next, "1405-09-27").unmarked).toBe(1);

    next = markAllPresent(next, "1405-09-27");
    expect(getAttendanceSummary(next, "1405-09-27")).toEqual({
      present: 2,
      absent: 0,
      unmarked: 0,
      total: 2,
    });
    expect(getStudentAttendanceTotals(next, id)).toEqual({ present: 1, absent: 0 });
    expect(getStudentAttendanceTotals(next, otherId)).toEqual({ present: 1, absent: 0 });
  });
});

describe("descriptive evaluation", () => {
  it("defines class-wide assessments and stores per-student scores", () => {
    let data = addStudent(createEmptyData(), "سارا", "محمدی");
    data = addStudent(data, "علی", "رضایی");
    const [saraId, aliId] = data.students.map((student) => student.id);
    if (!saraId || !aliId) throw new Error("students missing");

    let next = addAssessment(data, { subjectId: "math", title: "  میان‌ترم  ", day: "1405-09-27" });
    const assessmentId = next.assessments[0]?.id;
    if (!assessmentId) throw new Error("assessment missing");
    expect(next.assessments[0]).toMatchObject({
      subjectId: "math",
      title: "میان‌ترم",
      day: "1405-09-27",
    });
    // ارزشیابی کلاسی برای همه‌ی دانش‌آموزان هست ولی تا ثبت نمره خالی است.
    expect(getSubjectAssessments(next, "math")).toHaveLength(1);
    expect(getEvaluation(next, saraId, assessmentId)).toBeUndefined();
    expect(getEvaluation(next, aliId, assessmentId)).toBeUndefined();

    next = setEvaluationLevel(next, saraId, assessmentId, "good");
    next = setEvaluationNote(next, saraId, assessmentId, "  خوب  ");
    expect(getEvaluation(next, saraId, assessmentId)).toMatchObject({
      level: "good",
      note: "خوب",
    });
    expect(getEvaluation(next, aliId, assessmentId)).toBeUndefined();
    expect(getEvaluationProgress(next, saraId)).toEqual({ rated: 1, total: 8 });

    next = addAssessment(next, { subjectId: "math", title: "پایان‌ترم", day: "1405-10-10" });
    const secondId = next.assessments[1]?.id;
    if (!secondId) throw new Error("second assessment missing");
    next = setEvaluationLevel(next, saraId, secondId, "very-good");
    expect(getSubjectOverallLevel(next, saraId, "math")).toBe("very-good");

    next = updateAssessment(next, assessmentId, { title: "میان‌ترم ریاضی", day: "bad" });
    expect(getSubjectAssessments(next, "math")[0]).toMatchObject({
      title: "میان‌ترم ریاضی",
      day: "1405-09-27",
    });

    next = removeAssessment(next, secondId);
    expect(getSubjectAssessments(next, "math")).toHaveLength(1);
    expect(next.evaluations[saraId]?.[secondId]).toBeUndefined();
    expect(getSubjectOverallLevel(next, saraId, "math")).toBe("good");

    next = setEvaluationLevel(next, saraId, assessmentId, null);
    next = setEvaluationNote(next, saraId, assessmentId, "");
    expect(getEvaluation(next, saraId, assessmentId)).toBeUndefined();
    expect(getEvaluationProgress(next, saraId)).toEqual({ rated: 0, total: 8 });
  });

  it("rejects invalid assessment input and ignores unknown references", () => {
    const { data, id } = withStudent();
    expect(addAssessment(data, { subjectId: "math", title: "  ", day: "1405-09-27" })).toBe(data);
    expect(addAssessment(data, { subjectId: "math", title: "x", day: "bad" })).toBe(data);
    expect(
      addAssessment(data, {
        subjectId: "bogus" as never,
        title: "x",
        day: "1405-09-27",
      }),
    ).toBe(data);
    expect(removeAssessment(data, "missing")).toBe(data);
    expect(updateAssessment(data, "missing", { title: "x" })).toBe(data);
    expect(setEvaluationLevel(data, id, "missing", "good")).toBe(data);
  });
});

describe("monthly report card and attendance", () => {
  it("stores separate monthly scores and notes per student and subject", () => {
    let data = addStudent(createEmptyData(), "سارا", "محمدی");
    const studentId = data.students[0]!.id;
    const mehr = "1405-07";
    const azar = "1405-09";

    data = setReportCardLevel(data, mehr, studentId, "math", "good");
    data = setReportCardNote(data, mehr, studentId, "math", "  پیشرفت خوب  ");
    data = setReportCardLevel(data, azar, studentId, "math", "very-good");

    expect(getReportCardEntry(data, mehr, studentId, "math")).toMatchObject({
      level: "good",
      note: "پیشرفت خوب",
    });
    expect(getReportCardEntry(data, azar, studentId, "math")).toMatchObject({
      level: "very-good",
      note: "",
    });
    expect(getReportCardEntry(data, azar, studentId, "farsi")).toBeUndefined();

    data = setReportCardLevel(data, azar, studentId, "math", null);
    expect(getReportCardEntry(data, azar, studentId, "math")).toBeUndefined();
    expect(data.reportCards[azar]).toBeUndefined();

    expect(setReportCardLevel(data, "bad", studentId, "math", "good")).toBe(data);
    expect(setReportCardLevel(data, mehr, "missing", "math", "good")).toBe(data);
  });

  it("counts attendance per student only for the selected month", () => {
    let data = addStudent(createEmptyData(), "سارا", "محمدی");
    const studentId = data.students[0]!.id;
    data = setAttendance(data, "1405-09-27", studentId, "present");
    data = setAttendance(data, "1405-09-28", studentId, "absent");
    data = setAttendance(data, "1405-09-29", studentId, "absent");
    data = setAttendance(data, "1405-10-01", studentId, "present");

    expect(monthKey({ year: 1405, month: 9 })).toBe("1405-09");
    expect(getStudentMonthAttendance(data, studentId, "1405-09")).toEqual({
      present: 1,
      absent: 2,
    });
    expect(getStudentMonthAttendance(data, studentId, "1405-10")).toEqual({
      present: 1,
      absent: 0,
    });
    expect(getStudentMonthAttendance(data, studentId, "1405-08")).toEqual({
      present: 0,
      absent: 0,
    });
  });
});

describe("planner tasks", () => {
  it("adds, sorts, toggles, moves, and removes tasks", () => {
    const base = { day: "1405-09-27", category: "school" as const };
    let data = addTask(createEmptyData(), { ...base, title: "کار بدون ساعت" });
    data = addTask(data, { ...base, title: "کار ساعت ۸", time: "08:00" });
    data = addTask(data, {
      title: "کار ساعت ۷",
      day: "1405-09-27",
      category: "home",
      time: "07:30",
    });
    expect(addTask(data, { ...base, title: "   " })).toBe(data);
    expect(addTask(data, { ...base, title: "روز بد", day: "bad" })).toBe(data);

    expect(tasksForDay(data, "1405-09-27").map((task) => task.title)).toEqual([
      "کار ساعت ۷",
      "کار ساعت ۸",
      "کار بدون ساعت",
    ]);

    const taskId = tasksForDay(data, "1405-09-27")[0]?.id;
    if (!taskId) throw new Error("task missing");
    data = toggleTask(data, taskId);
    expect(data.tasks.find((task) => task.id === taskId)?.done).toBe(true);

    const moved = moveTasksToDay(data, "1405-09-27", "1405-09-28");
    expect(tasksForDay(moved, "1405-09-27")).toHaveLength(0);
    expect(tasksForDay(moved, "1405-09-28")).toHaveLength(3);

    const removed = removeTask(moved, taskId);
    expect(removed.tasks).toHaveLength(2);
    expect(moveTasksToDay(moved, "1405-09-28", "bad")).toBe(moved);
  });

  it("marks and unmarks sudden holidays", () => {
    let data = markCustomHoliday(createEmptyData(), "1405-09-27", "  آلودگی هوا ");
    expect(data.customHolidays["1405-09-27"]?.reason).toBe("آلودگی هوا");
    data = markCustomHoliday(data, "1405-09-28", "");
    expect(data.customHolidays["1405-09-28"]?.reason).toBe("تعطیلی ناگهانی");
    expect(markCustomHoliday(data, "bad", "x")).toBe(data);

    data = unmarkCustomHoliday(data, "1405-09-27");
    expect(data.customHolidays["1405-09-27"]).toBeUndefined();
    expect(unmarkCustomHoliday(data, "1405-09-27")).toBe(data);
  });
});

describe("weekly class schedule", () => {
  it("sets, replaces, sorts, and removes weekly items per weekday and bell", () => {
    let data = setWeeklyItem(createEmptyData(), { weekday: 0, period: 3, title: "ریاضی" });
    data = setWeeklyItem(data, { weekday: 0, period: 0, title: "فارسی" });
    data = setWeeklyItem(data, { weekday: 1, period: 1, title: "علوم" });

    expect(setWeeklyItem(data, { weekday: 0, period: 0, title: "   " })).toBe(data);
    expect(setWeeklyItem(data, { weekday: 7, period: 0, title: "بد" })).toBe(data);
    expect(setWeeklyItem(data, { weekday: 1.5, period: 0, title: "بد" })).toBe(data);
    expect(setWeeklyItem(data, { weekday: 0, period: 5, title: "بد" })).toBe(data);
    expect(setWeeklyItem(data, { weekday: 0, period: -1, title: "بد" })).toBe(data);

    expect(weeklyItemsForDay(data, 0).map((item) => [item.period, item.title])).toEqual([
      [0, "فارسی"],
      [3, "ریاضی"],
    ]);
    expect(weeklyItemsForDay(data, 1).map((item) => item.title)).toEqual(["علوم"]);

    const replaced = setWeeklyItem(data, { weekday: 0, period: 0, title: "قرآن" });
    expect(replaced.weeklySchedule).toHaveLength(3);
    expect(weeklyItemsForDay(replaced, 0).map((item) => item.title)).toEqual(["قرآن", "ریاضی"]);
    expect(replaced.weeklySchedule.find((item) => item.period === 0)?.id).toBe(
      data.weeklySchedule.find((item) => item.weekday === 0 && item.period === 0)?.id,
    );

    const itemId = weeklyItemsForDay(data, 0)[0]?.id;
    if (!itemId) throw new Error("weekly item missing");
    expect(removeWeeklyItem(data, itemId).weeklySchedule).toHaveLength(2);
    expect(removeWeeklyItem(data, "missing")).toBe(data);
  });

  it("alternates the shift weekly in auto mode and keeps manual modes fixed", () => {
    const data = createEmptyData();
    expect(data.weeklyShiftMode).toBe("auto");

    const anchorWeek = { year: 1405, month: 9, day: 28 };
    const nextWeek = { year: 1405, month: 10, day: 5 };
    const weekAfter = { year: 1405, month: 10, day: 12 };
    const previousWeek = { year: 1405, month: 9, day: 21 };
    expect(autoWeeklyShift(anchorWeek)).toBe("morning");
    expect(autoWeeklyShift(nextWeek)).toBe("afternoon");
    expect(autoWeeklyShift(weekAfter)).toBe("morning");
    expect(autoWeeklyShift(previousWeek)).toBe("afternoon");
    expect(autoWeeklyShift({ year: 1405, month: 9, day: 29 })).toBe("morning");
    expect(effectiveWeeklyShift(data, anchorWeek)).toBe("morning");
    expect(effectiveWeeklyShift(data, nextWeek)).toBe("afternoon");

    const morning = setWeeklyShiftMode(data, "morning");
    expect(morning.weeklyShiftMode).toBe("morning");
    expect(effectiveWeeklyShift(morning, nextWeek)).toBe("morning");
    expect(setWeeklyShiftMode(morning, "morning")).toBe(morning);

    const afternoon = setWeeklyShiftMode(data, "afternoon");
    expect(effectiveWeeklyShift(afternoon, anchorWeek)).toBe("afternoon");
    expect(setWeeklyShiftMode(data, "evening" as never)).toBe(data);
  });
});

describe("lesson plans", () => {
  it("saves, updates, and removes plans", () => {
    const plan = makeLessonPlan();
    let data = saveLessonPlan(createEmptyData(), plan);
    expect(data.lessonPlans).toHaveLength(1);

    const updated = saveLessonPlan(data, { ...plan, topic: "کسرهای مساوی" });
    expect(updated.lessonPlans).toHaveLength(1);
    expect(updated.lessonPlans[0]?.topic).toBe("کسرهای مساوی");

    const second = saveLessonPlan(data, makeLessonPlan({ id: "plan-2", topic: "الگوها" }));
    expect(second.lessonPlans).toHaveLength(2);
    data = removeLessonPlan(second, "plan-1");
    expect(data.lessonPlans.map((item) => item.id)).toEqual(["plan-2"]);
  });
});

describe("sanitizeAppData", () => {
  it("repairs dirty persisted data and drops invalid entries", () => {
    const raw = {
      profile: { teacherName: "خانم رضایی", className: "" },
      students: [
        { id: "s1", name: "  سارا   محمدی ", createdAt: "2026-01-01T00:00:00.000Z" },
        {
          id: "s2",
          firstName: " عباس ",
          lastName: " بوعذار ",
          createdAt: "2026-01-02T00:00:00.000Z",
        },
        { id: "s3", firstName: "بدون", lastName: "" },
        { firstName: "   " },
        "bad",
      ],
      attendance: {
        "1405-09-27": { s1: "present", ghost: "bogus" },
        bad: { s1: "present" },
      },
      evaluations: {
        s1: {
          math: { level: "good", note: "عالی", updatedAt: "2026-01-01T00:00:00.000Z" },
          art: { level: "bogus", note: "" },
          science: [
            {
              id: "e1",
              title: "آزمون اول",
              day: "1405-09-27",
              level: "very-good",
              note: "خوب",
              updatedAt: "2026-01-02T00:00:00.000Z",
            },
            { id: "e2", title: "", day: "1405-09-27", level: "good" },
            { id: "e3", title: "بدون روز", day: "bad", level: "good" },
          ],
        },
      },
      tasks: [
        {
          id: "t1",
          title: "تکلیف",
          day: "1405-09-27",
          category: "unknown",
          time: "25:99",
          done: true,
        },
        { title: "", day: "1405-09-27" },
      ],
      customHolidays: { "1405-09-27": { reason: "برف" }, bad: { reason: "x" } },
      weeklyShiftMode: "afternoon",
      weeklySchedule: [
        { id: "w1", weekday: 1, title: "  ریاضی  ", time: "08:00" },
        { id: "w2", weekday: 1, period: 2, title: "فارسی" },
        { id: "w3", weekday: 1, period: 2, title: "تکراری" },
        { id: "w4", weekday: 9, title: "بد" },
        { weekday: 2, title: "" },
      ],
      lessonPlans: [
        { ...makeLessonPlan({ id: "p1" }) },
        { id: "p2", subjectId: "unknown", topic: "x" },
      ],
    };

    const clean = sanitizeAppData(raw);
    expect(clean.profile).toEqual({
      teacherName: "خانم رضایی",
      className: "کلاس سوم",
      schoolName: "",
    });
    expect(
      clean.students.map((student) => [student.id, student.firstName, student.lastName]),
    ).toEqual([
      ["s1", "سارا", "محمدی"],
      ["s2", "عباس", "بوعذار"],
      ["s3", "بدون", ""],
    ]);
    expect(clean.attendance).toEqual({ "1405-09-27": { s1: "present" } });
    const mathAssessment = clean.assessments.find((item) => item.subjectId === "math");
    expect(mathAssessment).toMatchObject({ title: "ارزشیابی" });
    expect(mathAssessment?.day).toMatch(/^1404-/);
    expect(clean.evaluations.s1?.[mathAssessment!.id]).toMatchObject({
      level: "good",
      note: "عالی",
    });
    const scienceAssessment = clean.assessments.find((item) => item.subjectId === "science");
    expect(scienceAssessment).toMatchObject({
      title: "آزمون اول",
      day: "1405-09-27",
    });
    expect(clean.evaluations.s1?.[scienceAssessment!.id]).toMatchObject({
      level: "very-good",
      note: "خوب",
    });
    const artAssessment = clean.assessments.find((item) => item.subjectId === "art");
    expect(clean.evaluations.s1?.[artAssessment!.id]).toBeUndefined();
    expect(clean.tasks).toHaveLength(1);
    expect(clean.tasks[0]).toMatchObject({ category: "school", time: "", done: true });
    expect(clean.customHolidays).toEqual({ "1405-09-27": { reason: "برف" } });
    expect(clean.weeklyShiftMode).toBe("afternoon");
    expect(clean.weeklySchedule).toHaveLength(2);
    expect(clean.weeklySchedule[0]).toMatchObject({ weekday: 1, period: 0, title: "ریاضی" });
    expect(clean.weeklySchedule[1]).toMatchObject({ weekday: 1, period: 2, title: "فارسی" });
    expect(clean.lessonPlans.map((plan) => plan.id)).toEqual(["p1"]);

    expect(sanitizeAppData(null)).toEqual(createEmptyData());
    expect(sanitizeAppData("broken")).toEqual(createEmptyData());
    expect(sanitizeAppData([])).toEqual(createEmptyData());
  });

  it("keeps class-wide assessments and drops unknown or invalid scores", () => {
    const clean = sanitizeAppData({
      students: [{ id: "s1", firstName: "سارا", lastName: "محمدی" }],
      assessments: [
        { id: "a1", subjectId: "math", title: "میان‌ترم", day: "1405-09-27" },
        { id: "a2", subjectId: "bogus", title: "بد", day: "1405-09-27" },
        { id: "a1", subjectId: "math", title: "تکراری", day: "1405-09-27" },
      ],
      evaluations: {
        s1: {
          a1: { level: "good", note: "خوب" },
          a2: { level: "good", note: "" },
          missing: { level: "good", note: "" },
        },
      },
      reportCards: {
        "1405-09": {
          s1: {
            math: { level: "good", note: "عالی" },
            art: { level: "bogus", note: "" },
            bogus: { level: "good", note: "x" },
          },
        },
        bad: { s1: { math: { level: "good" } } },
      },
    });
    expect(clean.assessments).toHaveLength(1);
    expect(clean.assessments[0]).toMatchObject({ id: "a1", title: "میان‌ترم" });
    expect(clean.evaluations).toEqual({
      s1: { a1: expect.objectContaining({ level: "good", note: "خوب" }) },
    });
    expect(clean.reportCards).toEqual({
      "1405-09": {
        s1: {
          math: expect.objectContaining({ level: "good", note: "عالی" }),
        },
      },
    });
  });

  it("creates unique ids", () => {
    const ids = new Set(Array.from({ length: 20 }, () => createId()));
    expect(ids.size).toBe(20);
  });
});
