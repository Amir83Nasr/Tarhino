# Development Workflow

> Back to [Documentation Index](./README.md) | [AGENTS.md](../AGENTS.md)

## Prerequisites

- **Bun** `>= 1.4.0`
- **PostgreSQL 19** for database features (bundled Docker Compose service, or a local instance on `localhost:5432`)
- **Make** (optional, for `Makefile` shortcuts; on Windows with MSYS2 use `mingw32-make`)

## Quick Start

```bash
cp .env.example .env
make db-up          # start PostgreSQL 19 in Docker
bun install
bun run db:generate
bun run prepare
bun run dev
```

Local entry points after `bun run dev`:

- **Project Hub:** <http://localhost:3000> (links to the web app, game, and teacher library)
- **Teacher panel:** <http://localhost:3001>
- **Shahr Riyazi game:** <http://localhost:3002>
- **Teacher library:** <http://localhost:3003>
- **Teacher panel API:** <http://localhost:4000/api> (Swagger docs at `/api/docs`)

All dev servers listen on `0.0.0.0`, so devices on the same network can open `http://<LAN-IP>:<port>` (for example `http://192.168.1.10:3000`). To make hub links and browser API calls use the LAN address from another device, set the relevant URLs in `.env` to your machine's LAN IP and add the LAN web origin (e.g. `http://192.168.1.10:3001`) to `CORS_ORIGIN`:

Or using `Makefile`:

```bash
make setup
make db-up
make dev
```

`apps/teacher-panel` also adds loopback hosts (`127.0.0.1`, `[::1]`), `*.local`, and the machine's current LAN IPv4 addresses to Next.js `allowedDevOrigins`, so the Turbopack HMR WebSocket keeps working when opened via `127.0.0.1` or from another device. Restart the dev server if the machine's LAN IP changes.

### Testing the PWA

The installable PWA lives in `apps/hub` (`public/manifest.webmanifest`, `public/sw.js`, `public/icons/*`). Run the hub (`bun run dev:hub` or `bun --filter @tarhino/hub start` after a build on `:3000`), open it in a browser, and use the browser's install prompt (or DevTools → Application → Manifest) to verify the installed name `Tarhino` and icons. To check offline fallback, load the hub once, switch DevTools → Network → Offline, and reload. «کلاس معلم» and «برنامه‌ریز معلم» share data in `localStorage` under `tarhino.mom-teacher.v1`; clear it from DevTools to reset the device.

## Local Database (PostgreSQL 19)

Development uses `postgres:19` through `compose.yaml`: the container listens on `localhost:5432` with `postgres` / `postgres` and the `tarhino` database, matching `.env.example`.

```bash
make db-up      # start the container and wait until it reports healthy
make db-down    # stop the container (data is kept)
make db-logs    # follow container logs
```

Data lives in the `tarhino-db-data` Docker volume; run `docker compose down -v` to wipe it and start from a clean database. With the container running, apply the schema with `bun run db:push` (or `bun run db:migrate` once migrations exist) and inspect data with `bun run db:studio`.

## Key Commands

| Action                               | Bun Command                                      | Make Target                  |
| ------------------------------------ | ------------------------------------------------ | ---------------------------- |
| Start all apps                       | `bun run dev`                                    | `make dev`                   |
| Start teacher panel only             | `bun run dev:teacher-panel`                      | `make dev-teacher-panel`     |
| Start teacher panel API only         | `bun run dev:teacher-panel-api`                  | `make dev-teacher-panel-api` |
| Start hub only                       | `bun run dev:hub`                                | `make dev-hub`               |
| Start teacher library only           | `bun run dev:library`                            | `make dev-library`           |
| Start game only                      | `bun run dev:game`                               | `make dev-game`              |
| Format files (`bun fmt`)             | `bun run format`                                 | `make format`                |
| Check formatting (`bun fmt --check`) | `bun run format:check`                           | `make format-check`          |
| Typecheck workspace (`bun check`)    | `bun run typecheck`                              | `make typecheck`             |
| Format check + Typecheck             | `bun run check`                                  | `make check`                 |
| Run all tests (`bun test`)           | `bun run test`                                   | `make test`                  |
| Production build                     | `bun run build`                                  | `make build`                 |
| Generate Prisma Client               | `bun run db:generate`                            | `make db-generate`           |
| Run Prisma migrations                | `bun run db:migrate`                             | `make db-migrate`            |
| Full local CI check                  | `bun run check && bun run test && bun run build` | `make ci`                    |

## Adding `shadcn/ui` Components

Run from `apps/teacher-panel` (its `components.json` aliases write primitives into the shared `packages/ui/src/components/primitives/`):

```bash
cd apps/teacher-panel
bunx shadcn add dialog dropdown-menu avatar
```

Rebuild the shared stylesheet (`cd packages/ui && bun run build:css`) after changing tokens/components for non-Next consumers such as `apps/hub`; `apps/hub`'s `dev`/`build` scripts also run this step automatically.
