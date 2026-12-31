# Architecture Overview

> Back to [Documentation Index](./README.md) | [AGENTS.md](../AGENTS.md)

## Monorepo Layout

Tarhino uses **Bun workspaces** orchestrated by **Turborepo** (`turbo.json`).

| Workspace           | Package Name            | Purpose                                                               |
| ------------------- | ----------------------- | --------------------------------------------------------------------- |
| `apps/web`          | `@tarhino/web`          | Next.js app: hub, کلاس معلم, برنامه‌ریز, کتابخانه, login, APIs (Bun)  |
| `apps/shahre-riazi` | `@tarhino/shahre-riazi` | Shahr Riyazi math game (React SPA + Bun static server / GitHub Pages) |
| `packages/db`       | `@tarhino/db`           | Prisma 7 schema, migrations, and `@prisma/adapter-pg` client          |
| `packages/shared`   | `@tarhino/shared`       | Shared TypeScript types and helpers                                   |
| `packages/ui`       | `@tarhino/ui`           | Shared design system: fonts, tokens, theme, components, `Logo`        |

## Task Dependency Graph (`turbo.json`)

- `db:generate` runs before `build`, `dev`, `typecheck`, and `test` across dependent workspaces (`^db:generate`).
- `build` runs upstream package builds first (`^build`).
- `dev` runs persistently without caching for `apps/web` (Next.js on `:3000`) and `apps/shahre-riazi` (`:3002`).

## Web App (`apps/web`)

- Next.js App Router hosting all user-facing tools on one domain/origin:
  - `/` — hub cards rendered from `src/features/hub/projects.ts`; when unauthenticated it shows the login form, otherwise the cards link to in-app paths `/class`, `/planner`, `/library`, and the external game URL (`SHAHRE_RIAZI_URL`). Legacy `TEACHER_*_URL` env vars are ignored for internal apps.
  - `/class` — «کلاس معلم» (`src/features/mom-teacher/app.tsx`): four tabs (students, attendance, descriptive evaluation, printable report card).
  - `/planner` — «برنامه‌ریز معلم» (`src/features/mom-teacher/planner-app.tsx`): Jalali calendar/tasks, weekly class schedule, 15-minute lesson plans.
  - `/library` — «کتابخانه معلم» (`src/features/library/library-view.tsx` + `public/library/app.js`): upload, search/filter, in-page preview, rename, delete, download. Availability is decided at runtime by `isLibraryEnabled()` in `src/lib/features.ts`: always enabled outside production, and in production enabled only when `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY` are set. Otherwise the hub shows the card disabled with a reason, `/library` redirects to the hub, and `/api/files/*` + `/files/*` return 404.
  - `/login` — redirects to `/` (the login form lives on the hub).
- The app is the only installable PWA: `public/manifest.webmanifest`, `public/sw.js`, `public/icons/*`, and `public/favicon.ico`. The service worker only caches static assets and never `/api/*` or `/files/*`.
- Shared design system assets come from `@tarhino/ui` (fonts via `next/font/local`, tokens/components via `@tarhino/ui/globals.css`).

## Authentication (`src/lib/auth.ts`, `src/proxy.ts`, `/api/auth/*`)

- Single shared password: `APP_PASSWORD` (plain env var, constant-time compared) or legacy `APP_PASSWORD_HASH` (PBKDF2-SHA256, 210k iterations) verified in `/api/auth/login`; failures are rate-limited in memory (5 attempts / 10 min per IP). The login form is part of the hub (`/`); the session cookie then unlocks all sections with no per-section login.
- Successful login sets an HMAC-SHA256-signed `HttpOnly` cookie (`tarhino_session`, 30 days, `SameSite=Lax`, `Secure` in production).
- `src/proxy.ts` (Next.js 16 proxy convention) checks the cookie for every protected page and API route; unauthenticated API calls get `401 JSON`, pages redirect to `/?next=…` (hub login).
- Public paths: `/`, `/login`, `/api/auth/login`, PWA assets (`manifest.webmanifest`, `sw.js`, `favicon.ico`, `/icons/*`), and Next static assets (`/_next/*`). Library blobs are served through the protected `/files/[id]` route.

## Teacher Panel Data

- PostgreSQL is the single source of truth: the `teacher_data` table holds one row (`id = 1`) with the whole `AppData` JSON (`payload`), a monotonically increasing `version`, and `updatedAt`. `/class` and `/planner` share it, so every device sees the same data. No accounts, OTP, or third-party cloud.
- API (`/api/teacher-data`): `GET` returns `{ data, version, updatedAt }` (`data: null, version: 0` before the first save); `PUT` takes `{ baseVersion, data }`, sanitizes with `sanitizeAppData`, enforces ≤ 2MB, and bumps `version` only when `baseVersion` matches. A stale version returns `409` with the latest `{ data, version, updatedAt }`.
- Client (`use-app-data.ts` + `teacher-data.ts`): loads on mount, applies `update(updater)` optimistically, debounces `PUT` (500ms), rebases queued updaters onto the server document on `409` and retries, surfaces save errors with retry, and refreshes from the server on focus/visibility change and every 20s when idle. A one-time migration uploads legacy `localStorage` data (`tarhino.mom-teacher.v1`) and removes the key.
- Domain logic stays pure and unit-tested: `data.ts`, `holidays.ts`, `lesson-plan.ts`, `teacher-data.ts`.

## Teacher Library & Object Storage

- Metadata lives in PostgreSQL (`library_files`: `id`, `name`, `mime`, `size`, `kind`, `storageKey`, `createdAt`); blobs live in S3-compatible object storage (`library/<uuid>`). When `S3_*` env vars are absent (local dev), a filesystem fallback stores blobs under `<repo>/data/library/<uuid>` (`LOCAL_STORAGE_DIR`, default `data`, git-ignored); uploads go to `/api/files/upload?id=…` and `/files/[id]` streams from disk with byte-range support.
- Upload flow: browser `POST /api/files/presign` with `{ name, mime, size }` → server validates size/type, creates the metadata row, and returns a short-lived presigned `PUT` URL → browser uploads the file directly to S3 (progress via XHR) → on failure the client deletes the metadata row.
- `GET /api/files` lists metadata; `PATCH /api/files/:id` renames; `DELETE /api/files/:id` deletes the object (presigned `DELETE`) and metadata; `GET|HEAD /files/:id` validates the row and redirects (`307`) to a presigned `GET` URL (with `response-content-disposition` when `?download=1`) so S3 handles byte-range media streaming.
- S3 requests are signed with SigV4 (`src/lib/s3.ts`) using Node/browser-agnostic crypto primitives already in the repo — no AWS SDK dependency. Config comes from `S3_*` env vars; when missing, the local `data/` fallback is used.

## Shahr Riyazi Game (`apps/shahre-riazi`)

- Standalone React 19 SPA (`src/client/`) built by `src/build-client.ts` into a self-contained `dist/client/` (relative asset paths), served by a Bun static server (`src/server.ts`) with byte-range support for background audio.
- Clean query-based routes defined in `src/routes.ts` and `src/client/state/routes.ts`: hub at `/?grade=…&subject=…` and worlds at `/world/?world=…`; legacy `index.html` / `world.html` routes redirect to canonical URLs.
- Deployable statically to GitHub Pages (`.github/workflows/deploy-game.yml`) or by running the Bun server. Progress is stored in browser `localStorage` (public, no login).

## Database (`packages/db`)

Prisma 7 separates schema definition from connection configuration:

- `packages/db/prisma/schema.prisma` defines `SystemSetting`, `Backup`, and `LibraryFile` with the `prisma-client-js` generator (`src/generated/prisma`).
- `packages/db/prisma.config.ts` loads `.env` and provides `datasource.url`.
- `packages/db/src/index.ts` initializes `PrismaClient` using `PrismaPg` (`@prisma/adapter-pg`); `apps/web/src/lib/db.ts` lazily returns the shared client and `null` when `DATABASE_URL` is unset.
- Local development runs **PostgreSQL 19** via `compose.yaml` (`make db-up`); the schema sticks to standard PostgreSQL features so any 19.x server works.
