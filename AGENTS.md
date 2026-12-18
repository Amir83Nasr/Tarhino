# AGENTS.md — Tarhino Engineering & AI Agent Guide

This file provides essential project rules, architecture boundaries, and workflow instructions for AI coding agents and contributors working in the **Tarhino** monorepo.

> Detailed documentation lives in [`docs/`](./docs/README.md). Always keep `AGENTS.md` and `docs/` synchronized when architecture, conventions, or scripts change.

---

## 1. Tech Stack & Runtime

- **Package Manager, Task Runner, & Test Runner:** `bun` (`bun@1.4.5`)
- **Monorepo Orchestrator:** `turbo` (`turbo@2.11.14`)
- **Teacher Panel (`apps/teacher-panel`):** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, Tailwind CSS v4, `shadcn/ui` + `@base-ui/react`, `lucide-react` — «کلاس معلم» at `/` (چهار بخش دانش‌آموزان، حضور و غیاب، ارزشیابی، کارنامه) and «برنامه‌ریز معلم» at `/planner` (تقویم جلالی، برنامه‌ی هفتگی کلاس، طرح‌درس ۱۵ دقیقه‌ای), each a separate hub card with desktop tabs/mobile bottom nav, with shared local browser storage
- **Teacher Panel API (`apps/teacher-panel-api`):** NestJS `12.6.3` running on Bun
- **Shahr Riyazi Game (`apps/shahre-riazi`):** Standalone static game (HTML/CSS/JS) served by a Bun static server on port `3002`
- **Project Hub (`apps/hub`):** Bun hub page linking to each project via env-configured URLs (`TEACHER_PANEL_URL`, `SHAHRE_RIAZI_URL`, `TEACHER_LIBRARY_URL`); the only installable PWA (manifest, service worker, icons, and favicon live here)
- **Teacher Library (`apps/library`):** Standalone Bun app for uploading, keeping, previewing, and downloading videos, exam PDFs, and class files, served on port `3003`
- **Database (`packages/db`):** PostgreSQL 19 + Prisma `7.10.1` (`prisma.config.ts` + `@prisma/adapter-pg`)
- **Shared Contracts (`packages/shared`):** Shared TypeScript types, API response envelopes, and helpers
- **Shared UI & Design System (`packages/ui`):** `@tarhino/ui` — IRANYekanX fonts, OKLCH design tokens (`globals.css`), shadcn/base-ui primitives, layout/feedback/Persian components, theme scripts, and the Tarhino `Logo`; consumed by `apps/teacher-panel` and `apps/hub`
- **Formatter, Typechecker, & Test Runner:** Built-in Bun tools (`bun fmt`, `bun check`, `bun test`) configured via `bunfig.toml`
- **Git Hooks:** Lefthook (`lefthook.yml`) — pre-commit (`bun fmt --staged`), pre-push (`format:check`, `typecheck`, `test`)

---

## 2. Repository Structure

```text
Tarhino/
├── apps/
│   ├── teacher-panel-api/  # NestJS 12 backend for the teacher panel (@tarhino/teacher-panel-api)
│   ├── hub/            # Project hub linking to apps by URL (@tarhino/hub)
│   ├── library/        # Teacher file library: uploads, preview, downloads (@tarhino/library)
│   ├── shahre-riazi/   # Shahr Riyazi math game (@tarhino/shahre-riazi)
│   └── teacher-panel/  # Next.js 16.5 teacher panel frontend (@tarhino/teacher-panel)
├── packages/
│   ├── db/             # Prisma 7 schema, migrations, and client (@tarhino/db)
│   ├── shared/         # Shared DTO types and helpers (@tarhino/shared)
│   └── ui/             # Shared design system: fonts, tokens, components (@tarhino/ui)
├── docs/               # Project documentation (linked from AGENTS.md)
├── .github/workflows/  # CI/CD workflows
├── compose.yaml        # Local PostgreSQL 19 service for development
├── bunfig.toml         # Bun runtime, test, and native formatter ([fmt]) config
├── lefthook.yml        # Git hook definitions
├── Makefile            # Developer shortcut commands
└── turbo.json          # Turborepo task graph
```

---

## 3. Core Engineering Conventions

1. **Always use Bun (`bun` / `bunx`)** — use Bun's built-in tooling (`bun fmt`, `bun check`, `bun test`, `bun build`) and never introduce `npm`, `yarn`, `pnpm`, or external formatter/linter configs unless explicitly requested.
2. **Keep shared contracts in `@tarhino/shared`** — API response types and shared interfaces belong in `packages/shared`, imported by both `apps/teacher-panel-api` and `apps/teacher-panel`.
3. **Keep database access in `@tarhino/db`** — all Prisma models go in `packages/db/prisma/schema.prisma`. After any schema edit, run `bun run db:generate` before typechecking or building.
4. **UI & Design System Rules (`@tarhino/ui`):**
   - **Shared design system first:** tokens, fonts, primitives, theme, `Logo`, and Persian helpers live in `packages/ui` and are imported by every app (`@tarhino/ui/...`). Never fork design tokens, components, fonts, or Persian formatting into an individual app. New apps must consume `@tarhino/ui/globals.css` (or `@tarhino/ui/compiled.css` for non-Next Bun apps).
   - **Mobile-first is mandatory:** design for small touch viewports first (`100dvh`, `viewportFit: "cover"`, `pt-safe`/`pb-safe`, 44px touch targets enforced globally under `md`, `Sheet` drawer navigation, bottom `Drawer` for mobile dialogs), then enhance progressively for `md:`/`lg:` screens.
   - **RTL & Persian-first:** root layout is `lang="fa" dir="rtl"`; use logical utilities (`ms-`/`me-`/`ps-`/`pe-`/`start-`/`end-`) and proper Persian orthography (ZWNJ `U+200C`, `ی`/`ک`, no standalone hamza). Never put a hamza on `ه` (`U+0654` after `ه`, e.g. `کارنامهٔ`); write `ه‌ی` instead (`کارنامه‌ی`, `برنامه‌ی`, `درباره‌ی`). Format numbers/dates/currency only via `packages/ui/src/lib/` helpers and `<Price />`/`<TomanGlyph />` (IRANYekanX Toman ligature).
   - **Chaharsooq design language:** preserve the neutral OKLCH light/dark tokens in `packages/ui/src/styles/globals.css` (stepped dark elevation, `rounded-2xl` controls, hairline borders, grid pattern) and the mobile glass/overlay header + offcanvas sidebar patterns.
   - **Use `shadcn/ui` (`base-vega`) + `@base-ui/react`:** add new UI primitives to `packages/ui/src/components/primitives/` via `bunx shadcn add <component>` from `apps/teacher-panel` (aliases point at `@tarhino/ui`); share overlays through `dialog`/`sheet`/`drawer`/`responsive-dialog` primitives, never per-feature overrides. Icons use `lucide-react` only.
   - **Custom Font:** **IRANYekanX** lives in `packages/ui/fonts/iran-yekan-x/`. Next apps load it via `next/font/local` (`--font-sans`); Bun-rendered apps serve `/fonts/*` from the package and use the shared `@font-face` rules under the internal family `Tarhino Sans` (kept distinct from next/font's `iranYekanX` to avoid case-insensitive family collision). Do not substitute another Persian font.
   - **Theme & logo:** use `ThemeProvider`/`ThemeToggle` (Next apps) or the shared `THEME_BOOTSTRAP_SCRIPT`/`THEME_TOGGLE_SCRIPT` (non-Next apps), and the shared `<Logo />` component; do not reimplement theme or brand markup per app.
5. **NestJS Backend Rules (`apps/teacher-panel-api`):**
   - Keep modules domain-scoped under `apps/teacher-panel-api/src/<module>/`.
   - Validate inputs with `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`) and return errors through `GlobalExceptionFilter` (`ApiErrorResponse`).
   - Do not modify `experimentalDecorators` or `emitDecoratorMetadata` in `apps/teacher-panel-api/tsconfig.json`.
6. **Offline-First «کلاس معلم» و «برنامه‌ریز معلم» (`apps/teacher-panel`):**
   - All user data lives in the browser (`localStorage` key `tarhino.mom-teacher.v1`, kept for backward compatibility with existing devices) behind `src/features/mom-teacher/storage.ts`; the `/` and `/planner` apps share it. Never require accounts, phone numbers/OTP, or external cloud services for student data. JSON backup export/import is the only sync path.
   - Keep the app's `src/app/print.css` for report-card and lesson-plan printing.
   - PWA assets and branding belong to `apps/hub` only (`public/manifest.webmanifest`, `public/sw.js`, `public/favicon.ico`, `public/icons/*`, installed name `Tarhino`). Do not add manifests, service workers, favicons, or PWA icons to other apps.
   - Feature code lives under `src/features/mom-teacher/`; domain helpers (`data.ts`, `holidays.ts`, `lesson-plan.ts`) stay pure and unit-tested, and UI reuses the shared Jalali/Persian helpers from `@tarhino/ui/lib/*`.
7. **Documentation Naming:** Markdown documentation filenames must be UPPERCASE (e.g. `README.md`, `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`), and links must be updated to match.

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
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Monorepo, API, and database architecture
- [`docs/DESIGN-SYSTEM.md`](./docs/DESIGN-SYSTEM.md) — IRANYekanX, RTL/mobile-first layout, OKLCH tokens, Base UI/shadcn primitives & Persian formatting
- [`docs/DEVELOPMENT.md`](./docs/DEVELOPMENT.md) — Local setup, Bun, Makefile, Prisma, and Lefthook
- [`docs/CI-CD.md`](./docs/CI-CD.md) — GitHub Actions CI & git hooks
