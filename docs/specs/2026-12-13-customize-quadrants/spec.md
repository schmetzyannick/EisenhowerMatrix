# Feature Spec: Customize Quadrant Titles and Order

- **Status:** Draft
- **Date:** 2026-12-13
- **Author:** Human / Agent
- **Issue:** [#46](https://github.com/schmetzyannick/EisenhowerMatrix/issues/46)

## 1. Problem Statement

Currently, the four Eisenhower Matrix quadrants (`Own`, `Now`, `Trash`, `Delegate`) have fixed display titles derived directly from `TaskListEnum` and fixed 2×2 grid positions hardcoded in CSS grid-areas (`app.component.scss`). Users cannot adapt quadrant terminology to their own workflow (e.g., "Urgent & Important", "Schedule", "Eliminate", or localized labels) or rearrange the spatial layout of the four quadrants.

## 2. Goals & Non-Goals

### Goals
- Allow users to customize the display title of each of the 4 matrix quadrants (`Own`, `Now`, `Trash`, `Delegate`).
- Allow users to rearrange the 4 matrix quadrants into any permutation of the 4 grid slots (`0..3`).
- Allow users to hide/show individual matrix quadrants while enforcing a minimum of 1 visible quadrant (`1..4` visible); hidden quadrants preserve their tasks in PostgreSQL and restore them when re-enabled.
- Provide a dedicated Settings modal/dialog (`MatDialog`) to edit titles, reorder quadrants, toggle visibility, save changes, cancel/discard edits, and reset to defaults in one place.
- Persist customized titles, quadrant positions, and visibility in the PostgreSQL database via the REST API so settings sync across browsers and sessions.
- Keep canonical `TaskListEnum` keys intact for all task operations (`add`, `update`, `move`, `delete`, checkbox completion) and existing task records.

### Non-Goals
- Renaming or repositioning the `Backlog` or `Done` side panels.
- Adding custom quadrants beyond the 4 canonical Eisenhower quadrants or permanently deleting quadrants/tasks (quadrants can only be hidden/shown).
- Multi-user authentication or per-user login flows (continues using the default `admin` user).
- Per-quadrant color, icon, or theme customization.

## 3. Domain Impact (DDD)

- **Bounded Contexts Touched:** `shared/types` | `backend/database` | `backend/router` | `frontend/app` | `frontend/utils` | `smoketests`
- **Ubiquitous Language Changes:**
  - Separate the canonical **List Key** (`name: TaskListEnum`, immutable) from the user-facing **Display Title** (`displayTitle: string`, defaults to `name`), **Matrix Slot Position** (`position: number | null`, where `0` = top-left, `1` = top-right, `2` = bottom-left, `3` = bottom-right; default order `Own = 0`, `Now = 1`, `Trash = 2`, `Delegate = 3`; `null` for `Backlog` and `Done`), and **Visibility** (`visible: boolean`, default `true`; always `true` for `Backlog` and `Done`).
  - Introduce `IQuadrantConfig` and `IQuadrantUpdateRequest` in `shared/types/`.
- **Invariants Affected:**
  1. `TaskList.name` remains a canonical `TaskListEnum` value (`Backlog`, `Now`, `Own`, `Delegate`, `Trash`, `Done`).
  2. Only the 4 matrix quadrants (`Own`, `Now`, `Trash`, `Delegate`) are customizable; `Backlog` and `Done` always keep their canonical titles, `visible = true`, and fixed side-panel positions.
  3. Trimmed `displayTitle` must be between 1 and 50 characters inclusive.
  4. Positions across the 4 matrix quadrants must form a bijection of `{0, 1, 2, 3}` (all four slots present, no duplicates, no out-of-range values).
  5. **Minimum 1 Visible Quadrant:** At least 1 of the 4 matrix quadrants must have `visible === true` at all times.
  6. Legacy database rows with `null` `displayTitle`, `position`, or `visible` must fall back cleanly to canonical defaults (`displayTitle = name`, default `position`, `visible = true`).

## 4. Functional Requirements

1. **Settings Trigger:** Provide an accessible Settings button (with `aria-label`, e.g., `"Quadrant settings"`) in the main application UI that opens the Quadrant Settings dialog.
2. **Settings Dialog (`MatDialog`):**
   - Displays all 4 matrix quadrants in their current slot order (`0..3`).
   - Provides a text input for each quadrant's `displayTitle` (max length 50 characters, trimmed on save, with inline validation feedback when empty/whitespace or exceeding 50 characters) and shows its canonical default name as a subtle hint/label.
   - Provides reorder controls (drag-and-drop and/or accessible move-up / move-down buttons) to rearrange the 4 quadrants across slots `0..3`.
   - Provides a visibility toggle (`MatSlideToggle` / `MatCheckbox`) per matrix quadrant; disables the toggle on the last remaining visible quadrant (with helper hint `"At least 1 quadrant must remain visible"`).
   - Provides **Save** (persists changes via API and updates UI), **Cancel** (closes dialog and discards unsaved edits), and **Reset to Defaults** (restores canonical titles `Own`, `Now`, `Trash`, `Delegate`, default slot order `0..3`, and `visible: true` for all 4 quadrants).
3. **Responsive Grid Rendering:**
   - Render only visible matrix quadrants (sorted by `position`) inside a responsive `.matrixGrid` center container that adapts cleanly to `1`, `2`, `3`, or `4` visible quadrants (`1`: full center area; `2`: 2 columns × 1 row; `3`: 2 columns × 2 rows with the 3rd quadrant spanning the bottom row; `4`: standard 2×2 grid), while `Backlog` and `Done` remain in their fixed side areas.
   - Mobile layout (`<= 800px`) renders the visible matrix quadrants in a single column in slot order, followed by `Backlog` and `Done`.
4. **Decoupled Task Operations:**
   - All frontend task operations (`addTask`, `updateTask`, `deleteTask`, `taskCheckBoxClicked`, and `AppComponent.drop()`) must be keyed strictly by canonical `TaskListEnum`, never by scraping `<h2>` `textContent` from the DOM.
5. **REST API Support:**
   - `GET /api/tasklist` includes `displayTitle`, `position`, and `visible` on each `IApiTaskList` item (falling back to defaults when `null`).
   - `PATCH /api/tasklist/quadrants` accepts an `IQuadrantUpdateRequest`, validates all invariants (including minimum 1 visible quadrant), atomically updates all 4 matrix `TaskList` rows for the `admin` user inside a transaction, and returns the updated `IQuadrantConfig[]`.

## 5. Acceptance Criteria (`Given / When / Then`)

- **AC-1 (Default Render):** Given a database with no custom quadrant settings (including legacy `null` columns), when the user loads the app, then all 4 matrix quadrants are visible by default and render with titles `Own`, `Now`, `Trash`, `Delegate` in slots `0` (top-left), `1` (top-right), `2` (bottom-left), `3` (bottom-right), and `Backlog` and `Done` remain unchanged.
- **AC-2 (Customize Titles):** Given the user opens the Quadrant Settings dialog, when they change one or more quadrant titles (e.g., `Now` → `Urgent & Important`) and click **Save**, then the matrix immediately displays the new titles and persists them across a full page reload.
- **AC-3 (Rearrange Quadrants):** Given the user opens the Quadrant Settings dialog, when they reorder the 4 quadrants (e.g., moving `Delegate` to slot `0`) and click **Save**, then the grid slots update immediately to reflect the new order and persist across a full page reload.
- **AC-4 (Task Operations After Customization):** Given quadrants have been renamed and reordered, when the user adds a task, edits its text, drags a task between two renamed quadrants, or toggles its completion checkbox, then all operations succeed and persist under the canonical `TaskListEnum` keys across a full page reload.
- **AC-5 (Reset to Defaults):** Given custom titles, a custom quadrant order, and hidden quadrants are saved, when the user opens the Settings dialog and triggers **Reset to Defaults** (and saves/confirms), then all 4 quadrants revert to `Own`, `Now`, `Trash`, `Delegate` in default slot order `[0, 1, 2, 3]` with `visible: true` and persist across a full page reload.
- **AC-6 (Cancel Discards Edits):** Given the user opens the Settings dialog and modifies titles, order, or visibility, when they click **Cancel** or dismiss the dialog, then no `PATCH /api/tasklist/quadrants` request is sent and the matrix retains its previously saved titles, order, and visibility.
- **AC-7 (Validation & Error Handling):** Given an invalid `PATCH /api/tasklist/quadrants` payload (empty/whitespace title, title > 50 chars, duplicate or missing slot positions, all 4 quadrants having `visible: false`, non-matrix list name such as `Backlog` or `Done`, or fewer/more than 4 quadrants), when sent to the backend, then the server responds with HTTP `400` without mutating the database; in the UI, **Save** is disabled while any title is invalid and the last visible quadrant's visibility toggle cannot be turned off.
- **AC-8 (Hide/Show Quadrants & Minimum 1 Visible):** Given the board has tasks in `Trash`, when the user hides `Trash` in Settings and clicks **Save**, then `Trash` is no longer rendered (the remaining 3 quadrants adapt cleanly and persist across a full page reload); when the user re-enables `Trash`, its previously saved tasks reappear; and when only 1 quadrant remains visible, the UI prevents hiding it and the backend rejects an all-hidden payload with HTTP `400`.

## 6. Edge Cases & Error Handling

- **Empty / Whitespace / Over-Length Titles:** Leading and trailing whitespace is trimmed. Empty/whitespace-only titles or titles > 50 characters fail validation (HTTP `400` on backend; inline validation error and disabled Save button in UI).
- **Duplicate Display Titles:** Allowed, because canonical `TaskListEnum` remains the unique identifier for task routing and persistence.
- **Special / HTML Characters:** Titles containing `<`, `>`, `&`, quotes, or Unicode/emoji are rendered safely as plain text via Angular template interpolation (`{{ ... }}`) without XSS risk.
- **Partial / Legacy Database Rows:** If `displayTitle`, `position`, or `visible` is `null` in PostgreSQL (e.g., existing rows altered via `sync({alter: true})`), `GET /api/tasklist` and frontend loading fall back to `name`, `DEFAULT_QUADRANT_POSITIONS`, and `true`.
- **Hiding Quadrants with Tasks:** Hiding a quadrant only sets `visible = false` on its `TaskList` row; all `Task` rows referencing that `taskListId` remain untouched in PostgreSQL and reappear automatically when the quadrant is made visible again.
- **Backend Save Failure:** If `PATCH /api/tasklist/quadrants` fails (network or 4xx/5xx error), the error is logged via `Logger.error`, an error message is surfaced in the dialog, and the user's unsaved edits remain intact so they can retry or cancel.
- **Existing Tasks:** Renaming or reordering quadrants never alters `Task.taskListId`, `TaskList.name`, or `Task.priorityInList`.
