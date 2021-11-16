# Graph Report - EisenhowerMatrix  (2026-12-12)

## Corpus Check
- 51 files · ~11,565 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 9, .scss 4, .ico 1)

## Summary
- 441 nodes · 730 edges · 43 communities (26 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6745b614`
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
- architect
- updates
- development
- TaskRouter
- @playwright/test
- webpack.config.js
- Frontend
- production
- schematics
- EisenhowerMatrix End-to-End Smoke Tests
- build
- README.md
- EisenhowerMatrix Windows Installer
- repository
- environment.ts
- environment.prod.ts
- @angular/cli@^22.3.0
- copy-webpack-plugin
- cross-env@^10.1.0
- eslint-config-prettier@^10.1.9
- jsdom@^31.0.1
- prettier@^3.10.1
- ts-loader@^9.6.2
- @types/express@^5.0.6
- @types/supertest@^7.2.1
- typescript@~6.0.3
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

## Communities (43 total, 17 thin omitted)

### Community 0 - "TaskListEnum"
Cohesion: 0.12
Nodes (15): AppComponent, Logger, TaskPersistenceUtils, TaskSection, @angular/cdk, @angular/core, IApiTask, IApiTaskList (+7 more)

### Community 1 - "with"
Cohesion: 0.06
Nodes (38): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, jobs, lint, smoke-tests, runs-on, steps (+30 more)

### Community 2 - "Server.ts"
Cohesion: 0.16
Nodes (13): Task, TaskList, User, Logger, ResponseUtils, IMockResponse, vitest@^5.1.2, express (+5 more)

### Community 3 - "Server"
Cohesion: 0.10
Nodes (4): Database, TaskListRouter, Server, EnvironementUtils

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
Cohesion: 0.13
Nodes (14): author, bugs, url, description, @angular/compiler-cli@^22.3.2, engines, node, homepage (+6 more)

### Community 10 - "eslint.config.mjs"
Cohesion: 0.14
Nodes (13): TARGET_FILES, eslint@^10.16.0, @eslint/js@^10.0.1, eslint-plugin-jsdoc@^65.7.2, eslint-plugin-prettier@^5.5.7, globals@^17.15.0, typescript-eslint@^8.74.0, eslint (+5 more)

### Community 11 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, @angular/build@^22.3.0, supertest@^7.3.2, @types/cors@^2.8.19, @types/nconf@^0.10.7, @types/node@^26.6.11, @vitest/coverage-v8@^5.1.2, webpack-cli@^7.3.1 (+6 more)

### Community 12 - "options"
Cohesion: 0.18
Nodes (11): options, assets, browser, index, inlineStyleLanguage, outputPath, polyfills, scripts (+3 more)

### Community 13 - "frontend"
Cohesion: 0.20
Nodes (9): prefix, projectType, root, sourceRoot, newProjectRoot, projects, frontend, $schema (+1 more)

### Community 14 - "architect"
Cohesion: 0.22
Nodes (10): extract-i18n, test, builder, options, architect, buildTarget, runner, tsConfig (+2 more)

### Community 15 - "updates"
Cohesion: 0.20
Nodes (9): default-days, interval, updates, cooldown, directory, package-ecosystem, schedule, target-branch (+1 more)

### Community 16 - "development"
Cohesion: 0.22
Nodes (9): serve, development, buildTarget, extractLicenses, optimization, sourceMap, builder, configurations (+1 more)

### Community 18 - "@playwright/test"
Cohesion: 0.22
Nodes (4): @playwright/test@^1.65.2, @playwright/test, IApiTaskListPayload, IApiTaskListPayload

### Community 19 - "webpack.config.js"
Cohesion: 0.22
Nodes (7): console, CopyPlugin, fs, nodeExternals, path, webpack, webpackConfig

### Community 20 - "Frontend"
Cohesion: 0.25
Nodes (7): Build, Code scaffolding, Development server, Frontend, Further help, Running end-to-end tests, Running unit tests

### Community 21 - "production"
Cohesion: 0.33
Nodes (6): production, budgets, buildTarget, fileReplacements, optimization, outputHashing

### Community 22 - "schematics"
Cohesion: 0.40
Nodes (5): schematics, strict, style, @schematics/angular:application, @schematics/angular:component

### Community 23 - "EisenhowerMatrix End-to-End Smoke Tests"
Cohesion: 0.40
Nodes (4): Covered Specs, EisenhowerMatrix End-to-End Smoke Tests, Prerequisites, Run

### Community 24 - "build"
Cohesion: 0.50
Nodes (4): build, builder, configurations, defaultConfiguration

### Community 25 - "README.md"
Cohesion: 0.50
Nodes (3): EisenhowerMatrix, Installation Linux, Installation Windows

### Community 27 - "repository"
Cohesion: 0.67
Nodes (3): repository, type, url

## Knowledge Gaps
- **7 isolated node(s):** `../tsconfig.json`, `Backlog`, `Done`, `Now`, `Delegate` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 185 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Work-memory lessons

**Preferred sources** — corroborated by past sessions; start here.
- `package.json` (4× useful, score=3.997082114) _(code changed — re-verify)_
- `TaskListEnum` (2× useful, score=1.998520395) _(code changed — re-verify)_

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **What connects `../tsconfig.json`, `Backlog`, `Done` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `TaskListEnum` be split into smaller, more focused modules?**
  _Cohesion score 0.11980676328502415 - nodes in this community are weakly interconnected._
- **Why does `devDependencies` connect `devDependencies` to `cross-env@^10.1.0`, `eslint-config-prettier@^10.1.9`, `jsdom@^31.0.1`, `prettier@^3.10.1`, `ts-loader@^9.6.2`, `@types/express@^5.0.6`, `@types/supertest@^7.2.1`, `typescript@~6.0.3`, `Server.ts`, `package.json`, `eslint.config.mjs`, `webpack`, `webpack-node-externals`, `@playwright/test`, `@angular/cli@^22.3.0`, `copy-webpack-plugin`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `with` be split into smaller, more focused modules?**
  _Cohesion score 0.05668016194331984 - nodes in this community are weakly interconnected._
- **Why does `express` connect `Server.ts` to `package.json`, `dependencies`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `Server` be split into smaller, more focused modules?**
  _Cohesion score 0.09885057471264368 - nodes in this community are weakly interconnected._