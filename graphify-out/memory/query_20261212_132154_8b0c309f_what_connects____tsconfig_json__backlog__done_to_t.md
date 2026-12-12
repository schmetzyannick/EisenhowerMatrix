---
type: "query"
date: "2026-12-12T13:21:54.268684+00:00"
question: "What connects ../tsconfig.json, Backlog, Done to the rest of the system?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Backlog", "Done", "TaskListEnum", "../tsconfig.json", "backend/tsconfig.json"]
---

# Q: What connects ../tsconfig.json, Backlog, Done to the rest of the system?

## Answer

Backlog, Done (along with Now, Delegate, Own, Trash) are enum members of TaskListEnum in shared/types/TaskListEnum.ts, each with degree 1 (case_of -> TaskListEnum, the #1 god node with 24 edges). ../tsconfig.json is the extends reference from backend/tsconfig.json to the root build config.

## Outcome

- Signal: useful

## Source Nodes

- Backlog
- Done
- TaskListEnum
- ../tsconfig.json
- backend/tsconfig.json