# Technical Plan: Customize Quadrant Titles and Order

- **Spec:** `./spec.md`
- **Status:** Draft

## 1. Technical Design Summary

1. **Canonical Key vs. Presentation Metadata:** Keep `TaskList.name` (`TaskListEnum`) as the immutable domain key for all task CRUD/move operations, while adding `displayTitle`, `position`, and `visible` for presentation.
2. **Non-Destructive Schema Evolution:** Add nullable `displayTitle` (`STRING(50)`), nullable `position` (`INTEGER`), and `visible` (`BOOLEAN`, default `true`) columns to `TaskList` (`tsaklists` table) so Sequelize `sync({force: false, alter: true})` upgrades existing databases without data loss.
3. **Transactional API Update:** Expose `PATCH /api/tasklist/quadrants` on `TaskListRouter`, validated by a shared runtime type guard `isIQuadrantUpdateRequest()`, updating all 4 matrix `TaskList` rows for `admin` atomically inside `sequelize.transaction(...)`.
4. **Decoupled Frontend Grid & Drag-and-Drop:**
   - Replace the existing DOM-scraping pitfall in `AppComponent.drop()` (`(titleContainer?.firstChild as HTMLParagraphElement).textContent`) with direct canonical `TaskListEnum` bindings (e.g., `cdkDropListData` / explicit list key parameter or `[id]`/`[attr.data-list-name]`), so renaming a quadrant never breaks drag-and-drop.
   - Render only visible matrix sections (sorted by `position`) inside a responsive `.matrixGrid` center container with `cdkDropListGroup` (so dynamically shown/hidden quadrants stay connected for drag-and-drop) that adapts cleanly to 1, 2, 3, or 4 visible quadrants (`Backlog` and `Done` remain fixed in their side areas).
5. **Settings Modal (`MatDialog`):** Create `QuadrantSettingsDialogComponent` using Angular Material (`MatDialogModule`, `MatFormFieldModule`, `MatInputModule`, `MatButtonModule`, `MatIconModule`, `MatSlideToggleModule`) and `DragDropModule` (plus move up/down buttons for accessibility) to edit titles, reorder slots, toggle visibility (disabling the toggle on the last remaining visible quadrant), cancel, or reset to defaults.

## 2. Shared Contract & API Changes

- **New `shared/types/IQuadrantConfig.ts`:**
  - `MAX_QUADRANT_TITLE_LENGTH = 50`
  - `MATRIX_QUADRANTS: readonly TaskListEnum[] = [TaskListEnum.Own, TaskListEnum.Now, TaskListEnum.Trash, TaskListEnum.Delegate]`
  - `DEFAULT_QUADRANT_POSITIONS: Record<TaskListEnum, number | null>` (`Own: 0, Now: 1, Trash: 2, Delegate: 3, Backlog: null, Done: null`)
  - `IQuadrantConfig`: `{ name: TaskListEnum; displayTitle: string; position: number; visible: boolean }`
  - `IQuadrantUpdateRequest`: `{ quadrants: IQuadrantConfig[] }`
  - `isIQuadrantUpdateRequest(obj: unknown): obj is IQuadrantUpdateRequest` — verifies `quadrants` is an array of length 4, every `name` is a unique member of `MATRIX_QUADRANTS`, every `displayTitle` is a string whose trimmed length is `1..50`, `position` values form a bijection of `{0, 1, 2, 3}`, every `visible` is a `boolean`, and `quadrants.some((q) => q.visible)` is `true` (minimum 1 visible quadrant).
- **Updated `shared/types/IApiTaskList.ts`:**
  - Add optional `displayTitle?: string;`, `position?: number | null;`, and `visible?: boolean;` to `IApiTaskList` (backwards-compatible with existing contract).
- **Backend REST Endpoints (`backend/src/router/TasklistRouter.ts`):**
  - `GET /api/tasklist`: returns `{ taskLists: IApiTaskList[] }` including `displayTitle: list.displayTitle ?? list.name`, `position: list.position ?? DEFAULT_QUADRANT_POSITIONS[list.name]`, and `visible: list.visible ?? true`.
  - `PATCH /api/tasklist/quadrants`:
    - Request body: `IQuadrantUpdateRequest`
    - Validation failure: `400 { error: string }`
    - User or any matrix `TaskList` missing: `404 { error: string }`
    - Success: `200 { quadrants: IQuadrantConfig[] }` with trimmed `displayTitle`, `position`, and `visible` values persisted in a transaction.

## 3. Persistence & Schema Impact

- **`backend/src/database/TaskList.ts` (`tsaklists` table — do not rename):**
  - Add `displayTitle`: `{ type: DataTypes.STRING(50), allowNull: true, defaultValue: null }`
  - Add `position`: `{ type: DataTypes.INTEGER, allowNull: true, defaultValue: null }`
  - Add `visible`: `{ type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }`
  - Existing rows default to `null` (`displayTitle`/`position`) and `true` (`visible`) and fall back to canonical defaults at read time until customized.

## 4. Files to Create / Modify

- `shared/types/IQuadrantConfig.ts` — `IQuadrantConfig`, `IQuadrantUpdateRequest`, quadrant constants, and `isIQuadrantUpdateRequest()` guard.
- `shared/types/IQuadrantConfig.spec.ts` — Vitest unit/contract tests for `isIQuadrantUpdateRequest()` and defaults.
- `shared/types/IApiTaskList.ts` — add optional `displayTitle` and `position` fields.
- `backend/src/database/TaskList.ts` — add `displayTitle`, `position`, and `visible` columns.
- `backend/src/router/TasklistRouter.ts` — include `displayTitle`/`position`/`visible` in `GET /api/tasklist` and add `PATCH /api/tasklist/quadrants`.
- `backend/src/router/TasklistRouter.spec.ts` — Supertest/Vitest contract tests for `GET /api/tasklist` and `PATCH /api/tasklist/quadrants`.
- `frontend/src/utils/TaskSection.ts` — add `displayTitle: string`, `position: number | null`, and `visible: boolean` fields (defaulting `displayTitle` to `sectionTitle` and `visible` to `true`).
- `frontend/src/utils/TaskPersistenceUtils.ts` — hydrate `displayTitle`/`position`/`visible` on load and add `saveQuadrantConfigs(quadrants: IQuadrantConfig[])`.
- `frontend/src/app/quadrant-settings-dialog/quadrant-settings-dialog.component.ts` — standalone `MatDialog` component for editing titles, reordering, toggling visibility (min 1 visible), and resetting to defaults.
- `frontend/src/app/quadrant-settings-dialog/quadrant-settings-dialog.component.html` — dialog template with form inputs, reorder controls, visibility toggles, and action buttons.
- `frontend/src/app/quadrant-settings-dialog/quadrant-settings-dialog.component.scss` — dialog layout styling.
- `frontend/src/app/quadrant-settings-dialog/quadrant-settings-dialog.component.spec.ts` — Angular unit tests for validation, reordering, visibility min-1 guard, reset, and save/cancel results.
- `frontend/src/app/app.component.ts` — add `visibleMatrixSections` getter/list sorted by `position`, `openSettingsDialog()`, and refactor `drop()` to use canonical `TaskListEnum` keys instead of DOM `textContent`.
- `frontend/src/app/app.component.html` — add Settings button, render visible matrix quadrants dynamically inside `.matrixGrid` with `cdkDropListGroup` and `{{ section.displayTitle }}`, and bind canonical `section.sectionTitle` for drop/task handlers.
- `frontend/src/app/app.component.scss` — style `.matrixGrid` to adapt cleanly to `1`, `2`, `3`, or `4` visible quadrants across desktop, tablet, and mobile breakpoints.
- `frontend/src/app/app.component.spec.ts` — unit tests for dynamic quadrant ordering, custom titles, `1..4` visible quadrants, and `drop()` with renamed quadrants.
- `smoketests/api.smoke.spec.ts` — E2E API contract test for `PATCH /api/tasklist/quadrants` (including all-hidden `400` rejection) and `GET /api/tasklist`.
- `smoketests/matrix-cards.smoke.spec.ts` — E2E UI tests for `AC-1` through `AC-8` (customize titles, reorder, hide/show preserving tasks + min-1 guard, task operations after rename/reorder, reset, cancel, reload persistence).
- `docs/DOMAIN.md` — document `displayTitle`, `position`, `visible`, `IQuadrantConfig`, and the new invariants.

## 5. Verification Strategy (Testing Pyramid)

- **Unit / TDD Tests:**
  - `shared/types/IQuadrantConfig.spec.ts`: valid payloads, trimming, empty/whitespace, >50 chars, duplicate positions, missing quadrants, all-hidden (`visible: false` on all 4), non-matrix lists (`Backlog`/`Done`).
  - `frontend/src/app/quadrant-settings-dialog/quadrant-settings-dialog.component.spec.ts`: initial order, title validation, reorder up/down, visibility toggle disablement on last visible quadrant, reset to defaults, cancel/save outputs.
  - `frontend/src/app/app.component.spec.ts`: `drop()` between renamed quadrants uses canonical `TaskListEnum`; grid renders only `visible` quadrants in `position` order (1–4 quadrants).
- **Contract Tests:**
  - `backend/src/router/TasklistRouter.spec.ts`: Supertest tests for `GET /api/tasklist` fallback defaults and `PATCH /api/tasklist/quadrants` (`200`, `400` including all-hidden, `404`, transaction rollback on error).
- **Mutation Testing:**
  - `npm run test:mutation` (Stryker covers `shared/types` and `backend/src/router`).
- **E2E / Acceptance Tests:**
  - `smoketests/api.smoke.spec.ts` & `smoketests/matrix-cards.smoke.spec.ts` covering `AC-1`..`AC-8`.
- **Deterministic Gates:**
  - `npm run verify` (`typecheck`, `lint`, `arch:test`, `test`)
  - `npm run test:coverage`
  - `npm run build:prod`
  - `npm run verify:full`
