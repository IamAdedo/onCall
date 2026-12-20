# ADR-0003: Web - Next.js for all portals

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** PRD Sections 4, 7.8-7.10, 13

## Context

The product needs many role-scoped web surfaces: clinician, laboratory, pharmacy,
clinic/program administration, platform administration, support, finance, and a patient
portal. A small team must build and maintain them in low-bandwidth environments.

## Decision

Build all web surfaces in **Next.js** (App Router) with Tailwind CSS, one deployable app
with route groups per workspace, sharing design tokens from `packages/ui`.

## Consequences

- One framework, one auth integration, one component library.
- Server-side rendering keeps initial payloads small for slow connections; route-level
  code splitting keeps bundles lean.
- Route groups (`/(clinician)`, `/(lab)`, `/(pharmacy)`, `/(admin)`, `/(support)`,
  `/(finance)`, `/(patient)`) enforce layout and access separation; RBAC is still checked
  server-side in the API, never trusted from the UI.
- A single web app can be split into separate deployments later if teams diverge.
- Playwright E2E covers each workspace against the compose stack.

## Alternatives

- **Separate SPA per portal**: more isolation, far more overhead to build and test.
- **Server-rendered templates**: simplest on low bandwidth, but poor interactivity for
  queue/consultation workflows.
