# Frontend AGENTS.md

Scoped guide for `frontend/` (Angular 22 + Angular Material SPA).

## Architecture & Layering

- `frontend/src/app/` — Angular presentation components (`app.component.*`, `task/task.component.*`) and templates/styles.
- `frontend/src/utils/` — Frontend domain helpers and API client boundary (`TaskPersistenceUtils.ts`, `TaskSection.ts`, `ITask.ts`, `Logger.ts`).
- **Boundary:** Frontend may import from `shared/types/`, **never** from `backend/`.

## Conventions & Guardrails

- **Types & Naming:** Follow `eslint.config.mjs` (`I`-prefixed exported interfaces, explicit module boundary types, Prettier, JSDoc on public classes/methods/properties).
- **Logging:** Use `frontend/src/utils/Logger.ts`; `no-console` is enforced.
- **Angular Budgets:** Production builds enforce bundle size budgets in `angular.json`. Keep components focused and avoid unnecessary dependencies.
- **Testing (TDD):** Write/update `*.spec.ts` unit tests for components and `utils/` before or alongside behavior changes.

## Commands

- Run frontend unit tests: `npm run frontend:test -- --watch=false`
- Dev server (port `4201`): `npm run frontend:start`
- Production build: `npm run build:frontend:prod`
