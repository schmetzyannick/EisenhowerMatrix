# Smoke Tests AGENTS.md

Scoped guide for `smoketests/` (Playwright E2E acceptance tests).

## Role (SDD Acceptance Verification)

`smoketests/` verifies end-to-end user journeys and API behavior against the built application (`dist/backend/index.js`) and a live PostgreSQL instance using `smoketests/playwright.config.ts`.

## Conventions & Guardrails

- **Map to Specs:** For any new feature spec in `docs/specs/`, map its `Given / When / Then` acceptance criteria to E2E assertions here when user-facing or API flows change.
- **Isolation:** Keep tests independent; clean up or isolate created tasks/state so tests remain deterministic when run sequentially (`workers: 1`).
- **Build Required:** `playwright.config.ts` starts `node ../dist/backend/index.js`, so run `npm run build:prod` before `npm run smoke:test` after code changes.

## Commands

- Run smoke tests: `npm run smoke:test`
- Run headed (slow-mo): `npm run smoke:test:headed`
