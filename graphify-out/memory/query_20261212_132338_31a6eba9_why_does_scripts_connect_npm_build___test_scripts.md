---
type: "query"
date: "2026-12-12T13:23:38.073381+00:00"
question: "Why does scripts connect NPM Build & Test Scripts to Root Package Metadata?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["package_scripts", "package.json"]
---

# Q: Why does scripts connect NPM Build & Test Scripts to Root Package Metadata?

## Answer

package_scripts (package.json:L9) is the JSON scripts block in package.json. It contains 16 npm script keys (serve:prod through lint:fix) in NPM Build & Test Scripts and has one incoming contains edge from package.json in Root Package Metadata — a pure JSON-AST structure artifact.

## Outcome

- Signal: useful

## Source Nodes

- package_scripts
- package.json