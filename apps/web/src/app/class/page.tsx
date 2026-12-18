import type { Metadata } from "next";

import { TeacherApp } from "@/features/mom-teacher/app";

export const metadata: Metadata = {
  title: "کلاس معلم",
  description:
    "دفتر معلم، حضور و غیاب، ارزشیابی توصیفی و کارنامه‌ی پایه‌ی سوم؛ ذخیره‌شده در سرور و همگام بین همه‌ی دستگاه‌ها",
};

export default function ClassPage() {
  return <TeacherApp />;
}
