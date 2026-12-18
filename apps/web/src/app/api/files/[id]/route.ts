import { NextResponse } from "next/server";

import { sanitizeName } from "@/features/library/library-file";
import { getDb } from "@/lib/db";
import { localDataDir, removeLocalFile, resolveLocalPath } from "@/lib/local-storage";
import { getS3Config, presignS3Url } from "@/lib/s3";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function decodeId(raw: string): string | null {
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id: rawId } = await context.params;
  const id = decodeId(rawId);
  if (!id) {
    return NextResponse.json({ error: "شناسه‌ی فایل نامعتبر است." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه‌ی درخواست نامعتبر است." }, { status: 400 });
  }
  const name = (body as { name?: unknown } | null)?.name;
  if (typeof name !== "string" || name.trim() === "") {
    return NextResponse.json({ error: "نام فایل نمی‌تواند خالی باشد." }, { status: 400 });
  }
  if (name.trim().length > 200) {
    return NextResponse.json({ error: "نام فایل طولانی‌تر از حد مجاز است." }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "پایگاه‌داده پیکربندی نشده است." }, { status: 503 });
  }

  try {
    const existing = await db.libraryFile.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "فایل پیدا نشد." }, { status: 404 });
    }
    const row = await db.libraryFile.update({
      where: { id },
      data: { name: sanitizeName(name) },
    });
    return NextResponse.json({
      file: {
        id: row.id,
        name: row.name,
        mime: row.mime,
        size: row.size,
        kind: row.kind,
        createdAt: row.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Renaming library file failed:", error);
    return NextResponse.json({ error: "تغییر نام فایل ناموفق بود." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: rawId } = await context.params;
  const id = decodeId(rawId);
  if (!id) {
    return NextResponse.json({ error: "شناسه‌ی فایل نامعتبر است." }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "پایگاه‌داده پیکربندی نشده است." }, { status: 503 });
  }

  try {
    const existing = await db.libraryFile.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "فایل پیدا نشد." }, { status: 404 });
    }

    const s3 = getS3Config();
    if (s3) {
      const deleteUrl = presignS3Url(s3, {
        method: "DELETE",
        key: existing.storageKey,
        expiresIn: 120,
      });
      const response = await fetch(deleteUrl, { method: "DELETE" });
      if (!response.ok && response.status !== 404) {
        console.error("S3 delete failed:", response.status);
        return NextResponse.json({ error: "حذف فایل از فضای ابری ناموفق بود." }, { status: 502 });
      }
    } else {
      const target = resolveLocalPath(localDataDir(), existing.storageKey);
      if (target) await removeLocalFile(target);
    }

    await db.libraryFile.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Deleting library file failed:", error);
    return NextResponse.json({ error: "حذف فایل ناموفق بود." }, { status: 500 });
  }
}
