# ADR-0004: Offline sync - custom server-authoritative change log

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** PRD Sections 7.18, 10, 14

## Context

Clinics work offline for days on low-end devices and must never lose clinical data.
Multiple devices per clinic may edit the same patient. Clinical data needs an
understandable conflict policy ("why did the dose change?") and full auditability.
Off-the-shelf options were evaluated: PowerSync, ElectricSQL, CouchDB/PouchDB, CRDTs.

## Decision

Implement a **custom server-authoritative sync protocol**:
- SQLite (+SQLCipher) on the device with an `outbox` of operations and a `_sync_state` cursor.
- `POST /sync/push` with idempotency keys (`opId`), optimistic concurrency (`baseVersion`),
  per-op results and canonical server entities.
- `GET /sync/pull?cursor=` over an ordered, tombstoned server change log.
- Per-entity conflict policies (append-only merge, server-wins, field-level merge, draft client-wins) with a persistent conflict log.
- Property-based multi-device simulation tests enforcing eight invariants (convergence,
  no loss, idempotency, order independence, monotonic cursor, authz, conflict visibility,
  no resurrection).

## Consequences

- Full control over clinical conflict semantics and the audit trail.
- More engineering than adopting a service, but the sync core is a pure, heavily tested library.
- Bandwidth profiles and resumable media uploads fit naturally.
- Cursor retention and client version compatibility must be operated carefully (410 → full resync).

## Alternatives considered

- **PowerSync**: off-the-shelf Postgres↔SQLite sync; less control over conflict policy and
  another hosted/self-hosted service to operate.
- **ElectricSQL**: promising shapes-based sync; maturity and clinical conflict semantics did not fit.
- **CouchDB/PouchDB**: classic replication, but revision-tree conflicts are opaque for
  clinical records and heavy on 1-2 GB devices.
- **CRDTs (Automerge/Yjs)**: automatic merges are hard to explain clinically and carry
  metadata overhead; may be revisited for chat drafts only.
