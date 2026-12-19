# CI/CD & Git Hooks

> Back to [Documentation Index](./README.md) | [AGENTS.md](../AGENTS.md)

## Git Hooks (Lefthook)

Hooks are defined in [`lefthook.yml`](../lefthook.yml) and installed automatically via `bun install` (`prepare` script) or `bun run prepare`.

- **`pre-commit`:** Runs `bun fmt --staged` to format staged files and re-stage them automatically.
- **`pre-push`:** Runs `bun run format:check`, `bun run typecheck`, and `bun run test` across the monorepo.

## GitHub Actions CI

Defined in [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), triggered on pushes to `main` / `develop` and pull requests targeting `main`.

Pipeline steps:

1. Setup Bun `1.5.0` and restore cache.
2. `bun install --frozen-lockfile`
3. `bun run db:generate`
4. `bun run format:check` (`bun fmt --check`)
5. `bun run typecheck` (`bun check` across all apps and packages)
6. `bun run test` (`bun test` across all workspaces)
7. `bun run build` (Turborepo build of `apps/web` and `apps/shahre-riazi`)

## Game Deployment Workflow

[`.github/workflows/deploy-game.yml`](../.github/workflows/deploy-game.yml) builds `apps/shahre-riazi` (`dist/client`) and deploys it to GitHub Pages on pushes to `main` touching the game app. Enable **Settings → Pages → Source: GitHub Actions** once in the repository.

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the Hamravesh deployment of `apps/web`.
