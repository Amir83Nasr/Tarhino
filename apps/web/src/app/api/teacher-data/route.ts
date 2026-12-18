import type { Prisma } from "@tarhino/db";
import { NextResponse } from "next/server";

import { sanitizeAppData } from "@/features/mom-teacher/data";
import { getDb } from "@/lib/db";

const DATA_ID = 1;
const MAX_PAYLOAD_BYTES = 2_000_000;

function dbUnavailable() {
  return NextResponse.json(
    { error: "پایگاه‌داده پیکربندی نشده است؛ داده‌های معلم در دسترس نیست." },
    { status: 503 },
  );
}

function conflictResponse(row: { payload: unknown; version: number; updatedAt: Date }) {
  return NextResponse.json(
    {
      error: "داده روی دستگاه دیگری تغییر کرده است.",
      data: sanitizeAppData(row.payload),
      version: row.version,
      updatedAt: row.updatedAt.toISOString(),
    },
    { status: 409 },
  );
}

export async function GET() {
  const db = getDb();
  if (!db) return dbUnavailable();

  try {
    const row = await db.teacherData.findUnique({ where: { id: DATA_ID } });
    if (!row) {
      return NextResponse.json({ data: null, version: 0, updatedAt: null });
    }
    return NextResponse.json({
      data: sanitizeAppData(row.payload),
      version: row.version,
      updatedAt: row.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Loading teacher data failed:", error);
    return NextResponse.json({ error: "خواندن داده‌ها از سرور ناموفق بود." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه‌ی درخواست نامعتبر است." }, { status: 400 });
  }

  const record = body as { baseVersion?: unknown; data?: unknown } | null;
  const baseVersion = record?.baseVersion;
  if (typeof baseVersion !== "number" || !Number.isInteger(baseVersion) || baseVersion < 0) {
    return NextResponse.json({ error: "نسخه‌ی داده نامعتبر است." }, { status: 400 });
  }
  const rawData = record?.data;
  if (!rawData || typeof rawData !== "object" || Array.isArray(rawData)) {
    return NextResponse.json({ error: "داده‌ی ارسالی نامعتبر است." }, { status: 400 });
  }
  if (JSON.stringify(rawData).length > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: "حجم داده بیش از حد مجاز است." }, { status: 413 });
  }

  const db = getDb();
  if (!db) return dbUnavailable();

  const payload = sanitizeAppData(rawData) as unknown as Prisma.InputJsonValue;

  try {
    if (baseVersion === 0) {
      const existing = await db.teacherData.findUnique({ where: { id: DATA_ID } });
      if (existing) return conflictResponse(existing);
      try {
        const created = await db.teacherData.create({
          data: { id: DATA_ID, payload, version: 1 },
        });
        return NextResponse.json({
          version: created.version,
          updatedAt: created.updatedAt.toISOString(),
        });
      } catch (error) {
        const current = await db.teacherData.findUnique({ where: { id: DATA_ID } });
        if (current) return conflictResponse(current);
        throw error;
      }
    }

    const updated = await db.teacherData.updateMany({
      where: { id: DATA_ID, version: baseVersion },
      data: { payload, version: { increment: 1 } },
    });
    if (updated.count === 0) {
      const current = await db.teacherData.findUnique({ where: { id: DATA_ID } });
      if (current) return conflictResponse(current);
      return NextResponse.json(
        { error: "داده روی سرور پیدا نشد.", data: null, version: 0, updatedAt: null },
        { status: 409 },
      );
    }
    const saved = await db.teacherData.findUnique({ where: { id: DATA_ID } });
    if (!saved) {
      return NextResponse.json({ error: "ذخیره‌ی داده‌ها روی سرور ناموفق بود." }, { status: 500 });
    }
    return NextResponse.json({
      version: saved.version,
      updatedAt: saved.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Saving teacher data failed:", error);
    return NextResponse.json({ error: "ذخیره‌ی داده‌ها روی سرور ناموفق بود." }, { status: 500 });
  }
}
