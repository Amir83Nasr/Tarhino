import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";

import { kindFromMime, maxUploadBytes, sanitizeName } from "@/features/library/library-file";
import { getDb } from "@/lib/db";
import { getS3Config, presignS3Url } from "@/lib/s3";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه‌ی درخواست نامعتبر است." }, { status: 400 });
  }

  const record = body as { name?: unknown; mime?: unknown; size?: unknown } | null;
  const rawName = typeof record?.name === "string" ? record.name.trim() : "";
  const size = typeof record?.size === "number" ? record.size : Number.NaN;
  if (!rawName) {
    return NextResponse.json({ error: "نام فایل نمی‌تواند خالی باشد." }, { status: 400 });
  }
  if (!Number.isFinite(size) || size <= 0) {
    return NextResponse.json({ error: "فایل انتخاب‌شده خالی است." }, { status: 400 });
  }
  const maxBytes = maxUploadBytes();
  if (size > maxBytes) {
    return NextResponse.json(
      {
        error: `حجم فایل «${rawName}» بیشتر از حد مجاز (${Math.round(maxBytes / (1024 * 1024))} مگابایت) است.`,
      },
      { status: 413 },
    );
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: "پایگاه‌داده پیکربندی نشده است؛ کتابخانه در دسترس نیست." },
      { status: 503 },
    );
  }
  const s3 = getS3Config();

  const id = randomUUID();
  const name = sanitizeName(rawName);
  const mime =
    typeof record?.mime === "string" && record.mime.trim()
      ? record.mime.trim()
      : "application/octet-stream";
  const kind = kindFromMime(mime, name);
  const storageKey = `library/${id}`;

  try {
    const row = await db.libraryFile.create({
      data: { id, name, mime, size: Math.round(size), kind, storageKey },
    });
    const uploadUrl = s3
      ? presignS3Url(s3, { method: "PUT", key: storageKey, expiresIn: 900 })
      : `/api/files/upload?id=${encodeURIComponent(id)}`;
    return NextResponse.json(
      {
        file: {
          id: row.id,
          name: row.name,
          mime: row.mime,
          size: row.size,
          kind: row.kind,
          createdAt: row.createdAt.toISOString(),
        },
        uploadUrl,
        headers: { "content-type": mime },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Preparing library upload failed:", error);
    return NextResponse.json({ error: "آماده‌سازی آپلود ناموفق بود." }, { status: 500 });
  }
}
