import { NextResponse } from "next/server";

import { getDb } from "@/lib/db";
import { localDataDir, resolveLocalPath, saveLocalFile } from "@/lib/local-storage";
import { getS3Config } from "@/lib/s3";

export async function PUT(request: Request) {
  if (getS3Config()) {
    return NextResponse.json(
      { error: "ذخیره‌سازی محلی در حالت پیکربندی‌شده‌ی S3 فعال نیست." },
      { status: 400 },
    );
  }

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "شناسه‌ی فایل نامعتبر است." }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: "پایگاه‌داده پیکربندی نشده است؛ کتابخانه در دسترس نیست." },
      { status: 503 },
    );
  }

  try {
    const row = await db.libraryFile.findUnique({ where: { id } });
    if (!row) {
      return NextResponse.json({ error: "فایل پیدا نشد." }, { status: 404 });
    }
    const target = resolveLocalPath(localDataDir(), row.storageKey);
    if (!target) {
      return NextResponse.json({ error: "مسیر ذخیره‌سازی نامعتبر است." }, { status: 400 });
    }
    if (!request.body) {
      return NextResponse.json({ error: "بدنه‌ی فایل ارسال نشده است." }, { status: 400 });
    }
    const bytes = await saveLocalFile(target, request.body);
    if (bytes === 0) {
      return NextResponse.json({ error: "فایل انتخاب‌شده خالی است." }, { status: 400 });
    }
    return NextResponse.json({ ok: true, size: bytes });
  } catch (error) {
    console.error("Local upload failed:", error);
    return NextResponse.json({ error: "بارگذاری فایل ناموفق بود." }, { status: 500 });
  }
}
