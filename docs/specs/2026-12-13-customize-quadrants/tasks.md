# Task Checklist: Customize Quadrant Titles and Order

- **Spec:** `./spec.md`
- **Plan:** `./plan.md`

Execute tasks in order using **TDD (Red → Green → Refactor)**. Mark `[x]` only after deterministic verification passes.

## Tasks

- [x] **Task 1: Shared Kernel Contract (`shared/types`)**
  - Red: Add failing unit/contract tests in `shared/types/IQuadrantConfig.spec.ts` covering `isIQuadrantUpdateRequest()` (valid 4-quadrant payload, empty/whitespace title, >50-char title, duplicate/missing positions, all 4 quadrants `visible: false`, non-matrix list names `Backlog`/`Done`, wrong array length).
  - Green: Create `shared/types/IQuadrantConfig.ts` (`IQuadrantConfig`, `IQuadrantUpdateRequest`, `MATRIX_QUADRANTS`, `DEFAULT_QUADRANT_POSITIONS`, `MAX_QUADRANT_TITLE_LENGTH`, `isIQuadrantUpdateRequest`) and extend `shared/types/IApiTaskList.ts` with optional `displayTitle`, `position`, and `visible`.
  - Verify: Run `npm run typecheck`, `npm run lint`, `npm run arch:test`, and `npm test`.

- [x] **Task 2: Persistence Model (`backend/src/database`)**
  - Update `backend/src/database/TaskList.ts` to add nullable `displayTitle` (`STRING(50)`), nullable `position` (`INTEGER`), and `visible` (`BOOLEAN`, default `true`) columns on `tsaklists`.
  - Verify: Run `npm run typecheck` and `npm run lint`.

- [x] **Task 3: Backend API (`backend/src/router`)**
  - Red: Add failing Supertest contract tests in `backend/src/router/TasklistRouter.spec.ts` for `GET /api/tasklist` (returning `displayTitle`/`position`/`visible` with default fallbacks) and `PATCH /api/tasklist/quadrants` (`200`, `400` including all-hidden rejection, `404`, atomic transaction).
  - Green: Update `backend/src/router/TasklistRouter.ts` to return `displayTitle`/`position`/`visible` in `GET /api/tasklist` and implement `PATCH /api/tasklist/quadrants`.
  - Verify: Run `npm run backend:test`, `npm run lint`, and `npm run test:coverage`.

- [x] **Task 4: Frontend Model & Persistence (`frontend/src/utils`)**
  - Update `frontend/src/utils/TaskSection.ts` with `displayTitle`, `position`, and `visible`.
  - Update `frontend/src/utils/TaskPersistenceUtils.ts` to populate `displayTitle`/`position`/`visible` on load (with fallback defaults) and add `saveQuadrantConfigs()`.
  - Verify: Run `npm run typecheck` and `npm run lint`.

- [x] **Task 5: Decouple `AppComponent` Grid & Drag-and-Drop from Display Titles**
  - Red: Add failing Angular unit tests in `frontend/src/app/app.component.spec.ts` verifying that `drop()` between renamed quadrants uses canonical `TaskListEnum` keys and `.matrixGrid` renders only `visible` matrix cards in `position` order (`1..4` quadrants).
  - Green: Refactor `AppComponent.drop()` and `app.component.html`/`.scss` to bind canonical `TaskListEnum` keys, render `displayTitle` in `<h2>`, and position visible matrix cards inside `.matrixGrid` (`cdkDropListGroup`) across all responsive breakpoints.
  - Verify: Run `npm run frontend:test -- --watch=false`, `npm run typecheck`, and `npm run lint`.

- [x] **Task 6: Quadrant Settings Dialog & App Integration**
  - Red: Add failing unit tests in `frontend/src/app/quadrant-settings-dialog/quadrant-settings-dialog.component.spec.ts` for initial state, inline title validation, reordering, visibility toggle with min-1-visible guard, reset to defaults, cancel, and save.
  - Green: Implement `QuadrantSettingsDialogComponent` (`MatDialog`) and wire the Settings trigger button and `openSettingsDialog()` in `AppComponent` (persisting via `TaskPersistenceUtils.saveQuadrantConfigs()` and updating `visibleMatrixSections`).
  - Verify: Run `npm run verify` (`typecheck`, `lint`, `arch:test`, `test`).

- [x] **Task 7: E2E Acceptance Tests, Documentation & Full Verification**
  - Add Playwright acceptance tests in `smoketests/api.smoke.spec.ts` and `smoketests/matrix-cards.smoke.spec.ts` covering `AC-1` through `AC-8`.
  - Update `docs/DOMAIN.md` with `displayTitle`, `position`, `visible`, `IQuadrantConfig`, and updated invariants.
  - Run `npm run test:mutation`, `npm run verify:full` (`verify` + `build:prod` + `smoke:test`), and inspect `git diff` against `spec.md`.
