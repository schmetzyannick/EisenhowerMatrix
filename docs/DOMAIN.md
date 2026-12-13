# Domain Model (`EisenhowerMatrix` DDD Reference)

Authoritative reference for the ubiquitous language, bounded contexts, dependency rules, and domain invariants of `EisenhowerMatrix`.

## 1. Ubiquitous Language

| Term | Code Symbol & Location | Meaning |
| :--- | :--- | :--- |
| **Task List / Quadrant** | `TaskListEnum` (`shared/types/TaskListEnum.ts`) | Canonical Eisenhower buckets: `Backlog`, `Now`, `Own`, `Delegate`, `Trash`, `Done`. |
| **Task** | `Task` (`backend/src/database/Task.ts`) | Persisted task entity (`tasks` table): `id`, `name` (frontend ID), `description` (user text), `status` (boolean done state), `priorityInList` (integer, default `-1`), `dueDate` (nullable `DATEONLY` `YYYY-MM-DD`, default `null`), `taskListId`. |
| **TaskList (Entity)** | `TaskList` (`backend/src/database/TaskList.ts`) | Persisted list entity (`tsaklists` table — legacy name; do not rename without migration): `id`, `name: TaskListEnum`, `userId`. |
| **User** | `User` (`backend/src/database/User.ts`) | Persisted user (`users` table): `id`, `name`, `passwordHash` (default seeded user: `admin`). |
| **API Task DTO** | `IApiTask` (`shared/types/IApiTask.ts`) | Wire contract for a single task: `{ name: TaskListEnum, task: [frontendId, text, doneState, priorityInList, dueDate] }`, validated at runtime by `isIApiTask()`. |
| **API TaskList DTO** | `IApiTaskList` (`shared/types/IApiTaskList.ts`) | Wire contract for a list: `{ name: TaskListEnum, tasks: Array<[frontendId, text, doneState, priorityInList, dueDate]> }`. |
| **Task Section** | `TaskSection` (`frontend/src/utils/TaskSection.ts`) | Frontend UI model pairing a `TaskListEnum` title with its ordered list of 5-tuple tasks (`ApiTaskTuple[]`). |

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
2. **5-Tuple Wire Contract:** Every task over the API is a 5-tuple `[string, string, boolean, number, string | null]` (`[frontendId, text, doneState, priorityInList, dueDate]`), validated by `isIApiTask()` and `isValidDueDate()`.
3. **Ownership Hierarchy:** Every `Task` references a `TaskList` (`taskListId`), and every `TaskList` references a `User` (`userId`).
4. **Default Priority & Due Date:** Unprioritized tasks default `priorityInList` to `-1`, and tasks without a deadline default `dueDate` to `null`.
