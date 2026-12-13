# Engineering Constitution (`EisenhowerMatrix`)

Non-negotiable principles governing all human and AI-agent contributions to `EisenhowerMatrix`. This constitution is model- and tool-agnostic.

## 1. Spec-First for Non-Trivial Changes (SDD)

- New features, API/contract changes, database schema changes, and architectural refactors begin with a versioned specification in `docs/specs/` (see `docs/specs/README.md`).
- Specifications capture *what* and *why* (requirements, domain impact, and `Given / When / Then` acceptance criteria) before implementation begins.
- Trivial fixes (typos, formatting, isolated one-line bug fixes with clear test coverage) do not require a full spec.

## 2. Test-Driven Development (TDD)

- All behavior changes and bug fixes follow **Red → Green → Refactor**:
  1. **Red:** Write or update a failing test (unit, contract, or E2E) that proves the requirement or reproduces the bug.
  2. **Green:** Write the minimal code required to make the test pass.
  3. **Refactor:** Improve structure and clarity while keeping all tests green.
- Never delete, skip, or weaken assertions to make a failing check pass.

## 3. Zero-Trust, Deterministic Verification (AC/DC)

- Probabilistic AI models *generate* code; deterministic tools *verify* it.
- No task is complete until all relevant deterministic gates pass (linting, type checking, architecture checks, unit/contract tests, production build, and smoke tests when applicable).
- Every rule that can be enforced mechanically (via ESLint, TypeScript, architecture tests, coverage thresholds, or CI) must be enforced mechanically rather than relying on prose alone.

## 4. Bounded Autonomy

- Agents have autonomy to explore, plan, implement, and self-verify in the inner loop.
- Humans retain approval authority over:
  - Feature specifications (`docs/specs/`) and major design decisions.
  - Database schema changes and breaking API contract changes.
  - Pull requests and merges to protected branches.

## 5. Architectural Integrity & Low Complexity (DDD)

- Respect the bounded contexts and dependency direction defined in `docs/DOMAIN.md`.
- Keep functions small, cohesive, and well-typed (enforced by `eslint.config.mjs` complexity, depth, and statement limits).
- Avoid speculative abstractions or unrelated refactors outside the task scope.

## 6. Security & Hygiene

- Never commit secrets, credentials, tokens, or local environment files (`env.json`, `.env`).
- Validate all external inputs at system boundaries (e.g., `isIApiTask` in `shared/types/`).
- Never swallow errors silently; log via the project Logger (`no-console` enforced).
