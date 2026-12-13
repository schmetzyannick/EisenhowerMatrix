---
type: "query"
date: "2026-12-12T13:24:18.540994+00:00"
question: "Why does express connect Database Entities & Tasklists to Root Package Metadata, Runtime Package Dependencies?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["express", "package.json", "TaskRouter.ts", "TasklistRouter.ts", "Server.ts"]
---

# Q: Why does express connect Database Entities & Tasklists to Root Package Metadata, Runtime Package Dependencies?

## Answer

express (ref_express, package.json:L52) is clustered into Database Entities & Tasklists because 6 of its backend consumers (TaskRouter.ts, TaskRouter.spec.ts, TasklistRouter.ts, TasklistRouter.spec.ts, ResonseUtils.ts, ResponseUtils.spec.ts) live there, plus Server.ts in Express Server & DB Init. It bridges to Root Package Metadata via package.json:L52 (package.json --imports--> express) and to Runtime Package Dependencies via express@^5.3.0 --declares--> express.

## Outcome

- Signal: useful

## Source Nodes

- express
- package.json
- TaskRouter.ts
- TasklistRouter.ts
- Server.ts