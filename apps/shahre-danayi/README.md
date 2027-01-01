# شهر دانایی

بازی آموزشی چندپایه و چنددرس (ریاضی اول و سوم، فارسی اول و سوم ابتدایی ایران) با ماجراجویی و شخصیت همراه میلو؛ یک اپلیکیشن مستقل React 19 که با Bun بیلد و سرو می‌شود.

## اجرا در مونوریپو

از ریشه‌ی پروژه:

```bash
bun run dev:game
# یا: make dev-game
```

سپس <http://localhost:3002> را باز کنید. این اپ به‌صورت پیش‌فرض در پورت `3002` اجرا می‌شود (`GAME_PORT`).

## بیلد و اجرای تولیدی

```bash
bun run --filter @tarhino/shahre-danayi build
bun run --filter @tarhino/shahre-danayi start
```

## مسیرها

- هاب (انتخاب پایه و درس): `/` با پارامترهای `?grade=...&subject=...`، مثلاً `/?grade=1&subject=farsi`
- سرزمین‌ها: `/world/?world=...&grade=...`
- مسیرهای قدیمی `index.html` و `world.html` به مسیرهای تمیز بالا هدایت می‌شوند.

## انتخاب مستقیم پایه و درس

- ریاضی اول: `/?grade=1&subject=math`
- فارسی اول: `/?grade=1&subject=farsi`
- ریاضی سوم: `/?grade=3&subject=math`
- فارسی سوم: `/?grade=3&subject=farsi`

## داده‌ها و ذخیره‌سازی

همه‌ی پیشرفت و تنظیمات فقط در `localStorage` مرورگر ذخیره می‌شوند (`zd_stars`، `zd_speed`، `zd_companion`، `zd_music`، `zd_grade`، `zd_subject`، `zd_difficulty`، `zd_typing`) و بین همه‌ی درس‌ها و پایه‌ها مشترک‌اند.
