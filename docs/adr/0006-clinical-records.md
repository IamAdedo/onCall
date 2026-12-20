# ADR-0006: Clinical records - own record core + FHIR interoperability

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** PRD Sections 9, 7.17; research 06 §3

## Context

The PRE proposed adopting a third-party EHR (OpenMRS, OpenEMR, Bahmni, HAPI FHIR). But the
offline-first sync design requires the platform server to be the authoritative record that
clinic devices reconcile against. A third-party EHR as the primary store would complicate
that, and each option targets a different buyer (OpenMRS for public health/NGOs, OpenEMR
for US practice management, Bahmni for hospitals, HAPI FHIR as an interoperability server).

## Decision

- Telafiya's PostgreSQL record core is the **system of record** for clinical data.
- Add a **FHIR R4 interoperability layer**: mappings for `Patient`, `Encounter`,
  `Observation`, `ServiceRequest`, `DiagnosticReport`, `MedicationRequest`,
  `Practitioner`, `Organization`, with validated export/import bundles.
- Support an **optional external-EHR adapter** per deployment (OpenMRS first candidate),
  with an identifier crosswalk. HAPI FHIR may be deployed as a sidecar when a standards
  endpoint is required.
- Keep a minimal-but-complete record: demographics, encounters, notes, diagnoses,
  prescriptions, lab orders/results, attachments, audit.

## Consequences

- Offline sync, audit and RBAC remain under our control.
- Deployments with an existing EHR can interoperate instead of being blocked.
- We own clinical-record maintenance and FHIR mapping work; the FHIR layer is the escape hatch.
- Large hospitals needing full inpatient EHR features are not the initial customer.

## Alternatives

- **Third-party EHR as primary** (PRE): loses offline sync simplicity and adds another
  operational system to a small team's burden.
- **No interoperability layer**: faster MVP, but locks deployments out of existing health
  systems and contradicts the portability goal.
