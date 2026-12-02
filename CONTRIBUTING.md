# Contributing

## Prerequisites

- Node.js, the version of `.nvmrc`
- Docker and Docker Compose v2

## Setup

```bash
npm ci
npm run dev
```

The UI is at `http://localhost:5850/registry/`. The dev environment (ports, processes, logs) is described in
[AGENTS.md](AGENTS.md), "Dev environment".

## Workspaces

| Workspace | Path | Description |
|-----------|------|-------------|
| api | `api/` | Express API server |
| ui | `ui/` | Vue 3 frontend |
| shared | `shared/` | Shared types and config schemas |
| lib-node | `lib-node/` | Node.js client library for consuming artefacts |

## Scripts

```bash
npm run dev           # Start the dev environment

npm test              # Run all tests (unit, api, e2e)
npx playwright test tests/artefacts.api.spec.ts  # Run a specific test file

npm run lint-fix      # Fix linting issues
npm run check-types   # TypeScript type checking
npm run build-types   # Regenerate types from JSON schemas
npm run quality       # The full gate (lint, types, builds, tests, audit)
```

## Types

Types are generated from JSON schemas in `api/config/type/`. After modifying a schema, run:

```bash
npm run build-types
```

## Testing

Tests use [Playwright](https://playwright.dev/) as a test runner with 3 project types:

- **unit** (`*.unit.spec.ts`) -- Pure logic tests
- **api** (`*.api.spec.ts`) -- API integration tests against a running dev environment
- **e2e** (`*.e2e.spec.ts`) -- Browser-based end-to-end tests

A state setup runs automatically before api and e2e tests. Test accounts (`test_registry_*`) are seeded in simple-directory from `tests/support/sd-fixtures.ts`; dev data under another prefix is never cleaned by the tests.

## Commits

This project uses [conventional commits](https://www.conventionalcommits.org/). A commitlint hook validates commit messages.
