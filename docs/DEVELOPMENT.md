# Development Workflow

> Back to [Documentation Index](./README.md) | [AGENTS.md](../AGENTS.md)

## Prerequisites

- **Bun** `>= 1.4.0`
- **PostgreSQL 19** for teacher panel data and library metadata (bundled Docker Compose service, or a local instance on `localhost:5432`)
- **S3-compatible object storage** (e.g. a local MinIO or Hamravesh bucket) for library file uploads
- **Make** (optional, for `Makefile` shortcuts; on Windows with MSYS2 use `mingw32-make`)

## Quick Start

```bash
cp .env.example .env
# Set APP_PASSWORD in the root .env (AUTH_SECRET is optional; derived from the password when unset).
# Optional: fill S3_* for object storage; if left empty, uploads are stored in <repo>/data locally
make db-up          # start PostgreSQL 19 in Docker
bun install
bun run db:generate
make db-push        # create teacher_data / library_files tables (production does this automatically on start)
bun run prepare
bun run dev
```

Local entry points after `bun run dev`:

- **Web app:** <http://localhost:3000>
  - `/` — Hub + login form (until you sign in)
  - `/class` — کلاس معلم
  - `/planner` — برنامه‌ریز معلم
  - `/library` — کتابخانه معلم
- **Shahr Riyazi game:** <http://localhost:3002>

Dev servers listen on `0.0.0.0`, so devices on the same network can open `http://<LAN-IP>:3000`. When the hub is opened through a non-loopback host, a loopback `SHAHRE_RIAZI_URL` (e.g. `http://localhost:3002`) is rewritten to that host for the game card so other devices can reach it.

Or using `Makefile`:

```bash
make setup
make db-up
make db-push
make dev
```

`apps/web` adds loopback hosts (`127.0.0.1`, `[::1]`), `*.local`, and the machine's current LAN IPv4 addresses to Next.js `allowedDevOrigins`, so the Turbopack HMR WebSocket keeps working when opened via `127.0.0.1` or from another device. Restart the dev server if the machine's LAN IP changes.

### Testing the PWA

The installable PWA lives in `apps/web/public/` (`manifest.webmanifest`, `sw.js`, `icons/*`). Open <http://localhost:3000> after logging in and use the browser's install prompt (or DevTools → Application → Manifest) to verify the installed name `Tarhino` and icons. To check the app-shell fallback, load the hub once, switch DevTools → Network → Offline, and reload. «کلاس معلم» and «برنامه‌ریز معلم» store their data in PostgreSQL via `/api/teacher-data` and are shared across devices.

## Local Database (PostgreSQL 19)

Development uses `postgres:19` through `compose.yaml`: the container listens on `localhost:5432` with `postgres` / `postgres` and the `tarhino` database, matching `.env.example`.

```bash
make db-up      # start the container and wait until it reports healthy
make db-down    # stop the container (data is kept)
make db-logs    # follow container logs
```

The root `.env` is loaded automatically by `apps/web/next.config.ts` for `next dev`/`next start` (existing process env vars take precedence). Teacher library files in local dev are written to `<repo>/data/library/<id>` (git-ignored) when S3 is not configured.

Data lives in the `tarhino-db-data` Docker volume; run `docker compose down -v` to wipe it and start from a clean database. With the container running, apply the schema with `bun run db:push` (or `bun run db:migrate` once migrations exist) and inspect data with `bun run db:studio`.

## Key Commands

| Action                                 | Bun Command                                      | Make Target         |
| -------------------------------------- | ------------------------------------------------ | ------------------- |
| Start web app + game                   | `bun run dev`                                    | `make dev`          |
| Start web app only                     | `bun run dev:web`                                | `make dev-web`      |
| Start game only                        | `bun run dev:game`                               | `make dev-game`     |
| Generate legacy password hash + secret | `bun run --filter @tarhino/web auth:hash "pass"` | —                   |
| Format files (`bun fmt`)               | `bun run format`                                 | `make format`       |
| Check formatting (`bun fmt --check`)   | `bun run format:check`                           | `make format-check` |
| Typecheck workspace (`bun check`)      | `bun run typecheck`                              | `make typecheck`    |
| Format check + Typecheck               | `bun run check`                                  | `make check`        |
| Run all tests (`bun test`)             | `bun run test`                                   | `make test`         |
| Production build                       | `bun run build`                                  | `make build`        |
| Generate Prisma Client                 | `bun run db:generate`                            | `make db-generate`  |
| Run Prisma migrations                  | `bun run db:migrate`                             | `make db-migrate`   |
| Push Prisma schema to database         | `bun run db:push`                                | `make db-push`      |
| Open Prisma Studio                     | `bun run db:studio`                              | `make db-studio`    |
| Full local CI check                    | `bun run check && bun run test && bun run build` | `make ci`           |

## Adding `shadcn/ui` Components

Run from `apps/web` (its `components.json` aliases write primitives into the shared `packages/ui/src/components/primitives/`):

```bash
cd apps/web
bunx shadcn add dialog dropdown-menu avatar
```
