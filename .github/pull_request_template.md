## Spec Reference

- Spec directory: `docs/specs/...` (or `N/A` with brief reason for trivial fixes)

## Summary & DDD Bounded Contexts Touched

Describe what changed and why.

- [ ] `shared/types`
- [ ] `backend/router`
- [ ] `backend/database`
- [ ] `backend/utils`
- [ ] `frontend/app`
- [ ] `frontend/utils`
- [ ] `smoketests`
- [ ] `docs` / tooling

## Verification Checklist

- [ ] `npm run verify` (`typecheck`, `lint`, `arch:test`, `test`) passes
- [ ] `npm run test:coverage` passes coverage thresholds
- [ ] `npm run build:prod` succeeds
- [ ] `npm run smoke:test` passes (if E2E/API/UI flows changed)
- [ ] TDD tests added/updated for behavior changes and bug fixes
- [ ] No weakened test assertions, unjustified lint/type suppressions, or secrets committed
