# EisenhowerMatrix End-to-End Smoke Tests

Playwright end-to-end smoke tests verifying the production bundle (`dist/backend/index.js` + `dist/frontend/index.html`) against a running PostgreSQL instance.

## Prerequisites
1. PostgreSQL is running and configured in `backend/env.json`.
2. Production bundle is built (`npm run build:prod`).

## Run
```bash
npm run smoke:test
# Or watch the browser in slow motion:
npm run smoke:test:headed
```

## Covered Specs
- `api.smoke.spec.ts` — Serves Angular app (`GET /`) and exercises full task CRUD + move + error handling against `/api/tasklist` and `/api/task`.
- `matrix-cards.smoke.spec.ts` — Tests interactive card creation, text editing, CDK drag-and-drop across quadrants (`Backlog` -> `Now`), checkbox completion (`Now` -> `Done` -> `Backlog`), reload persistence, and card deletion.
