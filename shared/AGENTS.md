# Shared Kernel AGENTS.md

Scoped guide for `shared/` (`shared/types/`).

## Role (DDD Shared Kernel)

`shared/types/` defines the pure TypeScript contracts and runtime type guards shared between `backend/` and `frontend/`:

- `TaskListEnum.ts` — Canonical list/quadrant names (`Backlog`, `Done`, `Now`, `Delegate`, `Own`, `Trash`).
- `IApiTask.ts` — Single-task wire contract (`IApiTask`) and runtime validator (`isIApiTask`).
- `IApiTaskList.ts` — Task-list wire contract (`IApiTaskList`).

## Guardrails

- **Zero external layer imports:** `shared/` must **never** import from `backend/`, `frontend/`, or `smoketests/`.
- **Zero framework coupling:** Keep `shared/` free of Express, Sequelize, or Angular dependencies.
- **Strict contracts:** Exported interfaces must be prefixed with `I` and include JSDoc comments (`eslint.config.mjs`).
- **Contract tests:** Any change to a type or guard in `shared/types/` must have corresponding Vitest unit tests (`*.spec.ts`) verifying valid and invalid shapes.

## Commands

- Run shared + backend tests: `npm run backend:test`
