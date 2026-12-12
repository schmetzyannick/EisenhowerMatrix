# Graph Report - EisenhowerMatrix  (2026-12-12)

## Corpus Check
- 58 files · ~12,255 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 9, .scss 4, .ico 1)

## Summary
- 476 nodes · 758 edges · 41 communities (28 shown, 13 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e0283101`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- TaskListEnum
- with
- Server.ts
- Server
- dependencies
- TaskComponent
- compilerOptions
- scripts
- compilerOptions
- package.json
- eslint.config.mjs
- devDependencies
- options
- frontend
- Q: Why does @playwright/test connect Docs, Installer & Smoke Tests to Root Package Metadata?
- updates
- Q: What connects ../tsconfig.json, Backlog, Done to the rest of the system?
- Q: Should Frontend App & Persistence be split into smaller, more focused modules?
- @playwright/test
- webpack.config.js
- Frontend
- Q: Why does scripts connect NPM Build & Test Scripts to Root Package Metadata?
- Q: Should GitHub Actions CI Workflow be split into smaller, more focused modules?
- EisenhowerMatrix End-to-End Smoke Tests
- Q: Why does express connect Database Entities & Tasklists to Root Package Metadata, Runtime Package Dependencies?
- README.md
- EisenhowerMatrix Windows Installer
- repository
- environment.ts
- environment.prod.ts
- Q: Should Runtime Package Dependencies be split into smaller, more focused modules?
- @angular/build@^22.3.0
- @types/nconf@^0.10.7
- eslint-config-prettier@^10.1.9
- jsdom@^31.0.1
- webpack-cli@^7.3.1
- ts-loader@^9.6.2
- @types/supertest@^7.2.1
- webpack
- webpack-node-externals

## God Nodes (most connected - your core abstractions)
1. `TaskListEnum` - 24 edges
2. `scripts` - 17 edges
3. `AppComponent` - 16 edges
4. `compilerOptions` - 14 edges
5. `TaskComponent` - 14 edges
6. `compilerOptions` - 14 edges
7. `Server` - 11 edges
8. `Logger` - 11 edges
9. `TaskPersistenceUtils` - 11 edges
10. `options` - 10 edges

## Surprising Connections (you probably didn't know these)
- `TaskList` --references--> `TaskListEnum`  [EXTRACTED]
  backend/src/database/TaskList.ts → shared/types/TaskListEnum.ts
- `TaskSection` --references--> `TaskListEnum`  [EXTRACTED]
  frontend/src/utils/TaskSection.ts → shared/types/TaskListEnum.ts
- `AppComponent` --references--> `TaskSection`  [EXTRACTED]
  frontend/src/app/app.component.ts → frontend/src/utils/TaskSection.ts
- `TaskComponent` --implements--> `ITask`  [EXTRACTED]
  frontend/src/app/task/task.component.ts → frontend/src/utils/ITask.ts
- `IApiTask` --references--> `TaskListEnum`  [EXTRACTED]
  shared/types/IApiTask.ts → shared/types/TaskListEnum.ts

## Import Cycles
- 2-file cycle: `frontend/src/app/app.component.ts -> frontend/src/utils/TaskPersistenceUtils.ts -> frontend/src/app/app.component.ts`

## Communities (41 total, 13 thin omitted)

### Community 0 - "TaskListEnum"
Cohesion: 0.12
Nodes (15): AppComponent, Logger, TaskPersistenceUtils, TaskSection, @angular/cdk, @angular/core, IApiTask, IApiTaskList (+7 more)

### Community 1 - "with"
Cohesion: 0.06
Nodes (38): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, jobs, lint, smoke-tests, runs-on, steps (+30 more)

### Community 2 - "Server.ts"
Cohesion: 0.14
Nodes (12): Task, TaskList, User, Logger, IMockResponse, vitest@^5.1.2, express, nconf (+4 more)

### Community 3 - "Server"
Cohesion: 0.10
Nodes (7): Database, TaskListRouter, TaskRouter, Server, EnvironementUtils, ResponseUtils, isIApiTask()

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, @angular/cdk@^22.3.0, @angular/common@^22.3.2, @angular/compiler@^22.3.2, @angular/core@^22.3.2, @angular/platform-browser@^22.3.2, @angular/router@^22.3.2, bcryptjs@^3.0.3 (+21 more)

### Community 5 - "TaskComponent"
Cohesion: 0.11
Nodes (8): TaskComponent, ITask, @angular/forms@^22.3.2, @angular/material@^22.3.0, rxjs@^7.8.2, @angular/forms, @angular/material, rxjs

### Community 6 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, emitDecoratorMetadata, esModuleInterop, experimentalDecorators, forceConsistentCasingInFileNames, module, moduleResolution, outDir (+9 more)

### Community 7 - "scripts"
Cohesion: 0.12
Nodes (17): scripts, backend:build:dev, backend:serve:dev, backend:test, build:backend:prod, build:frontend:prod, build:prod, frontend:build (+9 more)

### Community 8 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, emitDecoratorMetadata, esModuleInterop, experimentalDecorators, forceConsistentCasingInFileNames, module, moduleResolution, outDir (+7 more)

### Community 9 - "package.json"
Cohesion: 0.12
Nodes (16): author, bugs, url, description, cross-env@^10.1.0, @types/express@^5.0.6, engines, node (+8 more)

### Community 10 - "eslint.config.mjs"
Cohesion: 0.14
Nodes (13): TARGET_FILES, eslint@^10.16.0, @eslint/js@^10.0.1, eslint-plugin-jsdoc@^65.7.2, eslint-plugin-prettier@^5.5.7, globals@^17.15.0, typescript-eslint@^8.74.0, eslint (+5 more)

### Community 11 - "devDependencies"
Cohesion: 0.11
Nodes (18): devDependencies, @angular/cli@^22.3.0, @angular/compiler-cli@^22.3.2, copy-webpack-plugin@^14.0.0, prettier@^3.10.1, supertest@^7.3.2, @types/cors@^2.8.19, @types/node@^26.6.11 (+10 more)

### Community 12 - "options"
Cohesion: 0.06
Nodes (40): build, extract-i18n, serve, test, builder, configurations, defaultConfiguration, options (+32 more)

### Community 13 - "frontend"
Cohesion: 0.13
Nodes (14): prefix, projectType, root, schematics, sourceRoot, newProjectRoot, projects, frontend (+6 more)

### Community 14 - "Q: Why does @playwright/test connect Docs, Installer & Smoke Tests to Root Package Metadata?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does @playwright/test connect Docs, Installer & Smoke Tests to Root Package Metadata?, Source Nodes

### Community 15 - "updates"
Cohesion: 0.20
Nodes (9): default-days, interval, updates, cooldown, directory, package-ecosystem, schedule, target-branch (+1 more)

### Community 16 - "Q: What connects ../tsconfig.json, Backlog, Done to the rest of the system?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: What connects ../tsconfig.json, Backlog, Done to the rest of the system?, Source Nodes

### Community 17 - "Q: Should Frontend App & Persistence be split into smaller, more focused modules?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Should Frontend App & Persistence be split into smaller, more focused modules?, Source Nodes

### Community 18 - "@playwright/test"
Cohesion: 0.22
Nodes (4): @playwright/test@^1.65.2, @playwright/test, IApiTaskListPayload, IApiTaskListPayload

### Community 19 - "webpack.config.js"
Cohesion: 0.20
Nodes (7): console, CopyPlugin, fs, nodeExternals, path, webpack, webpackConfig

### Community 20 - "Frontend"
Cohesion: 0.25
Nodes (7): Build, Code scaffolding, Development server, Frontend, Further help, Running end-to-end tests, Running unit tests

### Community 21 - "Q: Why does scripts connect NPM Build & Test Scripts to Root Package Metadata?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does scripts connect NPM Build & Test Scripts to Root Package Metadata?, Source Nodes

### Community 22 - "Q: Should GitHub Actions CI Workflow be split into smaller, more focused modules?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Should GitHub Actions CI Workflow be split into smaller, more focused modules?, Source Nodes

### Community 23 - "EisenhowerMatrix End-to-End Smoke Tests"
Cohesion: 0.40
Nodes (4): Covered Specs, EisenhowerMatrix End-to-End Smoke Tests, Prerequisites, Run

### Community 24 - "Q: Why does express connect Database Entities & Tasklists to Root Package Metadata, Runtime Package Dependencies?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does express connect Database Entities & Tasklists to Root Package Metadata, Runtime Package Dependencies?, Source Nodes

### Community 25 - "README.md"
Cohesion: 0.50
Nodes (3): EisenhowerMatrix, Installation Linux, Installation Windows

### Community 27 - "repository"
Cohesion: 0.67
Nodes (3): repository, type, url

### Community 30 - "Q: Should Runtime Package Dependencies be split into smaller, more focused modules?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Should Runtime Package Dependencies be split into smaller, more focused modules?, Source Nodes

## Knowledge Gaps
- **7 isolated node(s):** `../tsconfig.json`, `Backlog`, `Done`, `Now`, `Delegate` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 213 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Work-memory lessons

**Preferred sources** — corroborated by past sessions; start here.
- `package.json` (4× useful, score=3.997082114) _(code changed — re-verify)_
- `TaskListEnum` (2× useful, score=1.998520395) _(code changed — re-verify)_

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `../tsconfig.json`, `Backlog`, `Done` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `TaskListEnum` be split into smaller, more focused modules?**
  _Cohesion score 0.11980676328502415 - nodes in this community are weakly interconnected._
- **Why does `devDependencies` connect `devDependencies` to `@types/nconf@^0.10.7`, `eslint-config-prettier@^10.1.9`, `jsdom@^31.0.1`, `Server.ts`, `ts-loader@^9.6.2`, `webpack-cli@^7.3.1`, `@types/supertest@^7.2.1`, `webpack`, `package.json`, `eslint.config.mjs`, `webpack-node-externals`, `@playwright/test`, `@angular/build@^22.3.0`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `with` be split into smaller, more focused modules?**
  _Cohesion score 0.05668016194331984 - nodes in this community are weakly interconnected._
- **Why does `express` connect `Server.ts` to `package.json`, `dependencies`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Server.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1353658536585366 - nodes in this community are weakly interconnected._