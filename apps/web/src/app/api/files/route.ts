import { NextResponse } from "next/server";

import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: "پایگاه‌داده پیکربندی نشده است؛ کتابخانه در دسترس نیست." },
      { status: 503 },
    );
  }

  try {
    const rows = await db.libraryFile.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({
      files: rows.map((row) => ({
        id: row.id,
        name: row.name,
        mime: row.mime,
        size: row.size,
        kind: row.kind,
        createdAt: row.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Listing library files failed:", error);
    return NextResponse.json({ error: "دریافت فایل‌ها ناموفق بود." }, { status: 500 });
  }
}
