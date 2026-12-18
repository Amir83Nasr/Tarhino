# شهر ریاضی سوم

بازی آموزشی ریاضی سوم ابتدایی با ماجراجویی و شخصیت همراه میلو.

## اجرا در مونوریپو

از ریشه‌ی پروژه:

```bash
bun run dev:game
# یا: make dev-game
```

سپس <http://localhost:3002> را باز کنید. این اپ به‌صورت پیش‌فرض در پورت `3002` اجرا می‌شود (`GAME_PORT`).

## بیلد و اجرای تولیدی

```bash
bun run --filter @tarhino/shahre-riazi build
bun run --filter @tarhino/shahre-riazi start
```

فایل‌های استاتیک بازی در `public/` قرار دارند و می‌توان آن‌ها را مستقیم در هر هاست استاتیک (مثل GitHub Pages) هم منتشر کرد. نسخه‌ی آنلاین فعلی:
<https://naji78nasrollahi.github.io/shahre-riazi/>

## ساختار

- `public/index.html` — صفحه اصلی بازی
- `public/world.html` — شهر ریاضی
- `public/assets/css/` — استایل‌ها
- `public/assets/js/` — منطق بازی، صدا و شخصیت‌ها
- `public/assets/audio/` — آهنگ پس‌زمینه‌ی بازی
- `src/server.ts` — سرور استاتیک Bun با پشتیبانی از درخواست‌های Range برای صدا

## اعتبارها

- آهنگ پس‌زمینه: «Happy Alley» از Kevin MacLeod (<https://incompetech.com>) — تحت مجوز
  [Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).
