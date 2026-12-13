# Backend AGENTS.md

Scoped guide for `backend/` (Express 5 + Sequelize + PostgreSQL REST API).

## Architecture & Layering

- `backend/src/router/` — HTTP transport layer (`TaskRouter.ts`, `TasklistRouter.ts`). May import `database/`, `utils/`, and `shared/types/`.
- `backend/src/database/` — Sequelize models (`Task.ts`, `TaskList.ts`, `User.ts`) and DB setup (`Database.ts`). May import `shared/types/` and `utils/`, **never** `router/`.
- `backend/src/utils/` — Cross-cutting utilities (`Logger.ts`, `ResonseUtils.ts`, `EnvironementUtils.ts`). Note existing filenames (`ResonseUtils.ts`, `EnvironementUtils.ts`) — do not rename unless planned.

## Conventions & Guardrails

- **Logging:** Always use `backend/src/utils/Logger.ts` (Pino). Never use `console.*`.
- **Responses:** Use `ResonseUtils.ts` helpers for consistent HTTP responses.
- **Legacy DB Table Name:** `TaskList` maps to table `"tsaklists"` in `backend/src/database/TaskList.ts`. Do **not** change this table name without an explicit migration plan.
- **Testing (TDD + Contract):** Write Vitest + Supertest specs (`*.spec.ts`) alongside source files. Validate request/response payloads against `shared/types/` contracts (`isIApiTask`).

## Commands

- Run backend + shared tests: `npm run backend:test`
- Build backend: `npm run backend:build:dev` or `npm run build:backend:prod`
