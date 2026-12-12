# AGENTS.md

Minimal guide for coding agents working in this repository.

## Project Structure

- `backend/src/` — Express + Sequelize + PostgreSQL REST API (built with Webpack, tested with Vitest).
- `frontend/src/` — Angular 22 + Angular Material SPA (built/tested with Angular CLI).
- `shared/types/` — Shared TypeScript interfaces/types used by both backend and frontend.
- `smoketests/` — Playwright end-to-end smoke tests (`smoketests/playwright.config.ts`).
- `graphify-out/` — Codebase knowledge graph (`graph.json`); query it for architecture/dependency questions when present.

## Common Commands

- **Unit tests:** `npm test` (runs `npm run backend:test` and `npm run frontend:test -- --watch=false`)
- **Smoke tests:** `npm run smoke:test`
- **Lint / format:** `npm run lint` (or `npm run lint:fix`)
- **Production build:** `npm run build:prod`
- **Dev servers:** `npm run backend:serve:dev` and `npm run frontend:start` (port `4201`)

## Conventions

- Follow `eslint.config.mjs`: exported interfaces must be prefixed with `I` (e.g., `ITask`), `no-console` is enforced, and Prettier/JSDoc rules apply across `backend`, `frontend`, and `shared`.
- Verify changes with `npm run lint` and relevant tests (`npm run backend:test`, `npm run frontend:test`, or `npm test`).
