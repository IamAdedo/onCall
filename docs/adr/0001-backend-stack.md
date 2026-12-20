# ADR-0001: Backend stack - TypeScript + NestJS modular monolith

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** PRD Sections 1.1, 13

## Context

The backend serves a multi-channel telemedicine platform: REST APIs for mobile apps and
portals, webhook receivers for WhatsApp/Telegram/SMS/USSD, background workers for
notifications and payments, sync endpoints for offline clinic devices, and FHIR
interoperability. The team is small (solo developer initially), so one language across the
stack reduces context switching. One source document proposed Python/FastAPI.

## Decision

Use **TypeScript with NestJS** as a modular monolith, with Fastify-compatible HTTP
handling, Prisma for data access, BullMQ for jobs, and Vitest for tests.

## Consequences

- One language across API, web, mobile, shared domain packages, and the sync client.
- NestJS modules give clear boundaries (`patients`, `triage`, `sync`, `channels`, `labs`,
  `payments`, `ehr`) that can later be extracted into services.
- Dependency injection makes the domain testable without IO.
- Heavier framework conventions than Fastify-only; mitigated by keeping domain logic in
  pure `packages/domain`.
- A future Python service (AI/data) can run as a sidecar without replacing the core API.

## Alternatives considered

- **Python/FastAPI** (from PRE v1): excellent async and OpenAPI story, but would split the
  codebase's language and duplicate shared contracts; no capability that NestJS lacks here.
- **Go**: great runtime footprint, smaller ecosystem for the portals and shared types.
- **PHP/Laravel**: cheap hosting, weaker typing for a clinical domain.
