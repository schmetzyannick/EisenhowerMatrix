---
type: "query"
date: "2026-12-12T13:19:46.014319+00:00"
question: "Why does @playwright/test connect Docs, Installer & Smoke Tests to Root Package Metadata?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["@playwright/test", "package.json", "playwright.config.ts", "api.smoke.spec.ts", "matrix-cards.smoke.spec.ts"]
---

# Q: Why does @playwright/test connect Docs, Installer & Smoke Tests to Root Package Metadata?

## Answer

Expanded from original query via vocab: [playwright, test, smoke, package]. @playwright/test (ref_playwright_test, package.json:L68) is clustered in Docs, Installer & Smoke Tests because it is imported by smoketests/playwright.config.ts:L1, smoketests/api.smoke.spec.ts:L1, and smoketests/matrix-cards.smoke.spec.ts:L1, and declared via @playwright/test@^1.65.2 (package.json:L68). It bridges to Root Package Metadata through its direct edge from package.json (package.json:L68).

## Outcome

- Signal: useful

## Source Nodes

- @playwright/test
- package.json
- playwright.config.ts
- api.smoke.spec.ts
- matrix-cards.smoke.spec.ts