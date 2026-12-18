import { describe, expect, it } from "bun:test";

import {
  addStudent,
  addTask,
  addWeeklyItem,
  comparePersian,
  createEmptyData,
  createId,
  dayKey,
  getAttendanceSummary,
  getEvaluation,
  getEvaluationProgress,
  getStudentAttendanceTotals,
  getStudentFullName,
  markAllPresent,
  markCustomHoliday,
  moveTasksToDay,
  parseDayKey,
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
  sortStudents,
  tasksForDay,
  toggleTask,
  unmarkCustomHoliday,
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

    const withRecords = setEvaluationLevel(
      setAttendance(data, "1405-09-27", id, "present"),
      id,
      "math",
      "good",
    );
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
  it("stores levels and notes and clears empty records", () => {
    const { data, id } = withStudent();
    let next = setEvaluationLevel(data, id, "math", "very-good");
    next = setEvaluationNote(next, id, "math", "  حل مسئله‌های خوب  ");
    expect(getEvaluation(next, id, "math")).toMatchObject({
      level: "very-good",
      note: "حل مسئله‌های خوب",
    });
    expect(getEvaluationProgress(next, id)).toEqual({ rated: 1, total: 8 });

    next = setEvaluationLevel(next, id, "math", null);
    expect(getEvaluation(next, id, "math")?.level).toBeNull();
    next = setEvaluationNote(next, id, "math", "");
    expect(getEvaluation(next, id, "math")).toBeUndefined();
  });

  it("ignores evaluation updates for unknown students", () => {
    const data = createEmptyData();
    expect(setEvaluationLevel(data, "missing", "math", "good")).toBe(data);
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
  it("adds, sorts, and removes weekly items per weekday", () => {
    let data = addWeeklyItem(createEmptyData(), { weekday: 0, title: "کار بدون ساعت" });
    data = addWeeklyItem(data, { weekday: 0, title: "ریاضی", time: "08:00" });
    data = addWeeklyItem(data, { weekday: 0, title: "فارسی", time: "07:30" });
    data = addWeeklyItem(data, { weekday: 1, title: "علوم", time: "09:00" });

    expect(addWeeklyItem(data, { weekday: 0, title: "   " })).toBe(data);
    expect(addWeeklyItem(data, { weekday: 7, title: "بد" })).toBe(data);
    expect(addWeeklyItem(data, { weekday: 1.5, title: "بد" })).toBe(data);

    expect(weeklyItemsForDay(data, 0).map((item) => item.title)).toEqual([
      "فارسی",
      "ریاضی",
      "کار بدون ساعت",
    ]);
    expect(weeklyItemsForDay(data, 1).map((item) => item.title)).toEqual(["علوم"]);

    const itemId = weeklyItemsForDay(data, 0)[0]?.id;
    if (!itemId) throw new Error("weekly item missing");
    expect(data.weeklySchedule).toHaveLength(4);
    expect(removeWeeklyItem(data, itemId).weeklySchedule).toHaveLength(3);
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
      weeklySchedule: [
        { id: "w1", weekday: 1, title: "  ریاضی  ", time: "08:00" },
        { id: "w2", weekday: 9, title: "بد" },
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
    expect(clean.evaluations.s1?.math?.level).toBe("good");
    expect(clean.evaluations.s1?.art).toBeUndefined();
    expect(clean.tasks).toHaveLength(1);
    expect(clean.tasks[0]).toMatchObject({ category: "school", time: "", done: true });
    expect(clean.customHolidays).toEqual({ "1405-09-27": { reason: "برف" } });
    expect(clean.weeklySchedule).toHaveLength(1);
    expect(clean.weeklySchedule[0]).toMatchObject({ weekday: 1, title: "ریاضی", time: "08:00" });
    expect(clean.lessonPlans.map((plan) => plan.id)).toEqual(["p1"]);

    expect(sanitizeAppData(null)).toEqual(createEmptyData());
    expect(sanitizeAppData("broken")).toEqual(createEmptyData());
    expect(sanitizeAppData([])).toEqual(createEmptyData());
  });

  it("creates unique ids", () => {
    const ids = new Set(Array.from({ length: 20 }, () => createId()));
    expect(ids.size).toBe(20);
  });
});
