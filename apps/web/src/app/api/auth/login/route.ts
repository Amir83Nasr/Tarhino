import { type NextRequest, NextResponse } from "next/server";

import {
  createSessionToken,
  getAuthConfig,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  verifyConfiguredPassword,
} from "@/lib/auth";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000;

interface AttemptState {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  tarhinoLoginAttempts?: Map<string, AttemptState>;
};

function attempts(): Map<string, AttemptState> {
  globalForRateLimit.tarhinoLoginAttempts ??= new Map();
  return globalForRateLimit.tarhinoLoginAttempts;
}

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: NextRequest) {
  const key = clientKey(request);
  const now = Date.now();
  const store = attempts();
  const current = store.get(key);
  if (current && current.resetAt > now && current.count >= MAX_ATTEMPTS) {
    return NextResponse.json(
      { error: "تلاش‌های ناموفق زیاد بود؛ چند دقیقه‌ی دیگر دوباره امتحان کنید." },
      { status: 429 },
    );
  }

  let password: unknown;
  try {
    const body = (await request.json()) as { password?: unknown } | null;
    password = body?.password;
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const config = await getAuthConfig();
  if ((!config.password && !config.passwordHash) || !config.secret) {
    console.error("Login is not configured: set APP_PASSWORD (or APP_PASSWORD_HASH).");
    return NextResponse.json(
      { error: "ورود هنوز پیکربندی نشده است. با مدیر سرور تماس بگیرید." },
      { status: 503 },
    );
  }

  const valid =
    typeof password === "string" &&
    password.length > 0 &&
    (await verifyConfiguredPassword(password, config));

  if (!valid) {
    const nextState =
      current && current.resetAt > now
        ? { count: current.count + 1, resetAt: current.resetAt }
        : { count: 1, resetAt: now + WINDOW_MS };
    store.set(key, nextState);
    return NextResponse.json({ error: "رمز عبور نادرست است." }, { status: 401 });
  }

  store.delete(key);
  const token = await createSessionToken(config.secret, SESSION_TTL_SECONDS, now);
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:" || process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}
