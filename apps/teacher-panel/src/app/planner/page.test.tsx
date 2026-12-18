import { describe, expect, it } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import { createEmptyData } from "../../features/mom-teacher/data";
import { Planner } from "../../features/mom-teacher/planner";
import { WeeklySchedule } from "../../features/mom-teacher/weekly-schedule";
import PlannerPage from "./page";

describe("PlannerPage", () => {
  it("renders the separate planner shell with calendar, weekly schedule, and lesson tabs", () => {
    const html = renderToStaticMarkup(<PlannerPage />);
    expect(html).toContain("برنامه‌ریز معلم");
    expect(html).toContain("تقویم");
    expect(html).toContain("برنامه‌ی هفتگی");
    expect(html).toContain("طرح‌درس");
  });

  it("renders the calendar and daily tasks without the weekly schedule", () => {
    const html = renderToStaticMarkup(<Planner data={createEmptyData()} update={() => {}} />);
    expect(html).toContain("امروز");
    expect(html).not.toContain("برنامه‌ی هفتگی کلاس");
  });

  it("renders the weekly class schedule as its own section", () => {
    const html = renderToStaticMarkup(
      <WeeklySchedule data={createEmptyData()} update={() => {}} />,
    );
    expect(html).toContain("برنامه‌ی هفتگی کلاس");
    expect(html).toContain("زنگی ثبت نشده است");
    expect(html).toContain('aria-label="درس"');
    expect(html).toContain("ریاضی");
    expect(html).toContain("سلامت و تربیت بدنی");
    expect(html).not.toContain("پنجشنبه");
  });
});
