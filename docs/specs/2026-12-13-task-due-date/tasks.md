# Task Checklist: Task Due Date (Issue #14)

- **Spec:** `./spec.md`
- **Plan:** `./plan.md`

Execute tasks in order using **TDD (Red → Green → Refactor)**. Mark `[x]` only after deterministic verification passes.

## Tasks

- [x] **Task 1: Shared Kernel 5-Tuple Contract & `isValidDueDate`**
  - Red: Update `shared/types/IApiTask.spec.ts` with failing tests for 5-tuple validation, `null` and `YYYY-MM-DD` due dates, leap-year/calendar validation, and 4-tuple rejection.
  - Green: Update `shared/types/IApiTask.ts` (`ApiTaskTuple`, `isValidDueDate`, `isIApiTask`) and `shared/types/IApiTaskList.ts`.
  - Verify: Run `npm run backend:test` and `npm run lint`.

- [x] **Task 2: Backend Persistence & Router Support**
  - Red: Update `backend/src/router/TaskRouter.spec.ts` and `backend/src/router/TasklistRouter.spec.ts` with 5-tuple expectations for `dueDate` on `PUT`, `PATCH`, `POST`, `DELETE`, and `GET /api/tasklist`.
  - Green: Add nullable `dueDate` (`DataTypes.DATEONLY`) to `backend/src/database/Task.ts` and wire `task.task[4]` / `task.dueDate ?? null` in `TaskRouter.ts` and `TasklistRouter.ts`.
  - Verify: Run `npm run backend:test`, `npm run lint`, and `npm run arch:test`.

- [x] **Task 3: Frontend Domain Models & Persistence Utils**
  - Red: Update `frontend/src/utils/TaskPersistenceUtils.spec.ts` to assert `dueDate` is preserved during `loadAllTaskSections()` re-indexing and sent in 5-tuple API calls.
  - Green: Update `frontend/src/utils/ITask.ts`, `frontend/src/utils/TaskSection.ts`, and `frontend/src/utils/TaskPersistenceUtils.ts`.
  - Verify: Run `npm run frontend:test -- --watch=false` and `npm run lint`.

- [x] **Task 4: TaskComponent Compact Material Datepicker & Urgency Styling**
  - Red: Update `frontend/src/app/task/task.component.spec.ts` with failing tests for `dueDate` input, date selection/clearing emission, and overdue/due-today/Done styling classes.
  - Green: Update `frontend/src/app/task/task.component.ts`, `task.component.html`, and `task.component.scss` with `MatDatepickerModule`, `provideNativeDateAdapter()`, compact calendar icon toggle, due-date pill + clear button, and urgency styles.
  - Verify: Run `npm run frontend:test -- --watch=false` and `npm run lint`.

- [x] **Task 5: AppComponent 5-Tuple Wiring & Template Binding**
  - Red: Update `frontend/src/app/app.component.spec.ts` for 5-tuple tasks (`dueDate = null` on `addTask()`, `dueDate` propagation in `updateTask()`, `drop()`, and `taskCheckBoxClicked()`).
  - Green: Update `frontend/src/app/app.component.ts` and `frontend/src/app/app.component.html` (`[dueDate]="task[4]"` across all 6 sections).
  - Verify: Run `npm run verify`.

- [ ] **Task 6: Domain Docs, E2E Acceptance Tests & Final Verification**
  - [x] Update `docs/DOMAIN.md` for `Due Date` and the 5-tuple wire contract.
  - [x] Update `smoketests/api.smoke.spec.ts` and `smoketests/matrix-cards.smoke.spec.ts` (including `button[aria-label="Delete task"]` selector) to cover `AC-1` through `AC-5`.
  - [ ] Run `npm run verify:full` (`verify` + `build:prod` + `smoke:test`) — `verify` and `build:prod` passed; `smoke:test` requires a running PostgreSQL instance.
  - [x] Inspect `git diff` against `./spec.md`.
