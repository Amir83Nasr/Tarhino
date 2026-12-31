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
    <main className="relative flex min-h-dvh items-center justify-center overflow-x-clip px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div aria-hidden="true" className="bg-grid-pattern pointer-events-none absolute inset-0" />
      <div className="relative w-full max-w-sm">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col items-center gap-1 text-center">
            <h1 className="text-2xl font-bold">ورود به طرحینو</h1>
            <p className="text-muted-foreground text-sm text-balance">
              برای ورود به هاب طرحینو و دسترسی به کلاس معلم، برنامه‌ریز و کتابخانه رمز عبور را وارد
              کن.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2">
            <label htmlFor="login-password" className="text-sm font-medium">
              رمز عبور
            </label>
            <div className="relative">
              <Input
                id="login-password"
                type={visible ? "text" : "password"}
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                autoFocus
                required
                className="bg-background pr-12 text-left md:pr-10"
              />
              <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                aria-label={visible ? "پنهان کردن رمز" : "نمایش رمز"}
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute top-1/2 right-0.5 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl outline-none focus-visible:ring-2 md:right-1 md:size-8"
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
            <p role="alert" className="text-destructive text-sm font-normal">
              {error}
            </p>
          ) : null}

          <div className="flex w-full flex-col gap-2">
            <Button
              type="submit"
              className="h-11 w-full"
              disabled={submitting || password.length === 0}
            >
              {submitting ? "در حال ورود…" : "ورود"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
