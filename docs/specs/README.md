# Spec-Driven Development (`docs/specs/`)

Specifications are the single source of truth for non-trivial changes in `EisenhowerMatrix`.

## When to Write a Spec

Create a spec directory before writing production code for:
- New user-facing features or UI workflows
- New or modified REST API endpoints or `shared/types/` contracts
- Database model or schema changes
- Architectural or cross-cutting refactors

Skip creating a spec for trivial changes (typos, formatting, dependency bumps, or isolated bug fixes that only need a regression test).

## Workflow

1. **Create spec directory:** `docs/specs/YYYY-MM-DD-<short-slug>/` by copying `docs/specs/_template/`.
2. **Specify (`spec.md`):** Define the problem, goals/non-goals, DDD domain impact, and `Given / When / Then` acceptance criteria. Get human approval before planning/coding if requirements are ambiguous.
3. **Plan (`plan.md`):** Define the technical design, contract/schema changes, files to touch, and verification strategy across the testing pyramid.
4. **Tasks (`tasks.md`):** Break the plan into ordered, atomic TDD tasks (`Red → Green → Refactor → Verify`).
5. **Implement & Verify:** Execute tasks one by one, running deterministic checks after each step, and link the spec directory in the Pull Request.
