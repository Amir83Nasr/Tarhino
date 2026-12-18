import type { Metadata } from "next";

import { TeacherApp } from "@/features/mom-teacher/app";
import { CLASS_TABS } from "@/features/mom-teacher/tab-param";
import { parseTab } from "@/lib/tab-url";

export const metadata: Metadata = {
  title: "کلاس معلم",
  description:
    "دفتر معلم، حضور و غیاب، ارزشیابی توصیفی و کارنامه‌ی پایه‌ی سوم؛ ذخیره‌شده در سرور و همگام بین همه‌ی دستگاه‌ها",
};

export default async function ClassPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string | string[] }>;
}) {
  const params = (await searchParams) ?? {};
  const initialTab = parseTab(CLASS_TABS, params.tab, "students");
  return <TeacherApp initialTab={initialTab} />;
}
