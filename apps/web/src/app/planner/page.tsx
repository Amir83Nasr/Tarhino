import type { Metadata } from "next";

import { PlannerApp } from "@/features/mom-teacher/planner-app";
import { PLANNER_TABS } from "@/features/mom-teacher/tab-param";
import { parseTab } from "@/lib/tab-url";

export const metadata: Metadata = {
  title: "برنامه‌ریز معلم",
  description:
    "تقویم جلالی، کارهای روزانه، برنامه‌ی هفتگی کلاس و طرح‌درس ۱۵ دقیقه‌ای؛ ذخیره‌شده در سرور و همگام بین همه‌ی دستگاه‌ها",
};

export default async function PlannerPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string | string[] }>;
}) {
  const params = (await searchParams) ?? {};
  const initialTab = parseTab(PLANNER_TABS, params.tab, "calendar");
  return <PlannerApp initialTab={initialTab} />;
}
