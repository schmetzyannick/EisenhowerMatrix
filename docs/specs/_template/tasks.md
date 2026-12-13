# Task Checklist: <Feature Title>

- **Spec:** `./spec.md`
- **Plan:** `./plan.md`

Execute tasks in order using **TDD (Red → Green → Refactor)**. Mark `[x]` only after deterministic verification passes.

## Tasks

- [ ] **Task 1: <Contract / Domain Model>**
  - Red: Add failing unit/contract test in `<path>.spec.ts`
  - Green: Implement minimal change in `<path>.ts`
  - Verify: Run `npm run backend:test` (or `npm run frontend:test -- --watch=false`)

- [ ] **Task 2: <Implementation / Integration>**
  - Red: Add failing test in `<path>.spec.ts`
  - Green: Implement minimal change in `<path>.ts`
  - Verify: Run `npm run lint` and `npm test`

- [ ] **Task 3: <E2E Acceptance & Final Verification>**
  - Add/update Playwright test in `smoketests/` for `AC-1`, `AC-2` (if user/API flow changed)
  - Update `docs/DOMAIN.md` if domain terms/invariants changed
  - Run `npm run lint`, `npm test`, `npm run build:prod`, and `npm run smoke:test` (if applicable)
  - Inspect `git diff` against `spec.md`
