SHELL := /bin/bash
.DEFAULT_GOAL := help

.PHONY: help setup dev dev-teacher-panel dev-teacher-panel-api dev-hub dev-game dev-library build format format-check check typecheck test db-up db-down db-logs db-generate db-migrate db-push db-studio hooks ci clean

##@ Setup
setup: ## Install dependencies, generate Prisma client, and install git hooks
	bun install
	bun run db:generate
	bun run prepare

hooks: ## Install git hooks
	bun run prepare

##@ Development
dev: ## Run teacher panel, its API, hub, game, and library in parallel
	bun run dev

dev-teacher-panel: ## Run teacher panel (Next.js) only
	bun run dev:teacher-panel

dev-teacher-panel-api: ## Run teacher panel API (NestJS) only
	bun run dev:teacher-panel-api

dev-hub: ## Run project hub only
	bun run dev:hub

dev-game: ## Run Shahr Riyazi game only
	bun run dev:game

dev-library: ## Run teacher library only
	bun run dev:library

build: ## Build all apps and packages
	bun run build

##@ Quality
format: ## Format all files using bun fmt
	bun run format

format-check: ## Verify formatting using bun fmt --check
	bun run format:check

typecheck: ## Run Bun typechecker across the workspace
	bun run typecheck

check: ## Run format check and typecheck
	bun run check

test: ## Run Bun test suite across the workspace
	bun run test

ci: check test build ## Run full CI pipeline locally (check, test, build)

##@ Database
db-up: ## Start local PostgreSQL 19 container
	docker compose up -d --wait db

db-down: ## Stop local PostgreSQL container (data is kept)
	docker compose down

db-logs: ## Follow local PostgreSQL container logs
	docker compose logs -f db

db-generate: ## Generate Prisma client
	bun run db:generate

db-migrate: ## Run Prisma migrations (dev)
	bun run db:migrate

db-push: ## Push Prisma schema to database
	bun run db:push

db-studio: ## Open Prisma Studio
	bun run db:studio

##@ Maintenance
clean: ## Remove build and cache directories
	bun x turbo clean

help: ## Display this help
	@bash -c 'set -euo pipefail; \
		if [ -t 1 ] && [ -z "$${NO_COLOR:-}" ]; then \
			BOLD=$$(printf "\033[1m"); DIM=$$(printf "\033[2m"); RESET=$$(printf "\033[0m"); \
			GREEN=$$(printf "\033[32m"); CYAN=$$(printf "\033[36m"); YELLOW=$$(printf "\033[33m"); \
			MAGENTA=$$(printf "\033[35m"); BLUE=$$(printf "\033[34m"); \
		else \
			BOLD=""; DIM=""; RESET=""; GREEN=""; CYAN=""; YELLOW=""; MAGENTA=""; BLUE=""; \
		fi; \
		printf "%b\n\n" "$${BOLD}Tarhino$${RESET} $${DIM}— Monorepo commands (Bun + Turborepo)$${RESET}"; \
		printf "%b\n" "$${BOLD}$${GREEN}Usage:$${RESET} $${BOLD}$${CYAN}make$${RESET} $${CYAN}[OPTIONS]$${RESET} $${CYAN}<COMMAND>$${RESET}"; \
		printf "\n%b\n" "$${BOLD}$${GREEN}Commands:$${RESET}"; \
		awk -v B="$$BOLD" -v D="$$DIM" -v R="$$RESET" -v C="$$CYAN" -v G="$$GREEN" -v Y="$$YELLOW" -v M="$$MAGENTA" -v BL="$$BLUE" '"'"' \
			function section_color(name) { \
				if (name == "Setup") return G; \
				if (name == "Development") return BL; \
				if (name == "Quality") return Y; \
				if (name == "Database") return M; \
				if (name == "Maintenance") return C; \
				return G; \
			} \
			/^##@ / { \
				sec = substr($$0, 5); \
				col = section_color(sec); \
				printf "\n  %s%s%s%s\n", B, col, sec, R; \
				next; \
			} \
			/^[a-zA-Z0-9_.-]+:.*## / { \
				target = $$1; sub(/:$$/, "", target); \
				desc = $$0; sub(/^[^#]*## /, "", desc); \
				printf "    %s%s%-16s%s %s%s%s\n", B, C, target, R, D, desc, R; \
			} \
		'"'"' $(MAKEFILE_LIST); \
		printf "\n%b\n" "$${BOLD}$${GREEN}Options:$${RESET}"; \
		printf "    %s%s%-16s%s %s%s%s\n" "$$BOLD" "$$CYAN" "NO_COLOR=" "$$RESET" "$$DIM" "Disable colored output (also disabled when stdout is not a TTY)" "$$RESET"; \
	'
