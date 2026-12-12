---
type: "query"
date: "2026-12-12T13:23:27.408887+00:00"
question: "Should Frontend App & Persistence be split into smaller, more focused modules?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["AppComponent", "TaskPersistenceUtils", "TaskListEnum", "TaskSection", "Logger"]
---

# Q: Should Frontend App & Persistence be split into smaller, more focused modules?

## Answer

Yes: TaskPersistenceUtils is an API client wrapper talking to the backend and should be decoupled from AppComponent (breaking the 2-file import cycle app.component.ts -> TaskPersistenceUtils.ts -> app.component.ts), while shared/types (TaskListEnum, IApiTask, IApiTaskList) and frontend utilities (Logger, TaskSection) sit in separate layers.

## Outcome

- Signal: useful

## Source Nodes

- AppComponent
- TaskPersistenceUtils
- TaskListEnum
- TaskSection
- Logger