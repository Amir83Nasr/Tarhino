import type { Prisma } from "@tarhino/db";
import { NextResponse } from "next/server";

import { getDb } from "@/lib/db";

const MAX_PAYLOAD_BYTES = 2_000_000;
const CODE_PATTERN = /^[A-Z0-9-]{8,64}$/;

function normalizeCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase();
  return CODE_PATTERN.test(code) ? code : null;
}

function dbUnavailable() {
  return NextResponse.json(
    { error: "پایگاه‌داده پیکربندی نشده است؛ همگام‌سازی ابری در دسترس نیست." },
    { status: 503 },
  );
}

export async function GET(request: Request) {
  const code = normalizeCode(new URL(request.url).searchParams.get("code"));
  if (!code) {
    return NextResponse.json({ error: "کد همگام‌سازی نامعتبر است." }, { status: 400 });
  }
  const db = getDb();
  if (!db) return dbUnavailable();

  try {
    const backup = await db.backup.findUnique({ where: { code } });
    if (!backup) {
      return NextResponse.json({ error: "پشتیبانی با این کد پیدا نشد." }, { status: 404 });
    }
    return NextResponse.json({
      backup: {
        code: backup.code,
        data: backup.payload,
        updatedAt: backup.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Backup lookup failed:", error);
    return NextResponse.json({ error: "خواندن پشتیبان از سرور ناموفق بود." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه‌ی درخواست نامعتبر است." }, { status: 400 });
  }

  const record = body as { code?: unknown; data?: unknown } | null;
  const code = normalizeCode(record?.code);
  if (!code) {
    return NextResponse.json({ error: "کد همگام‌سازی نامعتبر است." }, { status: 400 });
  }
  const data = record?.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return NextResponse.json({ error: "داده‌ی پشتیبان نامعتبر است." }, { status: 400 });
  }
  if (JSON.stringify(data).length > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: "حجم داده‌ی پشتیبان بیش از حد مجاز است." }, { status: 413 });
  }

  const db = getDb();
  if (!db) return dbUnavailable();

  try {
    const payload = data as Prisma.InputJsonValue;
    const saved = await db.backup.upsert({
      where: { code },
      create: { code, payload },
      update: { payload },
    });
    return NextResponse.json({ ok: true, updatedAt: saved.updatedAt.toISOString() });
  } catch (error) {
    console.error("Backup save failed:", error);
    return NextResponse.json({ error: "ذخیره‌ی پشتیبان روی سرور ناموفق بود." }, { status: 500 });
  }
}
