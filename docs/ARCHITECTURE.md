# Architecture Overview

> Back to [Documentation Index](./README.md) | [AGENTS.md](../AGENTS.md)

## Monorepo Layout

Tarhino uses **Bun workspaces** orchestrated by **Turborepo** (`turbo.json`).

| Workspace                | Package Name                 | Purpose                                                          |
| ------------------------ | ---------------------------- | ---------------------------------------------------------------- |
| `apps/teacher-panel`     | `@tarhino/teacher-panel`     | Next.js 16.5 teacher panel frontend (mobile-first, `shadcn/ui`)  |
| `apps/teacher-panel-api` | `@tarhino/teacher-panel-api` | NestJS 12 backend API for the teacher panel running on Bun       |
| `apps/hub`               | `@tarhino/hub`               | Bun hub page linking to independently deployed apps via env URLs |
| `apps/library`           | `@tarhino/library`           | Teacher file library: uploads, previews, downloads (Bun server)  |
| `apps/shahre-riazi`      | `@tarhino/shahre-riazi`      | Shahr Riyazi math game (static assets + Bun static server)       |
| `packages/db`            | `@tarhino/db`                | Prisma 7 schema, migrations, and `@prisma/adapter-pg` client     |
| `packages/shared`        | `@tarhino/shared`            | Shared TypeScript types, API contracts, and pure utilities       |
| `packages/ui`            | `@tarhino/ui`                | Shared design system: fonts, tokens, theme, components, `Logo`   |

## Task Dependency Graph (`turbo.json`)

- `db:generate` runs before `build`, `dev`, `typecheck`, and `test` across dependent workspaces (`^db:generate`).
- `build` runs upstream package builds first (`^build`).
- `dev` runs persistently without caching for `apps/teacher-panel` (`:3001`), `apps/teacher-panel-api` (`:4000`), `apps/hub` (`:3000`), `apps/shahre-riazi` (`:3002`), and `apps/library` (`:3003`).

## Project Hub (`apps/hub`)

- A small Bun server (`apps/hub/src/server.ts`) rendering the hub with React (`renderToStaticMarkup` in `src/render.tsx`) and shared `@tarhino/ui` components (PageHeader, Card, Badge, theme bootstrap).
- Shares the design system assets with the rest of the monorepo: `/styles.css` serves `@tarhino/ui/compiled.css` (built by `packages/ui`'s Tailwind CLI step) and `/fonts/*` serves the shared IRANYekanX files; remaining static files come from `apps/hub/public/`.
- Projects are declared in `apps/hub/src/projects.ts` and rendered into cards; each card links to that project's own deployment URL. When the hub is opened through a non-loopback host (for example a LAN IP), `localhost`/`127.0.0.1` project links are rewritten to that request host so they stay reachable from other devices.
- `TEACHER_PANEL_URL` (defaults to `http://localhost:3001`), `SHAHRE_RIAZI_URL` (defaults to `http://localhost:3002`), and `TEACHER_LIBRARY_URL` (defaults to `http://localhost:3003`) override links per environment. Adding a new project means adding one registry entry (and optional env var).
- Listens on `HUB_PORT` (defaults to `3000`). It does not host game or app files itself.

## Shared UI (`packages/ui`)

- `@tarhino/ui` is the single source of truth for the design system: IRANYekanX fonts, OKLCH tokens in `src/styles/globals.css`, shadcn (`base-vega`)/`@base-ui/react` primitives, layout/feedback/Persian components, theme provider/scripts, and Persian formatting helpers.
- Next.js apps import `@tarhino/ui/globals.css` and let Tailwind compile it; non-Next apps consume `@tarhino/ui/compiled.css`, built by `bun run build:css` (Tailwind CLI scans `packages/ui` and `apps/**`).
- UI primitives are added from `apps/teacher-panel` via `bunx shadcn add <component>` and land in `packages/ui/src/components/primitives/`.

## Shahr Riyazi Game (`apps/shahre-riazi`)

- Standalone app with game pages and assets in `apps/shahre-riazi/public/` and a Bun static server in `apps/shahre-riazi/src/server.ts` with byte-range support for the background audio.
- Can be deployed independently: either statically from `public/` (e.g., GitHub Pages) or by running the Bun server (`build` + `start`). The hub reaches it through `SHAHRE_RIAZI_URL`.
- Listens on `GAME_PORT` (defaults to `3002`).

## Teacher Library (`apps/library`)

- Bun server (`src/server.ts`) rendering the page with React (`src/render.tsx`) and shared `@tarhino/ui` components; `/styles.css` and `/fonts/*` reuse the shared design system assets, and `/app.js` serves the browser logic from `public/`.
- Storage lives on disk under `LIBRARY_DATA_DIR` (defaults to `apps/library/data`, git-ignored): uploaded blobs in `files/`, metadata in `index.json` managed by `LibraryStore` (`src/store.ts`).
- API under `/api/files`: `GET` list, `POST` multipart upload (`file` fields, multiple allowed, limited by `LIBRARY_MAX_UPLOAD_MB`, default `1024`), `PATCH /api/files/:id` rename, `DELETE /api/files/:id` remove. Stored files are served at `/files/:id` with byte-range support and `?download=1` for attachment downloads.
- Listens on `LIBRARY_PORT` (defaults to `3003`). No authentication yet; intended for single-teacher/local use.

## Teacher Panel API (`apps/teacher-panel-api`)

- Prefix: all HTTP routes are served under `/api` (e.g., `GET /api/health`).
- Swagger/OpenAPI: available in non-production environments at `/api/docs`.
- Validation & Errors: global `ValidationPipe` and `GlobalExceptionFilter` standardize responses to `ApiErrorResponse` from `@tarhino/shared`.
- Database: `PrismaModule` is `@Global()`, exposing `PrismaService` backed by `@tarhino/db`.

## Database (`packages/db`)

Prisma 7 separates schema definition from connection configuration:

- `packages/db/prisma/schema.prisma` defines models and the `prisma-client-js` generator (`src/generated/prisma`).
- `packages/db/prisma.config.ts` loads `.env` and provides `datasource.url`.
- `packages/db/src/index.ts` initializes `PrismaClient` using `PrismaPg` (`@prisma/adapter-pg`).
- Local development runs **PostgreSQL 19** via `compose.yaml` (`make db-up`); the schema sticks to standard PostgreSQL features so any 19.x server works.
