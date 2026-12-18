import { describe, expect, it } from "bun:test";

import { dayKey, parseDayKey } from "./data";
import {
  addDays,
  findNextWorkingDay,
  formatJalaliLong,
  getHolidayInfo,
  getLunarHolidaysForYear,
  getWeekdayName,
  isFriday,
  isHoliday,
  nearestSchoolDay,
  stepSchoolDay,
} from "./holidays";

describe("Jalali calendar helpers", () => {
  it("maps weekdays starting from Saturday", () => {
    expect(getWeekdayName({ year: 1405, month: 1, day: 1 })).toBe("شنبه");
    expect(getWeekdayName({ year: 1405, month: 1, day: 7 })).toBe("جمعه");
    expect(isFriday({ year: 1405, month: 1, day: 7 })).toBe(true);
    expect(isFriday({ year: 1405, month: 1, day: 6 })).toBe(false);
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays({ year: 1404, month: 12, day: 29 }, 1)).toEqual({
      year: 1405,
      month: 1,
      day: 1,
    });
    expect(addDays({ year: 1405, month: 1, day: 1 }, -1)).toEqual({
      year: 1404,
      month: 12,
      day: 29,
    });
  });

  it("formats long Jalali dates with Persian digits", () => {
    expect(formatJalaliLong({ year: 1405, month: 9, day: 27 })).toBe("۲۷ آذر ۱۴۰۵");
  });
});

describe("official holidays", () => {
  it("knows fixed solar holidays", () => {
    expect(getHolidayInfo({ year: 1405, month: 1, day: 1 })).toMatchObject({
      kind: "official",
      source: "solar",
      label: "جشن نوروز",
    });
    expect(getHolidayInfo({ year: 1405, month: 1, day: 13 })?.label).toBe("روز طبیعت");
    expect(getHolidayInfo({ year: 1405, month: 11, day: 22 })?.label).toBe("پیروزی انقلاب اسلامی");
    expect(getHolidayInfo({ year: 1404, month: 12, day: 29 })?.label).toBe(
      "روز ملی شدن صنعت نفت ایران",
    );
  });

  it("marks Fridays as the weekly holiday", () => {
    const friday = { year: 1405, month: 1, day: 7 };
    expect(getHolidayInfo(friday)).toMatchObject({ kind: "friday", label: "جمعه" });
    expect(isHoliday(friday)).toBe(true);
    expect(getHolidayInfo({ year: 1405, month: 1, day: 8 })).toBeNull();
  });

  it("computes lunar holidays when the browser provides a Hijri calendar", () => {
    const lunar = getLunarHolidaysForYear(1405);
    if (lunar.size === 0) return;
    let checked = false;
    for (const [key, label] of lunar) {
      const day = parseDayKey(key);
      if (!day) continue;
      const info = getHolidayInfo(day);
      if (info?.source === "solar") continue;
      expect(info).toMatchObject({ kind: "official", source: "lunar", label });
      checked = true;
      break;
    }
    expect(checked).toBe(true);
  });

  it("lets a sudden holiday override a regular day", () => {
    const day = { year: 1405, month: 2, day: 10 };
    const key = dayKey(day);
    const custom = { [key]: { reason: "آلودگی هوا" } };
    expect(getHolidayInfo(day, custom)).toMatchObject({
      kind: "custom",
      source: "custom",
      label: "آلودگی هوا",
    });
    expect(isHoliday(day, custom)).toBe(true);
    // Official holidays keep their official label even when a custom entry exists.
    const nowruz = { year: 1405, month: 1, day: 1 };
    expect(getHolidayInfo(nowruz, { [dayKey(nowruz)]: { reason: "x" } })?.kind).toBe("official");
  });
});

describe("next working day", () => {
  it("skips Fridays and custom holidays", () => {
    const start = { year: 1405, month: 5, day: 10 };
    const custom = {
      "1405-05-11": { reason: "تعطیل" },
      "1405-05-12": { reason: "تعطیل" },
      "1405-05-13": { reason: "تعطیل" },
      "1405-05-14": { reason: "تعطیل" },
      "1405-05-15": { reason: "تعطیل" },
      "1405-05-16": { reason: "تعطیل" },
    };
    const next = findNextWorkingDay(start, custom);
    expect(next.month).toBe(5);
    expect(next.day).toBeGreaterThan(16);
    expect(isHoliday(next, custom)).toBe(false);
  });
});

describe("school week", () => {
  it("skips Thursday and Friday when stepping days", () => {
    // 1405-09-30 دوشنبه → 10-01 سه‌شنبه → 10-02 چهارشنبه → (پنجشنبه/جمعه رد) 10-05 شنبه
    const monday = { year: 1405, month: 9, day: 30 };
    const tuesday = stepSchoolDay(monday, 1);
    expect(dayKey(tuesday)).toBe("1405-10-01");
    const wednesday = stepSchoolDay(tuesday, 1);
    expect(dayKey(wednesday)).toBe("1405-10-02");
    const saturday = stepSchoolDay(wednesday, 1);
    expect(dayKey(saturday)).toBe("1405-10-05");
    expect(getWeekdayName(saturday)).toBe("شنبه");
    const backToWednesday = stepSchoolDay(saturday, -1);
    expect(dayKey(backToWednesday)).toBe("1405-10-02");
  });

  it("finds the next school day when today is a weekend", () => {
    // 1405-09-26 پنجشنبه و 1405-09-27 جمعه
    expect(dayKey(nearestSchoolDay({ year: 1405, month: 9, day: 26 }))).toBe("1405-09-28");
    expect(dayKey(nearestSchoolDay({ year: 1405, month: 9, day: 27 }))).toBe("1405-09-28");
    expect(dayKey(nearestSchoolDay({ year: 1405, month: 9, day: 28 }))).toBe("1405-09-28");
  });
});
