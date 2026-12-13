# Domain Model (`EisenhowerMatrix` DDD Reference)

Authoritative reference for the ubiquitous language, bounded contexts, dependency rules, and domain invariants of `EisenhowerMatrix`.

## 1. Ubiquitous Language

| Term | Code Symbol & Location | Meaning |
| :--- | :--- | :--- |
| **Task List / Quadrant** | `TaskListEnum` (`shared/types/TaskListEnum.ts`) | Canonical Eisenhower buckets: `Backlog`, `Now`, `Own`, `Delegate`, `Trash`, `Done`. |
| **Task** | `Task` (`backend/src/database/Task.ts`) | Persisted task entity (`tasks` table): `id`, `name` (frontend ID), `description` (user text), `status` (boolean done state), `priorityInList` (integer, default `-1`), `taskListId`. |
| **TaskList (Entity)** | `TaskList` (`backend/src/database/TaskList.ts`) | Persisted list entity (`tsaklists` table — legacy name; do not rename without migration): `id`, `name: TaskListEnum`, `displayTitle` (nullable, max 50), `position` (nullable `0..3` for matrix quadrants), `visible` (boolean, default `true`), `userId`. |
| **User** | `User` (`backend/src/database/User.ts`) | Persisted user (`users` table): `id`, `name`, `passwordHash` (default seeded user: `admin`). |
| **API Task DTO** | `IApiTask` (`shared/types/IApiTask.ts`) | Wire contract for a single task: `{ name: TaskListEnum, task: [frontendId, text, doneState, priorityInList] }`, validated at runtime by `isIApiTask()`. |
| **API TaskList DTO** | `IApiTaskList` (`shared/types/IApiTaskList.ts`) | Wire contract for a list: `{ name: TaskListEnum, tasks: Array<[frontendId, text, doneState, priorityInList]>, displayTitle?, position?, visible? }`. |
| **Quadrant Config DTO** | `IQuadrantConfig` / `IQuadrantUpdateRequest` (`shared/types/IQuadrantConfig.ts`) | Wire contract for matrix quadrant customization (`name`, `displayTitle`, `position`, `visible`), validated at runtime by `isIQuadrantUpdateRequest()`. |
| **Task Section** | `TaskSection` (`frontend/src/utils/TaskSection.ts`) | Frontend UI model pairing a canonical `TaskListEnum` key (`title`), `displayTitle`, `position`, `visible`, and its ordered list of task tuples. |
| **Quadrant Settings Dialog** | `QuadrantSettingsDialogComponent` (`frontend/src/app/quadrant-settings-dialog/`) | Angular Material dialog (`MatDialog`) for editing matrix quadrant titles, slot order, and visibility. |

## 2. Bounded Contexts & Dependency Direction

```text
  frontend/src (Presentation & UI State) ──▶ shared/types (Shared Kernel) ◀── backend/src/router (API Transport)
                                                   ▲                                    │
                                                   │                                    ▼
                                                   └──────────────────────── backend/src/database (Persistence)
                                                                                        │
                                                                                        ▼
                                                                             backend/src/utils (Utilities)
```

### Allowed Dependencies

- **`shared/types/` (Shared Kernel):** Zero internal dependencies. Never imports `backend/`, `frontend/`, or `smoketests/`.
- **`backend/src/router/` (API / Transport):** May import `backend/src/database/`, `backend/src/utils/`, and `shared/types/`.
- **`backend/src/database/` (Persistence):** May import `shared/types/` and `backend/src/utils/`. Must **never** import `backend/src/router/`.
- **`backend/src/utils/` (Utilities):** Cross-cutting helpers. Must **never** import `backend/src/router/` or `backend/src/database/`.
- **`frontend/src/` (Presentation):** May import `shared/types/`. Must **never** import `backend/`.

## 3. Domain Invariants

1. **Valid List Names:** Every `TaskList` and API payload `name` must belong to `TaskListEnum`.
2. **4-Tuple Wire Contract:** Every task over the API is a 4-tuple `[string, string, boolean, number]` (`[frontendId, text, doneState, priorityInList]`), validated by `isIApiTask()`.
3. **Ownership Hierarchy:** Every `Task` references a `TaskList` (`taskListId`), and every `TaskList` references a `User` (`userId`).
4. **Default Priority:** Unprioritized tasks default `priorityInList` to `-1`.
5. **Customizable Matrix Quadrants Only:** Only `Own`, `Now`, `Trash`, and `Delegate` (`MATRIX_QUADRANTS`) are customizable; `Backlog` and `Done` always keep their canonical titles, `visible = true`, and fixed side-panel positions.
6. **Display Title Bounds:** Trimmed `displayTitle` must be between `1` and `50` characters inclusive (`MAX_QUADRANT_TITLE_LENGTH`).
7. **Position Bijection:** Matrix quadrant `position` values must form a bijection of `{0, 1, 2, 3}` (default: `Own = 0`, `Now = 1`, `Trash = 2`, `Delegate = 3`).
8. **Minimum 1 Visible Quadrant:** At least 1 of the 4 matrix quadrants must have `visible === true` at all times.
9. **Legacy Null Fallbacks:** Rows with `null` `displayTitle`, `position`, or `visible` fall back to `name`, `DEFAULT_QUADRANT_POSITIONS[name]`, and `true`.
