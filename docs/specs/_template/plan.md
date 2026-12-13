# Technical Plan: <Feature Title>

- **Spec:** `./spec.md`
- **Status:** Draft | Approved | Implemented

## 1. Technical Design Summary

High-level approach and key design decisions.

## 2. Shared Contract & API Changes

- Changes to `shared/types/` (`IApiTask`, `IApiTaskList`, `TaskListEnum`, runtime guards).
- Backend REST endpoints (method, path, request/response shapes, status codes).

## 3. Persistence & Schema Impact

- Changes to Sequelize models (`backend/src/database/`) or migrations.

## 4. Files to Create / Modify

- `path/to/file.ts` — purpose of change

## 5. Verification Strategy (Testing Pyramid)

- **Unit / TDD Tests:** Which behaviors/edge cases will be tested in Vitest / Angular unit tests?
- **Contract Tests:** How are `shared/types/` and Supertest router contracts verified?
- **E2E / Acceptance Tests:** Which `smoketests/` specs verify the `Given / When / Then` acceptance criteria?
- **Deterministic Gates:** `npm run lint`, `npm test`, `npm run build:prod` (and `npm run smoke:test`).
