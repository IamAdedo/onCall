# Offline-First Sync Research

Date: 2026-12-20.

## 1. The constraint

Clinics can go hours or days without usable internet. Work done offline (registrations,
triage, consultations, prescriptions) must never be lost, must reconcile safely when
connectivity returns, and must stay auditable. Sync is therefore the highest-risk
technical component of the product and the most heavily tested.

Additional constraints:
- Low-RAM Android devices (1–2 GB): the sync engine must stream and batch, not hold
  everything in memory.
- Metered data: every synced kilobyte costs the clinic/patient money. Batch sizes must
  adapt to a bandwidth profile.
- Multi-device per clinic: two tablets and one laptop may edit the same patient.
- Server is the system of record for the clinic network and the clinician dashboard.

## 2. Patterns considered

| Pattern | Pros | Cons | Verdict |
| --- | --- | --- | --- |
| **Custom server-authoritative change log** | Full control, testable invariants, simple mental model, no third-party dependency | More engineering | **Chosen** |
| PowerSync | Off-the-shelf Postgres↔SQLite sync | Hosted service/self-host complexity, less control over clinical conflict policy | Rejected for MVP |
| ElectricSQL | Postgres logical replication to SQLite | Shape-based sync, evolving maturity | Rejected for MVP |
| CouchDB + PouchDB | Classic offline replication | Revision-tree conflicts opaque for clinical records; heavy on low-RAM devices | Rejected |
| CRDTs (Automerge/Yjs) | Automatic merge | Hard to explain clinically ("why did the dose merge?"), metadata overhead | Rejected for clinical records; may fit chat drafts later |

## 3. Chosen architecture (summary)

- Device: SQLite (WAL) + SQLCipher at rest. Tables mirror a subset of server entities
  plus `_sync_state` (cursor, device id) and `outbox` (pending operations).
- Each mutation is an **operation** with a client-generated UUID (idempotency key),
  entity type, entity id, base version, payload, and client timestamp.
- **Push**: `POST /sync/push` sends a batch; server authenticates, authorises per
  entity, applies with optimistic concurrency, returns per-op results
  (`applied | conflict | rejected`) and the canonical server entity on success.
- **Pull**: `GET /sync/pull?cursor=N&limit=K` returns an ordered server change log
  (monotonic `server_version`), including tombstones. The device applies entries in
  order and advances the cursor only after a successful local transaction.
- **Conflict policy is per entity**, not global:
  - Append-only clinical content (messages, triage answers, audit events): merge,
    never overwrite.
  - Clinical records (consult notes, prescriptions): server wins on edit conflicts;
    the losing local version is preserved in a conflict log for clinician review.
  - Patient demographics: field-level merge with server authority for identifiers
    (NIN), conflict logged.
  - Drafts: client wins until submitted.
- Media is out-of-band: attachments upload separately (resumable, chunked) and are
  referenced by id; a message can sync before its attachment finishes uploading.
- Server timestamps are authoritative; device clock skew is tolerated by design.

## 4. Invariants (property-based tests)

1. **Convergence**: after quiescence, every device that pulled to the head cursor
   equals server state.
2. **No loss**: every operation acknowledged as applied exists exactly once on the server.
3. **Idempotency**: replaying any batch any number of times has no additional effect.
4. **Order independence**: applying the same op set in different orders yields the same
   final server state for mergeable entities.
5. **Monotonic cursor**: pull cursors never go backwards; no change is skipped.
6. **Authz**: no operation can mutate an entity the device's user could not mutate online.
7. **Conflict visibility**: every rejected op is reported and persisted, never silently dropped.
8. **Tombstone safety**: deleted entities never resurrect from a stale device push.

A simulation harness (in-memory devices, seeded random operations, random partitions,
clock skew) drives these as property tests in CI.

## 5. Recovery paths

- Device lost/reset: re-authenticate, full resync from cursor 0 with pagination.
- Corrupt local DB: rebuild from server; unsynced outbox preserved to encrypted file where possible.
- Server migration: change-log schema is versioned; devices negotiate a minimum client version.
- Schema evolution: server-side entity versions; client migrations tested with fixture DBs produced by every released version.

## 6. Sources consulted

- SQLite Cloud, *SQLite Sync best practices*
- Synapses, *Offline-first mobile app sync & SQLite architecture*
- Encipherer, *Designing offline-first sync engines*
- AeroGear conflict-resolution docs; PouchDB/CouchDB replication documentation

## 7. Open items

- [ ] Batch sizes per bandwidth profile (starting proposal: 50 ops push / 100 changes pull, 256 KB media chunks).
- [ ] Retention of the server change log (proposal: 90 days + snapshot fallback; full resync for older cursors).
- [ ] Whether clinicians can ever work offline on the mobile app (MVP: only the clinic sync agent is offline-capable; clinician app is online-required with graceful read cache).
