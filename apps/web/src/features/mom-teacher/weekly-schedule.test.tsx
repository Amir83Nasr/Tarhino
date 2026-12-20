import { describe, expect, it } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import { createEmptyData, setWeeklyItem } from "./data";
import { WeeklySchedule } from "./weekly-schedule";

describe("WeeklySchedule", () => {
  it("renders fixed morning bell start times and auto/manual shift options", () => {
    let data = setWeeklyItem(createEmptyData(), { weekday: 0, period: 1, title: "ریاضی" });
    data = { ...data, weeklyShiftMode: "morning" };

    const html = renderToStaticMarkup(<WeeklySchedule data={data} update={() => {}} />);

    expect(html).toContain('aria-label="شیفت مدرسه"');
    expect(html).toContain("خودکار");
    expect(html).toContain("شیفت صبح");
    expect(html).toContain("شیفت عصر");
    expect(html).toContain("۰۸:۰۰");
    expect(html).toContain("۱۲:۰۰");
    expect(html).not.toContain("۰۸:۴۵");
    expect(html).toContain("ریاضی");
    expect(html).toContain("زنگ دوم");
    expect(html.match(/>خالی</g)).toHaveLength(24);
  });

  it("shows afternoon bell times when the afternoon shift is active", () => {
    const data = { ...createEmptyData(), weeklyShiftMode: "afternoon" as const };

    const html = renderToStaticMarkup(<WeeklySchedule data={data} update={() => {}} />);

    expect(html).toContain("۱۳:۰۰");
    expect(html).toContain("۱۷:۰۰");
    expect(html).not.toContain("۰۸:۰۰");
  });
});
