# EisenhowerMatrix End-to-End Smoke Tests

Playwright end-to-end smoke tests verifying the production bundle (`dist/backend/index.js` + `dist/frontend/index.html`) against a running PostgreSQL instance.

## Prerequisites
1. PostgreSQL is running and configured in `backend/env.json` (or defaults to `localhost:5432` / `postgres`, matching the CI `postgres:18` service container).
2. Production bundle is built (`npm run build:prod`).
3. On CI (`CI=true`), Playwright uses bundled Chromium (`npx playwright install --with-deps chromium`); locally on Windows it uses Microsoft Edge (`channel: "msedge"`).

## Run
```bash
npm run smoke:test
# Or watch the browser in slow motion:
npm run smoke:test:headed
```

## Covered Specs
- `api.smoke.spec.ts` — Serves Angular app (`GET /`), exercises full task CRUD + move + error handling against `/api/tasklist` and `/api/task`, and tests quadrant configuration persistence/validation via `PATCH /api/tasklist/quadrants`.
- `matrix-cards.smoke.spec.ts` — Tests interactive card creation, text editing, CDK drag-and-drop across quadrants (`Backlog` -> `Now`), checkbox completion (`Now` -> `Done` -> `Backlog`), reload persistence, card deletion, and quadrant customization (titles, order, visibility, reset, cancel, and task operations after rename/reorder).

## Run in Docker (cloud agents / CI-like)
```bash
# Full stack (postgres + distroless web + Playwright), rebuilds images from the current sources
docker compose --profile test up --build --abort-on-container-exit --exit-code-from test
docker compose --profile test down

# Unit tests + lint only (no database / web container needed)
docker compose --profile test run --rm --build --no-deps test sh -c "npm test && npm run lint"
```
Code is copied into the images at build time, so use `--build` (or `docker compose --profile test build`) after changing sources; `run --build test` alone does not rebuild the `web` dependency.
