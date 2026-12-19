# Feature Spec: Task Due Date (Issue #14)

- **Status:** Draft
- **Date:** 2026-12-13
- **Author:** Human / Agent

## 1. Problem Statement

Users currently cannot assign deadlines to tasks in the Eisenhower Matrix (`github.com/schmetzyannick/EisenhowerMatrix/issues/14`). Without a due date, it is harder to distinguish time-sensitive items within quadrants or spot overdue tasks at a glance. Every task should support an optional due date via a date picker, defaulting to no due date (`null`).

## 2. Goals & Non-Goals

### Goals
- Support an optional due date (`YYYY-MM-DD | null`, defaulting to `null`) on every task, persisted in PostgreSQL.
- Provide a compact Angular Material Datepicker toggle (calendar icon) on each task card; once a due date is set, display a compact due-date pill with a quick clear button.
- Highlight tasks visually when **overdue** (`dueDate < today`) or **due today** (`dueDate === today`), provided the task is not in `Done`.
- Update the shared API contract (`IApiTask` / `IApiTaskList`) to a strict 5-tuple `[frontendId, text, doneState, priorityInList, dueDate]` validated by `isIApiTask()`.
- Preserve `dueDate` across page reloads, drag-and-drop quadrant moves, intra-list reordering, and Done/Backlog checkbox toggling.

### Non-Goals
- Time-of-day or timezone-specific timestamps (due dates are calendar dates only).
- Push/email notifications, reminders, or calendar integrations.
- Automatic sorting or re-ordering by due date (manual `priorityInList` remains the sole sort order).
- Recurring tasks or due-date ranges.

## 3. Domain Impact (DDD)

- **Bounded Contexts Touched:** `shared/types` | `backend/database` | `backend/router` | `frontend/utils` | `frontend/app` | `smoketests`
- **Ubiquitous Language Changes:**
  - **Due Date:** Optional calendar date (`YYYY-MM-DD | null`, default `null`) attached to a `Task`, `ITask`, and `ApiTaskTuple`.
  - Sync `docs/DOMAIN.md` to reflect the 5-tuple wire contract and `Task.dueDate` column.
- **Invariants Affected:**
  - **Domain Invariant #2 (Wire Contract):** Every task over the API is a strict 5-tuple `[string, string, boolean, number, string | null]` (`[frontendId, text, doneState, priorityInList, dueDate]`), validated by `isIApiTask()`.
  - The 5th element (`dueDate`) must be either `null` or a valid calendar date string in `YYYY-MM-DD` format.

## 4. Functional Requirements

1. New tasks created in any section default to `dueDate = null` (no due date).
2. Every task card renders a compact calendar icon button (`Set due date`) that opens an Angular Material Datepicker.
3. Selecting a date formats it as local `YYYY-MM-DD`, updates the task, and persists it via `PATCH /api/task`.
4. When `dueDate` is set, the task card displays a compact due-date pill alongside a clear button (`Clear due date`) that resets `dueDate` to `null` and persists via `PATCH /api/task`.
5. Non-Done tasks (`!doneState`) display distinct urgency styling when `dueDate < localToday` (overdue) or `dueDate === localToday` (due today); tasks with `doneState === true` suppress urgency highlighting.
6. `dueDate` is preserved during `GET /api/tasklist`, `PUT /api/task`, `PATCH /api/task`, `POST /api/task` (drag-and-drop moves and Done/Backlog checkbox toggles), and `TaskPersistenceUtils.loadAllTaskSections()` reload re-indexing.

## 5. Acceptance Criteria (`Given / When / Then`)

- **AC-1 (Default no due date):** Given a user adds a new task to any quadrant, when the task is created, then `dueDate` is `null` in the UI and PostgreSQL, and no due-date pill is displayed.
- **AC-2 (Set & persist due date):** Given an existing task, when the user opens the calendar icon datepicker and selects a date, then the task displays the due-date pill, sends `PATCH /api/task` with `YYYY-MM-DD`, and retains the due date after page reload, drag-and-drop across quadrants, intra-list reordering, and Done/Backlog toggling.
- **AC-3 (Clear due date):** Given a task with a due date set, when the user clicks the clear button on the due-date pill, then `dueDate` resets to `null`, sends `PATCH /api/task` with `null`, hides the pill, and persists as `null` across page reload.
- **AC-4 (Urgency highlighting):** Given a task with a due date in a non-Done section, when `dueDate < localToday` it displays overdue styling, when `dueDate === localToday` it displays due-today styling, and when `doneState === true` (in `Done`) urgency styling is suppressed.
- **AC-5 (API validation):** Given a client sends a 4-tuple or an invalid `dueDate` (e.g., `"2026-02-30"`, `"not-a-date"`, `123`) to `/api/task`, when validated by `isIApiTask()`, then the backend responds with HTTP `404` and `{ "error": "Please provide a proper task!" }`.

## 6. Edge Cases & Error Handling

- **Timezone-safe date formatting:** Convert `Date` objects from `MatDatepicker` using local year/month/day (`getFullYear()`, `getMonth() + 1`, `getDate()`) rather than `toISOString()`, avoiding off-by-one-day UTC shifts.
- **Calendar validity:** `isValidDueDate()` must reject syntactically matching but non-existent calendar dates such as `"2026-02-30"`, `"2026-02-29"` (non-leap year), or `"2026-13-01"`, while accepting leap-year `"2024-02-29"`.
- **Existing database rows:** Sequelize `sync({force: false, alter: true})` adds a nullable `DATEONLY` column defaulting to `NULL`, keeping existing tasks valid with no due date.
- **Reload re-indexing:** `TaskPersistenceUtils.loadAllTaskSections()` deletes and re-inserts tasks with normalized `Task<counter>` IDs; it must forward `task[4]` (`dueDate`) so existing due dates are not lost on reload.
- **Failure modes:** Invalid `IApiTask` payloads return HTTP `404` via `ResponseUtils.sendResponseUserError`; unexpected database errors propagate to Express 5 error middleware and return HTTP `500`.
