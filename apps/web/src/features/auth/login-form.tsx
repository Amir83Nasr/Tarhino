"use client";

import { Button } from "@tarhino/ui/primitives/button";
import { Input } from "@tarhino/ui/primitives/input";
import { Eye, EyeOff } from "lucide-react";
import { type FormEvent, useState } from "react";

function safeNextPath(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export function LoginForm({ next }: { next?: string }) {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || password.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        let message = "ورود ناموفق بود.";
        try {
          const body = (await response.json()) as { error?: unknown };
          if (typeof body.error === "string") message = body.error;
        } catch {
          // ignore non-JSON responses
        }
        setError(message);
        return;
      }
      window.location.assign(safeNextPath(next));
    } catch {
      setError("خطا در ارتباط با سرور.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-x-clip px-5 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6">
      <div aria-hidden="true" className="bg-grid-pattern pointer-events-none absolute inset-0" />
      <div className="relative w-full max-w-sm">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5 text-center">
            <h1 className="text-xl font-bold tracking-tight">ورود به طرحینو</h1>
            <p className="text-muted-foreground text-xs leading-6 text-balance">
              برای ورود به هاب طرحینو و دسترسی به کلاس معلم، برنامه‌ریز و کتابخانه رمز عبور را وارد
              کن.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="text-muted-foreground text-xs">
              رمز عبور
            </label>
            <div className="relative">
              <Input
                id="login-password"
                type={visible ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                autoFocus
                required
                className="pe-11"
              />
              <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                aria-label={visible ? "پنهان کردن رمز" : "نمایش رمز"}
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute end-1 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl outline-none focus-visible:ring-2"
              >
                {visible ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="border-destructive/40 bg-destructive/10 text-destructive rounded-xl border px-3 py-2 text-xs leading-6"
            >
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting || password.length === 0}
          >
            {submitting ? "در حال ورود…" : "ورود"}
          </Button>
        </form>
      </div>
    </main>
  );
}
