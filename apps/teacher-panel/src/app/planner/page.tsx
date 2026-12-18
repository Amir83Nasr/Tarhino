import type { Metadata } from "next";

import { PlannerApp } from "../../features/mom-teacher/planner-app";

export const metadata: Metadata = {
  title: "برنامه‌ریز معلم | طرحینو",
  description:
    "تقویم جلالی، کارهای روزانه، برنامه‌ی هفتگی کلاس و طرح‌درس ۱۵ دقیقه‌ای؛ آفلاین، محلی و بدون نیاز به ثبت‌نام",
};

export default function PlannerPage() {
  return <PlannerApp />;
}
