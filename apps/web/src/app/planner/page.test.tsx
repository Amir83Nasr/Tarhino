import { describe, expect, it } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import { createEmptyData } from "../../features/mom-teacher/data";
import { Planner } from "../../features/mom-teacher/planner";
import { WeeklySchedule } from "../../features/mom-teacher/weekly-schedule";
import PlannerPage from "./page";

function activeTabButton(html: string): string {
  return html.match(/<button[^>]*aria-selected="true"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? "";
}

describe("PlannerPage", () => {
  it("renders the separate planner shell with calendar, weekly schedule, and lesson tabs", async () => {
    const html = renderToStaticMarkup(await PlannerPage({ searchParams: Promise.resolve({}) }));
    expect(html).toContain("برنامه‌ریز معلم");
    expect(html).toContain("تقویم");
    expect(html).toContain("برنامه‌ی هفتگی");
    expect(html).toContain("طرح‌درس");
  });

  it("renders the requested tab active on the server without a first-tab flash", async () => {
    const html = renderToStaticMarkup(
      await PlannerPage({ searchParams: Promise.resolve({ tab: "weekly" }) }),
    );
    expect(activeTabButton(html)).toContain("برنامه‌ی هفتگی");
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
    expect(html).toContain('aria-label="شیفت مدرسه"');
    expect(html).toContain("خودکار");
    expect(html).toContain('aria-label="افزودن به برنامه‌ی هفتگی"');
    expect(html).not.toContain("پنجشنبه");
  });
});
