# ADR-0009: Testing - TDD with Vitest + Playwright + Detox

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** PRD Section 14

## Context

The project is explicitly test-driven. It spans pure domain logic (triage, sync policies,
RBAC, SMS encoding, WhatsApp window state), NestJS integration, React Native apps and
Next.js portals. Tests must be fast and deterministic enough to run on every change.

## Decision

- **Vitest** for all TypeScript unit, integration, contract, API-E2E and sync-simulation tests
  (with fast-check for properties, Testcontainers for Postgres/MinIO).
- **Playwright** (+ axe-core) for web E2E across all portals.
- **Detox** for mobile E2E on Android emulators.
- Stryker for mutation testing of domain packages (nightly).
- Enforced discipline: failing test first, FR id in the test name, no `sleep()`, fake
  clock/ids, factories from `packages/testing`, coverage gates per package.

## Consequences

- One test runner for the bulk of the code; consistent assertions and coverage.
- Playwright/Detox suites run against the Docker Compose stack, keeping env parity.
- Simulation tests for sync are slower but run sharded by seed in CI.
- Detox on Windows requires an Android emulator setup; nightly rather than per-PR initially.

## Alternatives

- **Jest + Playwright + Maestro**: Jest is heavier and slower in TS monorepos; Maestro is
  simpler for mobile flows but less scriptable. Vitest + Detox chosen for speed and control.
- **pytest + Playwright**: only if the backend were Python.
