import type { Metadata } from "next";
import Script from "next/script";

import { LibraryView } from "@/features/library/library-view";
import { parseTab } from "@/lib/tab-url";

const LIBRARY_TABS = ["files", "upload"] as const;

export const metadata: Metadata = {
  title: "کتابخانه معلم",
  description: "کتابخانه معلم طرحینو؛ نگهداری ویدیوها، فایل‌های صوتی، آزمون‌ها و فایل‌های کلاس",
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string | string[] }>;
}) {
  const params = (await searchParams) ?? {};
  const initialTab = parseTab(LIBRARY_TABS, params.tab, "files");
  return (
    <>
      <LibraryView tab={initialTab} />
      <Script src="/library/app.js" strategy="afterInteractive" />
    </>
  );
}
