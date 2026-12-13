# Technical Plan: Task Due Date (Issue #14)

- **Spec:** `./spec.md`
- **Status:** Draft

## 1. Technical Design Summary

- Represent due dates as calendar-only strings (`YYYY-MM-DD`) or `null` (default `null`) across the shared contract, PostgreSQL (`DATEONLY`), and Angular UI.
- Use Angular Material's built-in `MatDatepickerModule` with `provideNativeDateAdapter()` so no new npm dependencies are introduced and Angular production bundle budgets remain within limits.
- Render a compact calendar icon toggle (`matSuffix`) on each `TaskComponent` card, with a hidden `<input [matDatepicker]="dueDatePicker">` and a compact due-date pill + clear button shown only when `dueDate !== null`.
- Enforce a strict 5-tuple `ApiTaskTuple` (`[string, string, boolean, number, string | null]`) in `shared/types/` so TypeScript and `isIApiTask()` catch any stale 4-tuple usages at compile time and runtime.

## 2. Shared Contract & API Changes

- **`shared/types/IApiTask.ts`:**
  - Export `type ApiTaskTuple = [string, string, boolean, number, string | null];`.
  - Update `IApiTask.task` to `ApiTaskTuple`.
  - Export `isValidDueDate(value: unknown): value is string | null` checking `value === null` or strict `^\d{4}-\d{2}-\d{2}$` matching a real calendar date.
  - Update `isIApiTask(obj: unknown): obj is IApiTask` to require `task.length === 5` and `isValidDueDate(task[4])`.
- **`shared/types/IApiTaskList.ts`:**
  - Update `IApiTaskList.tasks` to `ApiTaskTuple[]`.
- **REST Endpoints:**
  - `GET /api/tasklist` — returns 5-tuples `[task.name, task.description, task.status, task.priorityInList, task.dueDate ?? null]`.
  - `PUT /api/task` — creates task with `dueDate: task.task[4]`.
  - `PATCH /api/task` — updates `description`, `status`, `priorityInList`, and `dueDate: task.task[4]`.
  - `POST /api/task` — moves task and updates `description`, `status`, `priorityInList`, `dueDate: task.task[4]`, and `taskListId`.
  - `DELETE /api/task` — validates 5-tuple via `isIApiTask()`.
  - Invalid payloads (including 4-tuples or invalid `dueDate`) return HTTP `404` `{ error: "Please provide a proper task!" }`.

## 3. Persistence & Schema Impact

- **`backend/src/database/Task.ts`:**
  - Add nullable column:
    ```ts
    dueDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        defaultValue: null,
    },
    ```
  - Add `public dueDate!: string | null;` property with JSDoc.
  - Existing `dbInstance.sync({force: false, alter: true})` in `backend/src/Server.ts` applies the nullable column without dropping existing rows.

## 4. Files to Create / Modify

- `shared/types/IApiTask.ts` — add `ApiTaskTuple`, `isValidDueDate()`, and 5-tuple validation in `isIApiTask()`.
- `shared/types/IApiTask.spec.ts` — test 5-tuples, valid/invalid calendar dates, and 4-tuple rejection.
- `shared/types/IApiTaskList.ts` — use `ApiTaskTuple[]`.
- `backend/src/database/Task.ts` — add nullable `dueDate` (`DataTypes.DATEONLY`) column and field.
- `backend/src/router/TaskRouter.ts` — persist `task.task[4]` on `PUT`, `PATCH`, and `POST`.
- `backend/src/router/TaskRouter.spec.ts` — update fixtures to 5-tuples and assert `dueDate` persistence and validation.
- `backend/src/router/TasklistRouter.ts` — map `task.dueDate ?? null` into `GET /api/tasklist` 5-tuples.
- `backend/src/router/TasklistRouter.spec.ts` — assert 5-tuple output with set and `null` due dates.
- `frontend/src/utils/ITask.ts` — add `dueDate: string | null`.
- `frontend/src/utils/TaskSection.ts` — update `taskList` to `ApiTaskTuple[]`.
- `frontend/src/utils/TaskPersistenceUtils.ts` — preserve `task[4]` (`dueDate`) during `loadAllTaskSections()` re-indexing.
- `frontend/src/utils/TaskPersistenceUtils.spec.ts` — verify `dueDate` is preserved on reload/re-indexing.
- `frontend/src/app/task/task.component.ts` — add `MatDatepickerModule`, `provideNativeDateAdapter()`, `dueDate` input, datepicker/clear handlers, and local overdue/due-today status helper.
- `frontend/src/app/task/task.component.html` — add compact calendar icon toggle, hidden date input, due-date pill, clear button, and explicit `aria-label`s (`Set due date`, `Clear due date`, `Delete task`).
- `frontend/src/app/task/task.component.scss` — style due-date pill, overdue (red) / due-today (amber) states, and suppressed Done state.
- `frontend/src/app/task/task.component.spec.ts` — unit test setting/clearing due date and urgency class computation.
- `frontend/src/app/app.component.ts` — initialize `dueDate: null` in `addTask()`, update 5-tuple payloads in `deleteTask()`, `updateTask()`, `drop()`, and `updatePositions()`.
- `frontend/src/app/app.component.html` — bind `[dueDate]="task[4]"` on `<app-task>` in all 6 sections.
- `frontend/src/app/app.component.spec.ts` — update tuple assertions to 5-tuples and test `dueDate` updates.
- `docs/DOMAIN.md` — document `Due Date` and 5-tuple Domain Invariant #2.
- `smoketests/api.smoke.spec.ts` — update to 5-tuples and test `dueDate` CRUD lifecycle + invalid date rejection.
- `smoketests/matrix-cards.smoke.spec.ts` — update delete selector to `button[aria-label="Delete task"]` and test setting, persisting, and clearing a due date via UI.

### Key Pitfalls to Guard Against
1. `TaskPersistenceUtils.loadAllTaskSections()` must carry `task[4]` across the delete-and-reinsert loop so reload does not wipe due dates.
2. `smoketests/matrix-cards.smoke.spec.ts` previously used `cardBackInBacklog.locator("button").click()` for delete; once the card has multiple buttons, it must target `button[aria-label="Delete task"]`.

## 5. Verification Strategy (Testing Pyramid)

- **Unit / TDD Tests:**
  - `shared/types/IApiTask.spec.ts` (Vitest): valid 5-tuples (`null`, `YYYY-MM-DD`, leap year), invalid 4-tuples, invalid calendar dates.
  - `frontend/src/utils/TaskPersistenceUtils.spec.ts`, `task.component.spec.ts`, `app.component.spec.ts` (Angular Vitest): date selection/clearing, local YYYY-MM-DD formatting, urgency classes, reload preservation.
- **Contract Tests:**
  - `backend/src/router/TaskRouter.spec.ts` & `TasklistRouter.spec.ts` (Vitest + Supertest): `PUT`, `PATCH`, `POST`, `DELETE`, `GET` with 5-tuples and invalid `dueDate` rejection.
- **E2E / Acceptance Tests:**
  - `smoketests/api.smoke.spec.ts` & `smoketests/matrix-cards.smoke.spec.ts` (Playwright against built server + PostgreSQL): covers `AC-1` through `AC-5`.
- **Deterministic Gates:**
  - `npm run verify` (`typecheck`, `lint`, `arch:test`, `test`)
  - `npm run build:prod`
  - `npm run verify:full` (`verify` + `build:prod` + `smoke:test`)
