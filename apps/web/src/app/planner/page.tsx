import type { Metadata } from "next";

import { PlannerApp } from "@/features/mom-teacher/planner-app";

export const metadata: Metadata = {
  title: "برنامه‌ریز معلم",
  description:
    "تقویم جلالی، کارهای روزانه، برنامه‌ی هفتگی کلاس و طرح‌درس ۱۵ دقیقه‌ای؛ ذخیره‌شده در سرور و همگام بین همه‌ی دستگاه‌ها",
};

export default function PlannerPage() {
  return <PlannerApp />;
}
