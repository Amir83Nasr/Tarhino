import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Script from "next/script";

import { LibraryView } from "@/features/library/library-view";
import { isLibraryEnabled } from "@/lib/features";
import { parseTab } from "@/lib/tab-url";

const LIBRARY_TABS = ["files", "upload"] as const;

// Availability depends on runtime env (S3 config), so never prerender this page.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "کتابخانه معلم",
  description: "کتابخانه معلم طرحینو؛ نگهداری ویدیوها، فایل‌های صوتی، آزمون‌ها و فایل‌های کلاس",
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string | string[] }>;
}) {
  if (!isLibraryEnabled()) {
    redirect("/");
  }

  const params = (await searchParams) ?? {};
  const initialTab = parseTab(LIBRARY_TABS, params.tab, "files");
  return (
    <>
      <LibraryView tab={initialTab} />
      <Script src="/library/app.js" strategy="afterInteractive" />
    </>
  );
}
