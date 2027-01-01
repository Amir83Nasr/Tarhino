# AGENTS.md — Tarhino Engineering & AI Agent Guide

This file provides essential project rules, architecture boundaries, and workflow instructions for AI coding agents and contributors working in the **Tarhino** monorepo.

> Detailed documentation lives in [`docs/`](./docs/README.md). Always keep `AGENTS.md` and `docs/` synchronized when architecture, conventions, or scripts change.

---

## 1. Tech Stack & Runtime

- **Package Manager, Task Runner, & Test Runner:** `bun` (`bun@1.5.0`)
- **Monorepo Orchestrator:** `turbo` (`turbo@2.11.14`)
- **Web App (`apps/web`):** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, Tailwind CSS v4, `shadcn/ui` + `@base-ui/react`, `lucide-react` — one deployment hosting:
  - `/` — «هاب طرحینو» (project cards; the only installable PWA, assets in `apps/web/public/`)
  - `/class` — «کلاس معلم» (چهار بخش دانش‌آموزان، حضور و غیاب، ارزشیابی، کارنامه)
  - `/planner` — «برنامه‌ریز معلم» (تقویم جلالی، برنامه‌ی هفتگی کلاس، طرح‌درس ۱۵ دقیقه‌ای)
  - `/library` — «کتابخانه معلم» (آپلود، پیش‌نمایش و دانلود ویدیو/PDF/فایل کلاس؛ فایل‌ها در S3)
  - `/` — وقتی وارد نشده باشی فرم ورود را نشان می‌دهد؛ ورود با یک رمز عبور مشترک (کوکی امضاشده‌ی HttpOnly) و همه‌ی بخش‌ها و APIها پشت `src/proxy.ts` محافظت می‌شوند (بدون ورود جداگانه برای هر بخش). اپ روی پورت `3000` اجرا می‌شود
  - `/api/*` — Route Handlers (داده‌ی معلم و API کتابخانه)
- **Shahr Danayi Game (`apps/shahre-danayi`):** Standalone React 19 SPA («شهر دانایی» — multi-grade, multi-subject math & Persian game) bundled by Bun (`src/client/`, built to `dist/client/`) and served by a Bun server (`src/server.ts`) on port `3002`; the built client is also directly deployable to any static host (GitHub Pages via `.github/workflows/deploy-game.yml`)
- **Database (`packages/db`):** PostgreSQL 19 + Prisma `7.10.1` (`prisma.config.ts` + `@prisma/adapter-pg`) — stores `teacher_data` (teacher panel document) and `library_files` metadata
- **Object Storage:** S3-compatible (e.g. Hamravesh Object Storage) for teacher library blobs, accessed with SigV4 presigned URLs (`apps/web/src/lib/s3.ts`); no `@aws-sdk` dependency
- **Shared Contracts (`packages/shared`):** Shared TypeScript types and helpers
- **Shared UI & Design System (`packages/ui`):** `@tarhino/ui` — IRANYekanX fonts, OKLCH design tokens (`globals.css`), shadcn/base-ui primitives, layout/feedback/Persian components, theme scripts, and the Tarhino `Logo`
- **Formatter, Typechecker, & Test Runner:** Built-in Bun tools (`bun fmt`, `bun check`, `bun test`) configured via `bunfig.toml`
- **Git Hooks:** Lefthook (`lefthook.yml`) — pre-commit (`bun fmt --staged`), pre-push (`format:check`, `typecheck`, `test`)

---

## 2. Repository Structure

```text
Tarhino/
├── apps/
│   ├── web/            # Next.js app: hub, class, planner, library, auth, APIs (@tarhino/web)
│   └── shahre-danayi/  # Shahr Danayi game: math & Persian (@tarhino/shahre-danayi)
├── packages/
│   ├── db/             # Prisma 7 schema, migrations, and client (@tarhino/db)
│   ├── shared/         # Shared TypeScript types and helpers (@tarhino/shared)
│   └── ui/             # Shared design system: fonts, tokens, components (@tarhino/ui)
├── docs/               # Project documentation (linked from AGENTS.md)
├── .github/workflows/  # CI (ci.yml) and game Pages deployment (deploy-game.yml)
├── compose.yaml        # Local PostgreSQL 19 service for development
├── Dockerfile          # Production image for apps/web (Hamravesh Darkube / any Docker host)
├── bunfig.toml         # Bun runtime, test, and native formatter ([fmt]) config
├── lefthook.yml        # Git hook definitions
├── Makefile            # Developer shortcut commands
└── turbo.json          # Turborepo task graph
```

---

## 3. Core Engineering Conventions

1. **Always use Bun (`bun` / `bunx`)** — use Bun's built-in tooling (`bun fmt`, `bun check`, `bun test`, `bun build`) and never introduce `npm`, `yarn`, `pnpm`, or external formatter/linter configs unless explicitly requested.
2. **Keep shared contracts in `@tarhino/shared`** when a type is used by more than one app or package.
3. **Keep database access in `@tarhino/db`** — all Prisma models go in `packages/db/prisma/schema.prisma`. After any schema edit, run `bun run db:generate` before typechecking or building. Route handlers access the client lazily through `apps/web/src/lib/db.ts` (never at build time).
4. **UI & Design System Rules (`@tarhino/ui`):**
   - **Shared design system first:** tokens, fonts, primitives, theme, `Logo`, and Persian helpers live in `packages/ui` and are imported by every app (`@tarhino/ui/...`). Never fork design tokens, components, fonts, or Persian formatting into an individual app.
   - **Mobile-first is mandatory:** design for small touch viewports first (`100dvh`, `viewportFit: "cover"`, `pt-safe`/`pb-safe`, 44px touch targets enforced globally under `md`, `Sheet` drawer navigation, bottom `Drawer` for mobile dialogs), then enhance progressively for `md:`/`lg:` screens.
   - **RTL & Persian-first:** root layout is `lang="fa" dir="rtl"`; use logical utilities (`ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-`) and proper Persian orthography (ZWNJ `U+200C`, `ی`/`ک`, no standalone hamza). Never put a hamza on `ه` (`U+0654` after `ه`, e.g. `کارنامهٔ`); write `ه‌ی` instead (`کارنامه‌ی`, `برنامه‌ی`, `درباره‌ی`). Format numbers/dates/currency only via `packages/ui/src/lib/` helpers and `<Price />`/`<TomanGlyph />` (IRANYekanX Toman ligature).
   - **Mixed Persian & math/LTR bidi rule:** never let a `direction: ltr` container wrap Persian prose (e.g., if a shared `.question` style uses `direction: ltr` for equations like `5 × 7 = ?`, text-question variants such as `.question.question-text` must explicitly reset `direction: rtl; unicode-bidi: isolate;` and use normal inline flow rather than `flex` so sentences like «بعد از عدد ۱ چه عددی است؟» never reverse). Isolate only embedded math expressions, operators, times, or Latin tokens with `dir="ltr"` (or `<bdi dir="ltr">`). Always verify mixed-bidi strings visually in RTL before finishing.
   - **Card badge stacking, corner placement & adjacent box spacing:** never let a blanket child rule (e.g., `.mode > * { position: relative; z-index: 1; }`) apply to absolutely positioned corner badges — exclude them (e.g., `:not(.mode-step-num)`), give badges an explicit higher `z-index` (e.g., `z-index: 2`) and `pointer-events: none`, and anchor them in the free opposite corner (`inset-inline-end`) so they never sit under/over card icons (and add `padding-inline-end` on compact horizontal mobile titles). Never place `inline-block`/`inline-flex` metadata boxes or pill bars directly adjacent in a block container without a layout break or flex `gap` (prefer block-level `display: flex; width: fit-content; max-width: 100%; margin-inline: auto;` so bars like `.world-menu-pacing` never glue to `.game-label`), and explicitly set `display: flex; flex-direction: column; justify-content: flex-start;` on `<button>` cards whose content should align uniformly from the top on desktop.
   - **Chaharsooq design language:** preserve the neutral OKLCH light/dark tokens in `packages/ui/src/styles/globals.css` (stepped dark elevation, `rounded-2xl` controls, hairline borders, grid pattern) and the mobile glass/overlay header + offcanvas sidebar patterns.
   - **Use `shadcn/ui` (`base-vega`) + `@base-ui/react`:** add new UI primitives to `packages/ui/src/components/primitives/` via `bunx shadcn add <component>` from `apps/web` (aliases point at `@tarhino/ui`); share overlays through `dialog`/`sheet`/`drawer`/`responsive-dialog` primitives, never per-feature overrides. Icons use `lucide-react` only.
   - **Custom Font:** **IRANYekanX** lives in `packages/ui/fonts/iran-yekan-x/`. The Next app loads it via `next/font/local` (`--font-sans`). Do not substitute another Persian font.
   - **Theme & logo:** use `ThemeProvider`/`ThemeToggle` and the shared `<Logo />` component; do not reimplement theme or brand markup per app.
5. **Auth & Security (`apps/web`):**
   - Login is a single shared password set as plain text in `APP_PASSWORD` (preferred); `APP_PASSWORD_HASH` (PBKDF2, generated with `bun run --filter @tarhino/web auth:hash "<password>"`) remains supported as a legacy fallback. `AUTH_SECRET` signs session cookies and is derived from the password when unset. Never hardcode or commit passwords or secrets.
   - Sessions are HMAC-signed `HttpOnly` cookies (`lib/auth.ts`, Web Crypto only). `src/proxy.ts` (Next 16 proxy) protects every protected page and API route except `isPublicPath` entries (`/`, `/login`, `/api/auth/login`, PWA assets); unauthenticated pages redirect to the hub `/` which renders the login form. New public routes must be added there deliberately.
   - Public PWA files and fonts are served without auth; never expose user data there.
6. **«کلاس معلم» و «برنامه‌ریز معلم» (`apps/web/src/features/mom-teacher`):**
   - PostgreSQL is the single source of truth: one JSON document in `teacher_data` (`id = 1`, `payload`, `version`), shared by `/class` and `/planner` and across all devices. No accounts, phone numbers/OTP, or third-party cloud services.
   - `use-app-data.ts` loads via `GET /api/teacher-data`, applies changes optimistically, debounces `PUT /api/teacher-data` with `baseVersion`, rebases queued updaters on `409` conflicts, and refreshes on focus/visibility/polling. On first load, legacy `localStorage` data (`tarhino.mom-teacher.v1`) is migrated once and the key removed.
   - Keep the app's `src/app/print.css` for report-card and lesson-plan printing.
   - PWA assets and branding for `apps/web` live in `apps/web/public/` (`manifest.webmanifest`, `sw.js`, `favicon.ico`, `icons/*`, installed name `Tarhino`). The service worker must never cache `/api/*` or `/files/*` responses. Standalone game `apps/shahre-danayi` keeps its own static manifest and icons (`src/client/public/`, copied to `dist/client/`) with relative paths for GitHub Pages.
   - Feature code lives under `src/features/`; domain helpers (`data.ts`, `holidays.ts`, `lesson-plan.ts`, `teacher-data.ts`, `library-file.ts`, `lib/auth.ts`, `lib/s3.ts`) stay pure and unit-tested, and UI reuses the shared Jalali/Persian helpers from `@tarhino/ui/lib/*`.
7. **Teacher Library (`apps/web/src/features/library`, `/library`):**
   - File metadata lives in PostgreSQL (`library_files`); blobs live in S3-compatible object storage. Browser uploads go directly to S3 with a short-lived presigned `PUT` URL (`/api/files/presign`), never through the Next.js server. When `S3_*` is unset in local dev, blobs are stored under `<repo>/data/library/<uuid>` with uploads to `/api/files/upload` and streaming from `/files/[id]`.
   - All object keys are generated server-side (`library/<uuid>`); never trust client-supplied keys or names (sanitize with `sanitizeName`).
8. **Documentation Naming:** Markdown documentation filenames must be UPPERCASE (e.g. `README.md`, `ARCHITECTURE.md`, `DEPLOYMENT.md`), and links must be updated to match.

---

## 4. Verification Checklist Before Finishing Any Task

Run these commands from the repository root (or via `make ci`):

1. `bun run db:generate` (if Prisma schema changed)
2. `bun run format:check` (`bun fmt --no-script --check`)
3. `bun run typecheck` (`bun check` across all workspaces)
4. `bun run test` (`bun test` across all workspaces)
5. `bun run build` (Full Turborepo production build)

---

## 5. Documentation Index

- [`docs/README.md`](./docs/README.md) — Documentation hub
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Monorepo, web app, API routes, and database architecture
- [`docs/DESIGN-SYSTEM.md`](./docs/DESIGN-SYSTEM.md) — IRANYekanX, RTL/mobile-first layout, OKLCH tokens, Base UI/shadcn primitives & Persian formatting
- [`docs/DEVELOPMENT.md`](./docs/DEVELOPMENT.md) — Local setup, Bun, Makefile, Prisma, and Lefthook
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — Hamravesh (Darkube + Postgres + S3) deployment, game on GitHub Pages, env vars
- [`docs/CI-CD.md`](./docs/CI-CD.md) — GitHub Actions CI & git hooks
