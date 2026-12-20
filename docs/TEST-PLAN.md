# Test Plan & Requirement Traceability

Date: 2026-12-20 · Companion to [PRD.md](PRD.md) Section 14 · [ADRs](adr/README.md)

## Purpose

Every requirement maps to at least one automated test whose title contains its FR id
(e.g. `describe('FR-SYNC-04 conflict policy', ...)`). This document is the starting
backlog: the P0 table below lists, for each MVP requirement, the milestone, the primary
test layer and the planned suite id. CI fails if a P0 FR id has no matching test.

## Conventions

| Layer | Location | Example |
| --- | --- | --- |
| Unit | `packages/domain/src/<area>/<name>.spec.ts` | `packages/domain/src/sms/segmentation.spec.ts` |
| Property | `packages/domain/src/<area>/<name>.properties.spec.ts` | `red-flag.properties.spec.ts` |
| Golden | `packages/domain/src/documents/__golden__/` | `prescription.pdf.golden` |
| Integration | `apps/api/test/<module>/<name>.e2e-spec.ts` | `apps/api/test/sync/push.e2e-spec.ts` |
| Contract | `packages/testing/src/contract/<name>.contract.ts` | `sms-provider.contract.ts` |
| Sync simulation | `packages/sync-client/src/simulation/*.spec.ts` | `eventual-convergence.spec.ts` |
| Web E2E | `apps/admin-web/e2e/<journey>.spec.ts` (Playwright) | `clinician-dashboard.spec.ts` |
| Mobile E2E | `apps/clinic-app/e2e/<journey>.e2e.ts` (Detox) | `offline-day.e2e.ts` |
| Security | `apps/api/test/security/*.e2e-spec.ts` + ZAP baseline | `rbac-matrix.e2e-spec.ts` |

Milestone legend: **M0** skeleton · **M1** identity/tenancy · **M2** registry/sync ·
**M3** triage · **M4** consultations/media · **M5** channels · **M6** admin/flags ·
**M7** hardening/pilot · **M10** payments (phase 2).

## P0 traceability matrix

### Identity, access, audit (M1)

| FR | Layer | Planned suite |
| --- | --- | --- |
| FR-AUTH-01 | Unit + Integration | `domain/auth/otp` · `api/auth/patient-otp` |
| FR-AUTH-02 | Unit | `domain/auth/otp-expiry` |
| FR-AUTH-03 | Integration | `api/auth/staff-login` |
| FR-AUTH-04 | Unit + Integration | `domain/auth/tokens` · `api/auth/refresh-rotation` |
| FR-AUTH-05 | Security | `api/security/rbac-matrix` |
| FR-AUTH-06 | Integration | `api/devices/enrollment` |
| FR-AUTH-07 | Integration | `api/consent/ledger` |
| FR-AUTH-08 | Unit | `domain/auth/lockout` |
| FR-AUD-01 | Integration | `api/audit/append-only` |
| FR-AUD-02 | Integration | `api/audit/phi-access` |

### Patient registry & sync (M2)

| FR | Layer | Planned suite |
| --- | --- | --- |
| FR-PAT-01 | Integration + Mobile | `api/patients/create` · `clinic-app/e2e/registration` |
| FR-PAT-02 | Unit + Integration | `domain/patients/dedupe` · `api/patients/search` |
| FR-PAT-04 | Integration | `api/patients/timeline` |
| FR-SYNC-01 | Integration | `api/sync/bootstrap` |
| FR-SYNC-02 | Integration | `api/sync/push` |
| FR-SYNC-03 | Integration | `api/sync/pull` |
| FR-SYNC-04 | Property + Simulation | `sync-client/conflicts/*` · `simulation/conflict-visibility` |
| FR-SYNC-05 | Simulation | `simulation/idempotency` |
| FR-SYNC-06 | Simulation | `simulation/tombstones` |
| FR-SYNC-07 | Integration | `api/sync/full-resync` |
| FR-SYNC-08 | Unit | `domain/sync/bandwidth-profiles` |

### Triage (M3)

| FR | Layer | Planned suite |
| --- | --- | --- |
| FR-TRI-01 | Unit | `domain/triage/authoring` |
| FR-TRI-02 | Property | `domain/triage/validation.properties` |
| FR-TRI-03 | Unit | `domain/triage/versioning` |
| FR-TRI-04 | Integration | `api/triage/session` |
| FR-TRI-05 | Property | `domain/triage/red-flag.properties` |
| FR-TRI-06 | Unit | `domain/triage/outcomes` |
| FR-TRI-07 | Mobile E2E | `clinic-app/e2e/offline-triage` |
| FR-TRI-08 | Integration | `api/triage/audit` |

### Consultations, media, clinician portal, documents (M4)

| FR | Layer | Planned suite |
| --- | --- | --- |
| FR-CON-01 | Integration | `api/consultations/create` |
| FR-CON-02 | Integration | `api/consultations/messages` |
| FR-CON-03 | Unit + Integration | `domain/queue/ordering` · `api/queue/assignment` |
| FR-CON-04 | Unit | `domain/consultations/notes-signing` |
| FR-CON-05 | Unit | `domain/consultations/lifecycle` |
| FR-CON-07 | Integration | `api/consultations/prescribe-refer-lab` |
| FR-SCH-02 | Integration + Mobile | `api/queue/check-in` · `clinic-app/e2e/queue` |
| FR-MED-01 | Property | `domain/media/compression.properties` |
| FR-MED-02 | Integration | `api/media/resumable-upload` |
| FR-MED-03 | Integration + Security | `api/media/validation` |
| FR-MED-04 | Unit | `domain/media/exif` |
| FR-MED-05 | Integration | `api/media/signed-urls` |
| FR-CLIN-01 | Web E2E | `admin-web/e2e/clinician-dashboard` |
| FR-CLIN-02 | Web E2E | `admin-web/e2e/patient-history` |
| FR-CLIN-03 | Web E2E | `admin-web/e2e/consult-flow` |
| FR-RX-01 | Golden | `domain/documents/prescription-pdf.golden` |
| FR-RX-02 | Golden | `domain/documents/summary-pdf.golden` |
| FR-PAY-07 | Unit + E2E | `domain/payments/does-not-block-care` (full payment suites at M10) |

### Channels & notifications (M5)

| FR | Layer | Planned suite |
| --- | --- | --- |
| FR-NOT-01 | Integration | `api/notifications/preferences` |
| FR-NOT-02 | Integration | `api/notifications/outbox` |
| FR-NOT-03 | Unit | `domain/notifications/templates` |
| FR-NOT-04 | Integration | `api/notifications/delivery-fallback` |
| FR-SMS-01 | Contract | `contract/sms-provider` (AT, Termii, Twilio) |
| FR-SMS-02 | Unit | `domain/sms/segmentation.golden` |
| FR-SMS-03 | Integration | `api/channels/sms-webhook` |
| FR-SMS-04 | Integration | `api/channels/sms-provider-config` |
| FR-USSD-01 | Unit | `domain/ussd/session-machine` |
| FR-USSD-02 | Integration | `api/channels/ussd-menu` |
| FR-USSD-03 | Contract | `contract/ussd-provider` |
| FR-WA-01 | Contract | `contract/whatsapp-provider` |
| FR-WA-02 | Security | `api/channels/whatsapp-webhook-security` |
| FR-WA-03 | Property | `domain/whatsapp/window.properties` |
| FR-WA-04 | Unit + Integration | `domain/whatsapp/templates` · `api/channels/templates` |
| FR-WA-05 | Integration | `api/channels/whatsapp-media` |
| FR-WA-06 | Integration | `api/conversations/unified` |
| FR-WA-08 | Unit | `domain/channels/cost-meter` |
| FR-WA-09 | Integration | `api/consent/channel-policy` |
| FR-WA-10 | Integration | `api/notifications/fallback` |

### Admin, flags, reports, operations (M0/M6)

| FR | Layer | Planned suite |
| --- | --- | --- |
| FR-ADM-01 | Web E2E | `admin-web/e2e/organisations` |
| FR-ADM-02 | Web E2E | `admin-web/e2e/staff` |
| FR-ADM-03 | Web E2E + Integration | `admin-web/e2e/flags` · `api/flags/overrides` |
| FR-ADM-04 | Web E2E | `admin-web/e2e/audit-viewer` |
| FR-ADM-06 | Integration | `api/channels/config-encryption` |
| FR-ADM-07 | Web E2E | `admin-web/e2e/devices` |
| FR-REP-03 | Integration | `api/reports/export-audit` |
| FR-FLAG-01 | Unit | `domain/flags/evaluation` |
| FR-FLAG-02 | Integration | `api/flags/audit` |
| FR-OPS-01 | Integration | `api/ops/health` |
| FR-OPS-02 | Integration | `infra/backup-restore` (scripted drill) |
| FR-OPS-03 | Integration | `packages/db/migrations` |

## Cross-cutting suites (NFRs)

| NFR | Suite |
| --- | --- |
| NFR-SEC-04 | ZAP baseline in CI + `api/security/headers` |
| NFR-MT-01 | `api/security/tenant-scoping` (every repository) |
| NFR-OBS-01 | `api/observability/no-phi-in-logs` (each log event) |
| NFR-PERF-02 | `api/perf/payload-budgets` |
| NFR-I18N-01 | `i18n/missing-keys` + hardcoded-string lint |
| NFR-CHAN-01 | `api/conversations/cross-channel-consistency` |
| NFR-INT-01 | `api/ehr/fhir-validation` (official validator) |
| NFR-PAY-01 | `api/payments/no-card-fields` (schema assertion) |
| NFR-OFF-01 | `clinic-app/e2e/offline-soak` (14-day accelerated) |
| NFR-DEP-01 | `infra/compose-deploy` smoke test |

## Summary

- **79 P0 requirements** mapped above (MVP).
- Primary layers: ~30 integration, ~20 unit, ~8 property/simulation, ~4 contract,
  ~8 web E2E, ~3 mobile E2E, 2 golden, ~3 security.
- P1/P2 requirements follow the same rule when implemented; the CI traceability check
  covers every priority level, failing only on P0 gaps.
- Every bug fix adds a regression test named after the FR it protects.
