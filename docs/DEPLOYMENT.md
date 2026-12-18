# Deployment Guide

> Back to [Documentation Index](./README.md) | [AGENTS.md](../AGENTS.md)

Tarhino deploys as **two artifacts**:

1. **`apps/web`** — one Next.js deployment (hub, کلاس معلم, برنامه‌ریز, کتابخانه, login, APIs) with PostgreSQL and S3-compatible object storage. Target: **Hamravesh** (Darkube Docker app + managed PostgreSQL + Object Storage), or any Docker host.
2. **`apps/shahre-riazi`** — static client on **GitHub Pages** (`.github/workflows/deploy-game.yml`), linked from the hub via `SHAHRE_RIAZI_URL`.

## 1. Prepare Environment Variables

Generate the login secrets on your machine:

```bash
bun run --filter @tarhino/web auth:hash "your-strong-password"
```

This prints `APP_PASSWORD_HASH` and `AUTH_SECRET`. Required runtime variables for `apps/web`:

| Variable                                    | Description                                                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `APP_PASSWORD_HASH`                         | PBKDF2 hash of the shared login password (from `auth:hash`)                                                    |
| `AUTH_SECRET`                               | Random secret used to sign session cookies                                                                     |
| `DATABASE_URL`                              | PostgreSQL connection string (Hamravesh DBaaS or any Postgres 19)                                              |
| `S3_ENDPOINT`                               | S3-compatible endpoint URL (e.g. Hamravesh Object Storage)                                                     |
| `S3_REGION`                                 | Region used for SigV4 signing (default `us-east-1`; use the bucket's region)                                   |
| `S3_BUCKET`                                 | Bucket name for library blobs                                                                                  |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Object storage credentials                                                                                     |
| `S3_FORCE_PATH_STYLE`                       | `true` for path-style endpoints (default), `false` for virtual-hosted style                                    |
| `LIBRARY_MAX_UPLOAD_MB`                     | Max upload size per file in MB (default `1024`)                                                                |
| `SHAHRE_RIAZI_URL`                          | Public URL of the game deployment (GitHub Pages URL)                                                           |
| `LOCAL_STORAGE_DIR`                         | Local dev fallback folder under repo root when `S3_*` is unset (default `data`); ignored when S3 is configured |
| `PORT`                                      | Server port, default `3000` (Darkube may inject its own)                                                       |

`TEACHER_PANEL_URL`, `TEACHER_PLANNER_URL`, and `TEACHER_LIBRARY_URL` are no longer read; the hub always links to the in-app paths `/class`, `/planner`, `/library`. Put the login secrets in the repository-root `.env` for local development; `apps/web/next.config.ts` loads it automatically.

## 2. Database Schema

Create the tables against the production database once (and after schema changes):

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB?schema=public" bun run db:push
```

Tables created: `backups` (teacher panel snapshots) and `library_files` (library metadata).

## 3. Deploy `apps/web` on Hamravesh (Darkube)

1. Create a **Darkube** app connected to this repository, build method **Dockerfile** (at repo root).
2. Set the environment variables from section 1.
3. Create a managed **PostgreSQL** database on Hamravesh and copy its connection string into `DATABASE_URL`.
4. Create an **Object Storage** bucket, generate an Access Key / Secret Key, and set the `S3_*` variables (endpoint, region, bucket, keys, path-style as required by the console).
5. Set the app port to `3000` (or match the injected `PORT`) and attach a custom domain with SSL.
6. After the first deploy, open a shell/one-off job (or run locally) to apply `bun run db:push` with the production `DATABASE_URL`.
7. Run `bun run --filter @tarhino/web auth:hash "<password>"` again if you rotate the password, then update `APP_PASSWORD_HASH`.

Local Docker check:

```bash
docker build -t tarhino-web .
docker run --rm -p 3000:3000 --env-file .env tarhino-web
```

## 4. Deploy Shahr Riyazi to GitHub Pages

1. In the GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`; `.github/workflows/deploy-game.yml` builds `apps/shahre-riazi/dist/client` and publishes it.
3. Copy the published URL (e.g. `https://<user>.github.io/<repo>/`) into `SHAHRE_RIAZI_URL` on the web app and redeploy.

The game client uses relative asset paths, so it works under the repository subpath. Its progress data stays in the browser's `localStorage` and is public (no login).

## 5. Data Safety Notes

- Teacher panel data is stored in the browser (`localStorage`) and automatically backed up to PostgreSQL via `/api/backup`; each device shows its sync code in **تنظیمات** and can restore on another device/browser by entering the code.
- Library blobs live in object storage; metadata in PostgreSQL. Back up the bucket and database together.
- Every page and API is protected by the password login. The game on GitHub Pages is intentionally public.
