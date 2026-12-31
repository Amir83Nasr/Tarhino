# شهر ریاضی

بازی آموزشی ریاضی با ماجراجویی و شخصیت همراه میلو؛ یک اپلیکیشن مستقل React 19 که با Bun بیلد و سرو می‌شود.

## اجرا در مونوریپو

از ریشه‌ی پروژه:

```bash
bun run dev:game
# یا: make dev-game
```

سپس <http://localhost:3002> را باز کنید. این اپ به‌صورت پیش‌فرض در پورت `3002` اجرا می‌شود (`GAME_PORT`).

`dev` ابتدا کلاینت را در `dist/client/` بیلد می‌کند و سپس سرور را با `bun --watch` اجرا می‌کند. بعد از تغییر فایل‌های `src/client/`، دستور `bun run --filter @tarhino/shahre-riazi build:client` را اجرا کنید یا سرور را دوباره راه‌اندازی کنید.

## بیلد و اجرای تولیدی

```bash
bun run --filter @tarhino/shahre-riazi build
bun run --filter @tarhino/shahre-riazi start
```

خروجی بیلد یک پوشه‌ی خودکفای `dist/client/` است:

- `dist/client/index.html` و `dist/client/world.html` — پوسته‌ی HTML اپ (هر دو مسیرها را پوشش می‌دهند)
- `dist/client/app.js` — باندل React (با Bun bundler)
- `dist/client/styles.css` — استایل‌های باندل‌شده و مینیفای‌شده
- `dist/client/manifest.webmanifest`، `dist/client/favicon.ico` و `dist/client/icons/*` — فایل‌های PWA و آیکون‌های نصب بازی
- `dist/client/assets/audio/bgm.mp3` — آهنگ پس‌زمینه‌ی اصلی (`Jaunty Gumption`)
- `dist/client/assets/audio/bgm-speed.mp3` — آهنگ پس‌زمینه‌ی چالش سرعت (`Pixelland`)

`dist/server.js` همان `dist/client/` را با پشتیبانی از درخواست‌های Range برای صدا سرو می‌کند (`GAME_CLIENT_DIR` این مسیر را بازنویسی می‌کند).

### استقرار استاتیک

کل `dist/client/` را می‌توان مستقیم روی هر هاست استاتیک (مثل GitHub Pages) منتشر کرد؛ مسیرهای دارایی‌ها نسبی هستند و `world.html` برای مسیرهای `?world=` ساخته می‌شود. نسخه‌ی آنلاین فعلی:
<https://naji78nasrollahi.github.io/shahre-riazi/>

## ساختار

- `src/client/index.html` — پوسته‌ی HTML و بوت‌استرپ تم ذخیره‌شده
- `src/client/main.tsx` و `src/client/App.tsx` — نقطه‌ی ورود و پوسته‌ی اپ
- `src/client/components/` — کامپوننت‌های React: هاب، منوی سرزمین، بازی، صورت سوال، مرحله‌ی تصویری، انتخاب دوست
- `src/client/game/` — منطق خالص و تست‌شده: سرزمین‌ها و بخش‌ها، تولید سوال‌ها، همراه‌ها و تم‌ها، موتور صدا، فرمت فارسی، ذخیره‌سازی و کانفتی
- `src/client/state/` — کانتکست پیشرفت/همراه/آهنگ و روتر سبک کلاینت (`/` ↔ `world.html?world=...`)
- `src/client/styles.css` — استایل‌ها
- `src/client/assets/audio/` — آهنگ پس‌زمینه‌ی بازی
- `src/build-client.ts` — بیلد کلاینت با `Bun.build`
- `src/server.ts` — سرور Bun برای سرو `dist/client` با پشتیبانی Range و مسیرهای صفحه

## داده‌ها و ذخیره‌سازی

همه‌ی پیشرفت و تنظیمات فقط در `localStorage` مرورگر ذخیره می‌شوند (`zd_stars`، `zd_speed`، `zd_companion`، `zd_music`) و بین هاب و سرزمین‌ها مشترک‌اند؛ هیچ سرور یا سرویس ابری لازم نیست.

## اعتبارها

- آهنگ‌های پس‌زمینه: «Jaunty Gumption» (اصلی) و «Pixelland» (چالش سرعت) از Kevin MacLeod (<https://incompetech.com>) — تحت مجوز
  [Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).

## انتشار روی GitHub Pages

گردش‌کار [`.github/workflows/deploy-game.yml`](../../.github/workflows/deploy-game.yml) با هر push روی `main` خروجی `dist/client` را روی GitHub Pages منتشر می‌کند (در Settings → Pages، Source را روی GitHub Actions بگذارید). آدرس نهایی را در متغیر `SHAHRE_RIAZI_URL` اپ وب قرار دهید تا کارت «شهر ریاضی» در هاب به آن لینک شود.
