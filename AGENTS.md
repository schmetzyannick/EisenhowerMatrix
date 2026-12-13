# AGENTS.md

Agent-agnostic guide for all AI coding agents and developers working in `EisenhowerMatrix`.

## Project Structure

- `backend/src/` — Express + Sequelize + PostgreSQL REST API (Webpack, Vitest + Supertest).
- `frontend/src/` — Angular 22 + Angular Material SPA (Angular CLI).
- `shared/types/` — Shared Kernel of pure TypeScript contracts/DTOs used by backend and frontend.
- `smoketests/` — Playwright end-to-end acceptance tests (`smoketests/playwright.config.ts`).
- `docs/` — Engineering constitution (`docs/CONSTITUTION.md`), DDD model (`docs/DOMAIN.md`), and specs (`docs/specs/`).
- `graphify-out/` — Codebase knowledge graph (`graph.json`); query it for architecture/dependency questions when present.

## Way of Working (AC/DC + SDD + DDD + TDD)

1. **Guide:** Read `docs/CONSTITUTION.md` and `docs/DOMAIN.md`. For new features, API/schema changes, or architectural refactors, create or read the spec in `docs/specs/` (using `docs/specs/_template/`) before writing code.
2. **Plan:** Break work into small, atomic tasks that respect DDD bounded contexts.
3. **TDD Inner Loop:** Follow **Red → Green → Refactor** — write a failing test first, implement the minimal code to pass, then refactor.
4. **Verify:** Run `npm run verify` (`typecheck`, `lint`, `arch:test`, `test`) and `npm run build:prod` (plus `npm run verify:full` for E2E/API/UI flow changes). Review `git diff` before finishing.
5. **Solve:** Fix root causes of any failing check directly.

## Common Commands

- **Inner-loop verification:** `npm run verify` (`typecheck` + `lint` + `arch:test` + `test`)
- **Full outer-loop verification:** `npm run verify:full` (`verify` + `build:prod` + `smoke:test`)
- **Type check:** `npm run typecheck`
- **Architecture boundary check:** `npm run arch:test`
- **Lint / format:** `npm run lint` (or `npm run lint:fix`)
- **Unit & contract tests:** `npm test` (or `npm run test:coverage` for backend/shared coverage ratchet)
- **Mutation testing:** `npm run test:mutation` (Stryker on `shared/types`, `backend/src/router`, `backend/src/utils`)
- **Production build:** `npm run build:prod`
- **E2E smoke tests:** `npm run smoke:test`
- **Install local git hooks:** `npm run hooks:install` (activates `.githooks/pre-commit` and `.githooks/pre-push`)
- **Dev servers:** `npm run backend:serve:dev` and `npm run frontend:start` (port `4201`)

## Negative Constraints

- **No secrets:** Never commit credentials, tokens, or local env files (e.g., `env.json`, `.env`).
- **No test/lint weakening:** Never delete or relax assertions, disable ESLint rules, or add `@ts-ignore` / `@ts-expect-error` to pass checks without explicit justification.
- **No boundary violations:** `shared/types/` must stay pure (no imports from `backend/` or `frontend/`). `backend/` and `frontend/` must never import each other. `backend/src/database/` must never import `backend/src/router/`.
- **No `console.*`:** Use the project Logger (Pino on backend); enforced by ESLint `no-console`.
- **Conventions:** Follow `eslint.config.mjs` — exported interfaces must be prefixed with `I` (e.g., `ITask`), and Prettier + JSDoc rules apply across `backend`, `frontend`, and `shared`.

## Scoped Guides

Load the relevant subdirectory guide when working in that area:

- [backend/AGENTS.md](backend/AGENTS.md)
- [frontend/AGENTS.md](frontend/AGENTS.md)
- [shared/AGENTS.md](shared/AGENTS.md)
- [smoketests/AGENTS.md](smoketests/AGENTS.md)
