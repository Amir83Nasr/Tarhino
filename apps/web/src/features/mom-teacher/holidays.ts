import {
  fromJalaliParts,
  JALALI_MONTH_NAMES,
  jalaliMonthLength,
  jalaliWeekdayIndex,
  toJalaliPartsUtc,
} from "@tarhino/ui/lib/jalali";
import { toPersianDigits } from "@tarhino/ui/lib/number";

import { dayKey, parseDayKey } from "./data";
import type { CustomHoliday, JalaliDay } from "./types";

const DAY_MS = 86_400_000;

/** شنبه = ۰ … جمعه = ۶ */
export const WEEKDAY_NAMES = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
] as const;

export function getWeekdayName(day: JalaliDay): string {
  return WEEKDAY_NAMES[jalaliWeekdayIndex(day)] ?? "";
}

export function isFriday(day: JalaliDay): boolean {
  return jalaliWeekdayIndex(day) === 6;
}

/** پنجشنبه و جمعه: روزهای تعطیل هفتگی مدارس. */
export function isWeekendDay(day: JalaliDay): boolean {
  const index = jalaliWeekdayIndex(day);
  return index === 5 || index === 6;
}

/** یک روز جلو/عقب با پریدن از پنجشنبه و جمعه. */
export function stepSchoolDay(day: JalaliDay, offset: 1 | -1): JalaliDay {
  let candidate = day;
  do {
    candidate = addDays(candidate, offset);
  } while (isWeekendDay(candidate));
  return candidate;
}

/** نزدیک‌ترین روز مدرسه از این روز به بعد (اگر خودش مدرسه‌ای باشد، همان). */
export function nearestSchoolDay(day: JalaliDay): JalaliDay {
  let candidate = day;
  while (isWeekendDay(candidate)) {
    candidate = addDays(candidate, 1);
  }
  return candidate;
}

/** `${روز} ${ماه} ${سال}` با ارقام فارسی؛ فقط برای نمایش. */
export function formatJalaliLong(day: JalaliDay): string {
  return `${toPersianDigits(day.day)} ${JALALI_MONTH_NAMES[day.month - 1]} ${toPersianDigits(day.year)}`;
}

export function formatDayKeyLong(key: string): string {
  const day = parseDayKey(key);
  return day ? formatJalaliLong(day) : "";
}

export function addDays(day: JalaliDay, offset: number): JalaliDay {
  const base = fromJalaliParts(day).getTime();
  return toJalaliPartsUtc(new Date(base + offset * DAY_MS));
}

// تعطیلات رسمی خورشیدی (ثابت در تقویم جلالی).
const SOLAR_HOLIDAYS: Record<string, string> = {
  "1-1": "جشن نوروز",
  "1-2": "جشن نوروز",
  "1-3": "جشن نوروز",
  "1-4": "جشن نوروز",
  "1-12": "روز جمهوری اسلامی ایران",
  "1-13": "روز طبیعت",
  "3-14": "رحلت حضرت امام خمینی (ره)",
  "3-15": "قیام ۱۵ خرداد",
  "11-22": "پیروزی انقلاب اسلامی",
  "12-29": "روز ملی شدن صنعت نفت ایران",
};

// تعطیلات رسمی قمری؛ با تقویم هجری قمری محاسبه می‌شوند.
const LUNAR_HOLIDAYS: Record<string, string> = {
  "1-9": "تاسوعای حسینی",
  "1-10": "عاشورای حسینی",
  "2-20": "اربعین حسینی",
  "2-28": "رحلت پیامبر اکرم (ص) و شهادت امام حسن (ع)",
  "7-13": "ولادت امام علی (ع)",
  "7-27": "مبعث پیامبر اکرم (ص)",
  "8-15": "ولادت حضرت مهدی (عج)",
  "9-21": "شهادت امام علی (ع)",
  "10-1": "عید سعید فطر",
  "10-2": "عید سعید فطر",
  "10-25": "شهادت امام جعفر صادق (ع)",
  "12-10": "عید سعید قربان",
  "12-18": "عید سعید غدیر خم",
};
const LUNAR_LAST_SAFAR_LABEL = "شهادت امام رضا (ع)";

function createLunarFormatter(): Intl.DateTimeFormat | null {
  for (const calendar of ["islamic-umalqura", "islamic-civil"]) {
    try {
      return new Intl.DateTimeFormat(`en-US-u-ca-${calendar}-nu-latn`, {
        timeZone: "UTC",
        month: "numeric",
        day: "numeric",
      });
    } catch {
      // try the next supported calendar
    }
  }
  return null;
}

let lunarFormatter: Intl.DateTimeFormat | null | undefined;

function getLunarFormatter(): Intl.DateTimeFormat | null {
  if (lunarFormatter === undefined) {
    lunarFormatter = createLunarFormatter();
  }
  return lunarFormatter;
}

function readLunarMonthDay(date: Date): { month: number; day: number } | null {
  const formatter = getLunarFormatter();
  if (!formatter) return null;
  try {
    const parts = formatter.formatToParts(date);
    const month = Number(parts.find((part) => part.type === "month")?.value ?? NaN);
    const day = Number(parts.find((part) => part.type === "day")?.value ?? NaN);
    if (!Number.isFinite(month) || !Number.isFinite(day)) return null;
    return { month, day };
  } catch {
    return null;
  }
}

const lunarYearCache = new Map<number, ReadonlyMap<string, string>>();

/** تعطیلات قمری یک سال جلالی بر پایه‌ی تقویم هجری قمری مرورگر. */
export function getLunarHolidaysForYear(jalaliYear: number): ReadonlyMap<string, string> {
  const cached = lunarYearCache.get(jalaliYear);
  if (cached) return cached;

  const result = new Map<string, string>();
  if (getLunarFormatter()) {
    const daysInYear = 336 + jalaliMonthLength(jalaliYear, 12);
    const startMs = fromJalaliParts({ year: jalaliYear, month: 1, day: 1 }).getTime();
    let current = readLunarMonthDay(new Date(startMs));
    for (let index = 0; index < daysInYear; index += 1) {
      const date = new Date(startMs + index * DAY_MS);
      const next = readLunarMonthDay(new Date(startMs + (index + 1) * DAY_MS));
      if (current) {
        const label = LUNAR_HOLIDAYS[`${current.month}-${current.day}`];
        if (label) {
          result.set(dayKey(toJalaliPartsUtc(date)), label);
        } else if (current.month === 2 && next?.month === 3) {
          result.set(dayKey(toJalaliPartsUtc(date)), LUNAR_LAST_SAFAR_LABEL);
        }
      }
      current = next;
    }
  }
  lunarYearCache.set(jalaliYear, result);
  return result;
}

export type HolidayKind = "official" | "custom" | "friday";
export type HolidaySource = "solar" | "lunar" | "custom" | "friday";

export interface HolidayInfo {
  kind: HolidayKind;
  source: HolidaySource;
  label: string;
}

/** تعطیلی رسمی (خورشیدی/قمری)، تعطیلی ناگهانی ثبت‌شده، یا جمعه. */
export function getHolidayInfo(
  day: JalaliDay,
  customHolidays: Record<string, CustomHoliday> = {},
): HolidayInfo | null {
  const solar = SOLAR_HOLIDAYS[`${day.month}-${day.day}`];
  if (solar) {
    return { kind: "official", source: "solar", label: solar };
  }
  const lunar = getLunarHolidaysForYear(day.year).get(dayKey(day));
  if (lunar) {
    return { kind: "official", source: "lunar", label: lunar };
  }
  const custom = customHolidays[dayKey(day)];
  if (custom) {
    return { kind: "custom", source: "custom", label: custom.reason || "تعطیلی ناگهانی" };
  }
  if (isFriday(day)) {
    return { kind: "friday", source: "friday", label: "جمعه" };
  }
  return null;
}

export function isHoliday(
  day: JalaliDay,
  customHolidays: Record<string, CustomHoliday> = {},
): boolean {
  return getHolidayInfo(day, customHolidays) !== null;
}

/** نخستین روز باز (غیرتعطیل و غیرجمعه) بعد از یک روز. */
export function findNextWorkingDay(
  day: JalaliDay,
  customHolidays: Record<string, CustomHoliday> = {},
): JalaliDay {
  for (let offset = 1; offset <= 370; offset += 1) {
    const candidate = addDays(day, offset);
    if (!isHoliday(candidate, customHolidays)) return candidate;
  }
  return addDays(day, 1);
}
