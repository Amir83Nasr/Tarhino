import type { Metadata } from "next";
import Script from "next/script";

import { LibraryView } from "@/features/library/library-view";

export const metadata: Metadata = {
  title: "کتابخانه معلم",
  description: "کتابخانه معلم طرحینو؛ نگهداری ویدیوها، فایل‌های صوتی، آزمون‌ها و فایل‌های کلاس",
};

export default function LibraryPage() {
  return (
    <>
      <LibraryView />
      <Script src="/library/app.js" strategy="afterInteractive" />
    </>
  );
}
