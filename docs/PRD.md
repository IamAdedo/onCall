# Product Requirements Document (PRD) - Telafiya

**Product:** Telafiya - Integrated Multi-Channel Telemedicine Platform
**Tagline:** "Healthcare, just a WhatsApp message away" - even when the network is not.
**Document type:** Product Requirements Document
**Version:** 0.3 (merged)
**Status:** Draft for review
**Date:** 2026-12-20
**Owner:** Product owner (TBD) - **Engineering:** TBD
**Supersedes:** PRD v0.2 (2026-12-20), "WhatsApp-Based Telemedicine Platform" PRD v1.0, "Integrated Multi-Channel Telemedicine Platform" PRE v1
**Related research:** [`docs/research/`](research/README.md)

### Change log

| Version | Date | Change |
| --- | --- | --- |
| 0.1 | 2026-12-20 | Initial comprehensive draft: SMS/USSD channels, offline sync, triage, TDD strategy. |
| 0.2 | 2026-12-20 | Added WhatsApp Business Platform as a first-class channel (provisional). |
| 0.3 | 2026-12-20 | **Merged** the WhatsApp PRD v1.0 and the multi-channel PRE v1: added Telegram, patient mobile app, patient web portal, clinician/lab/pharmacy/support/finance portals, payments (Paystack/Flutterwave), laboratory and pharmacy workflows, EHR/FHIR strategy, secure channel linking, business model, and expanded roles. All source-document features are in scope, prioritised into phases. |

> **Merge note.** Every feature in both source documents is retained ("we are doing all"),
> but placed in a phase. The engineering core from v0.2 (offline sync, TDD, NFR budgets,
> compliance mapping, clinical safety) is kept because it is what makes the product
> deliverable in low-resource clinics. The PRE was a proposal, not a PRD; its content is
> normalised here into decisions, scope, requirements and open questions.

---

## 0. Alignment review of the two input documents

### 0.1 What aligned cleanly

| Topic | WhatsApp PRD v1.0 | PRE v1 | Merged position |
| --- | --- | --- | --- |
| Market | Nigeria, expandable | Nigeria, expandable | **Nigeria first**, multi-country later |
| Database | PostgreSQL | PostgreSQL | **PostgreSQL** |
| Web frontend | React/Next.js | React/Next.js | **Next.js** |
| Backend concept | Node.js, Express or NestJS | Python FastAPI | **TypeScript + NestJS** (see 0.2) |
| Mobile | (not specified) | Flutter | **React Native + Expo** (see 0.2) |
| WhatsApp | Direct Meta Cloud API or BSP, abstraction layer | Meta WhatsApp Business Platform | **Meta Cloud API first + BSP adapter**, one interface |
| Video | Jitsi/Twilio/Agora | WebRTC provider/managed service | **LiveKit self-hosted (recommended) / Jitsi alternative**, phase 2+ |
| Messaging policy | WhatsApp is a channel, not the record | WhatsApp/Telegram are access channels, not records | **Server-side clinical record is authoritative** |
| Payments | Paystack, Flutterwave | (not specified) | **Paystack + Flutterwave adapters** |
| Security basics | TLS, encryption, MFA, RBAC, audit | Same + org-scoped access | **Kept and extended** (Section 11) |

### 0.2 Where the documents did not align with our chosen stack - and the resolution

Only **four** items conflicted with earlier decisions. None requires a stack change.

1. **Backend language - PRE proposes Python/FastAPI.** We keep **TypeScript + NestJS**.
   Capability check: NestJS covers everything the PRE asks of FastAPI (async I/O, OpenAPI
   generation, validation, dependency injection, queues, WebSockets, background workers).
   No gap. If a future data-science/AI service needs Python, it can run as a separate
   sidecar service - not a replacement for the core API.
2. **Mobile - PRE proposes Flutter.** We keep **React Native + Expo**. Needed capabilities:
   SQLite offline storage, camera/audio capture, push notifications, deep links,
   background sync - all supported. Sharing TypeScript with the backend and sync engine
   is a real advantage for a small team.
3. **EHR strategy - PRE proposes a third-party EHR (OpenMRS/OpenEMR/Bahmni/HAPI FHIR)
   as the clinical record system.** This conflicts with the offline-first sync design,
   where our platform must be the system of record that devices reconcile against.
   **Reconciled:** Telafiya owns a minimal clinical record core (Section 9) with a
   **FHIR R4 interoperability layer** and an optional external-EHR adapter for
   deployments that already run one. HAPI FHIR can be deployed as an interoperability
   sidecar if required. No stack change.
4. **Timeline - PRE's roadmap implies a ~12-week MVP; the earlier decision was
   "solo dev, 3-6 months to MVP".** With everything merged, the honest plan is
   **MVP 4-6 months, full ecosystem ~18 months** (Section 15). Scope and timeline are
   the real constraint here, not the stack.

### 0.3 Other reconciliations worth knowing

- **"WhatsApp is the primary interface" vs "mobile app is the primary interface".**
  Merged position: access is **channel-agnostic** - one account, many channels. WhatsApp
  is the default field entry point; the mobile app is the richest experience; the web
  portal is for clinicians and partners. Which is "primary" remains a product decision
  (Section 18).
- **Voice/video consultations over WhatsApp are not possible through the Business API**
  (it cannot place calls). The platform shares a secure WebRTC link through WhatsApp
  instead.
- **OAuth 2.0/OIDC (PRE)** is not required for MVP; our JWT + OTP auth is sufficient.
  OIDC can be added later for partner/HMO portals.
- **USSD** is not mentioned in the new documents; it stays in scope as the feature-phone
  channel.
- **Telegram** is a new channel addition: accepted, phase 2 (note: WhatsApp has far wider
  adoption in Nigeria; Telegram is a convenience channel, not the primary one).
- **Labs and pharmacies** are new additions: accepted, phase 3, with organisation-scoped
  portals.
- **Celery/SQLAlchemy/Alembic (PRE)** map to **BullMQ/Prisma/migrations** in our stack -
  same roles, different tools.

---

## 1. Summary

Telafiya is an integrated multi-channel telemedicine platform for tropical, low-resource
and developing regions. Patients reach care through the channels they already use -
**WhatsApp, Telegram, SMS, USSD** - or the **mobile app / web portal**, while clinics use
an **offline-capable app** that keeps working when the internet does not. Clinicians,
laboratories, pharmacies and administrators work from **role-scoped web portals**. The
platform covers the whole care loop: registration and consent, triage, appointments,
consultations (async messaging, voice notes, images; video in phase 2), prescriptions,
laboratory requests and results, pharmacy fulfilment, payments, follow-up and reporting.

The clinical record lives in the platform's secure backend - never in WhatsApp alone -
and all channels share one patient identity and one conversation model.

### 1.1 Key decisions

| Area | Decision |
| --- | --- |
| Backend | TypeScript + NestJS (modular monolith) |
| Mobile | React Native + Expo (patient app, clinic offline app) |
| Web | Next.js (admin, clinician, lab, pharmacy, support, finance, patient portal) |
| Database / cache | PostgreSQL 16 + Redis (queues, USSD sessions) |
| Patient channels | WhatsApp (Cloud API), Telegram (Bot API), SMS, USSD, mobile app, web |
| SMS/USSD providers | Africa's Talking, Termii, Twilio behind one adapter interface |
| Offline sync | Custom server-authoritative change log over SQLite |
| Video | Phase 2 - LiveKit self-hosted (Jitsi as alternative) |
| Payments | Paystack + Flutterwave adapters (provider-hosted checkout only) |
| EHR strategy | Own clinical record core + FHIR R4 interoperability + optional external EHR adapter |
| USSD role (MVP) | Notifications and appointment checks only |
| Market | Nigeria first |
| Customers | Private clinics, NGOs; later hospitals, labs, pharmacies, HMOs |
| Compliance | NDPA/NDPR first; HIPAA/GDPR configurable profiles |
| E2E encryption | Off by default, optional per clinic |
| Languages | English + Hausa, Yoruba, Igbo, Nigerian Pidgin |
| Testing | Vitest, Playwright, Detox - TDD by default |
| Team/timeline | Solo dev: MVP 4-6 months, full ecosystem ~18 months |
| Name | Telafiya (recommended; "onCall" is only an internal codename) |

---

## 2. Problem & context

**Problem.** Access to care is limited by long waits, travel and transport cost,
shortages of qualified professionals, weak appointment systems, high out-of-pocket
costs, poor follow-up, and low digital sophistication among many patients. Existing
telemedicine products assume constant connectivity, modern devices and Western
identity/payment infrastructure - and require installing yet another app.

**Why now.** Nigeria's telemedicine guidelines were approved in November 2026
(verify official text); smartphone and WhatsApp adoption are high; mobile data costs
(₦400-700/GB) make lightweight design essential; labs and pharmacies are fragmented and
paper-driven.

**What the product must respect** (from research):
- Intermittent connectivity and metered data.
- Low-end devices (1-2 GB RAM Android; feature phones for SMS/USSD).
- Localisation and low literacy (audio, icons, Pidgin).
- Health data is sensitive under NDPA; cross-border processors (Meta, Telegram,
  aggregators) need DPIA, consent and processor agreements.
- Clinical safety: decision support only, never autonomous diagnosis.

---

## 3. Goals, non-goals, success metrics

### 3.1 Goals

| ID | Goal |
| --- | --- |
| G1 | Make care accessible through familiar channels: WhatsApp, Telegram, SMS, USSD, app, web. |
| G2 | Keep clinics operating offline for days with safe sync when connectivity returns. |
| G3 | Deliver red-flag-first, versioned, configurable triage - never independent diagnosis. |
| G4 | Run the full care loop: registration, appointments, consults, prescriptions, labs, pharmacy, payments, follow-up. |
| G5 | Connect a network of clinicians, laboratories, pharmacies and facilities with organisation-scoped portals. |
| G6 | Maintain a central, portable clinical record (FHIR-compatible) while staying deployable on cheap infrastructure. |
| G7 | Protect health data: RBAC, audit, encryption, consent, DSAR, breach workflow (NDPA first). |
| G8 | Be usable by patients with limited digital literacy and by clinicians with limited time. |
| G9 | Scale from one clinic to many facilities, specialties and countries without re-architecture. |

### 3.2 Non-goals

- Not a diagnostic AI or a replacement for clinical judgement.
- Not a full hospital management system (theatre, ICU, inpatient billing) in v1.
- Not an insurance claims engine (HMO integration is a later phase).
- Not a payments company: we integrate licensed processors, never store card data.
- Not hardware/IoT (remote monitoring devices are a later phase).
- Not a general-purpose EHR for large hospitals - external EHR integration is optional.

### 3.3 Success metrics

| Area | Metric | Target |
| --- | --- | --- |
| Access | Registered patients | 1,000 in pilot phase |
| Care | Completed consultations | 500/month pilot |
| Care | Median triage-to-clinician response | ≤ 4 h urban hours, ≤ 24 h otherwise |
| Care | Red-flag escalation | < 15 min |
| Care | Consultation completion without re-contact | ≥ 80% |
| Care | Follow-up completion | ≥ 60% |
| Engagement | Appointment booking conversion | ≥ 50% |
| Engagement | No-show rate | ≤ 20% |
| Quality | Patient satisfaction (CSAT) | ≥ 4.2/5 |
| Quality | Repeat consultation rate | ≥ 25% (care continuity signal) |
| Channel | WhatsApp/SMS delivery success | ≥ 95% |
| Channel | Channel linking success | ≥ 90% of attempts |
| Technical | Sync success (eventually applied, no loss) | ≥ 99.9% |
| Technical | p95 sync round-trip on 2G-class link | ≤ 60 s per 100 KB |
| Technical | Crash-free sessions | ≥ 99% |
| Quality | Domain mutation score | ≥ 70% |
| Operations | Clinician utilisation | Tracked per clinic, target ≥ 50% of available hours |

---

## 4. Users, roles & personas

### 4.1 Role catalogue

| Role | Primary responsibility | Portal |
| --- | --- | --- |
| Patient | Access care, manage own records | WhatsApp/Telegram/SMS/USSD, mobile app, web portal |
| Doctor / consultant | Consult, diagnose, prescribe, request labs | Clinician portal |
| Nurse / clinical assistant | Triage, support consults, follow-up (within scope) | Clinician portal |
| Laboratory | Process requests, verify and publish results | Lab portal |
| Pharmacist | Verify and dispense prescriptions | Pharmacy portal |
| Clinic administrator | Manage clinic staff, schedules, templates | Admin console (clinic scope) |
| Program administrator (NGO) | Oversee multiple clinics, flags, reports | Admin console (program scope) |
| Platform administrator | Operate the platform | Admin console |
| Customer support | Handle enquiries and complaints | Support workspace |
| Finance officer | Payments, reconciliation, refunds | Finance workspace |
| Homecare professional | Home-based services (phase 4) | Mobile provider app |
| HMO / healthcare partner | Referrals and institutional services (phase 4) | Partner portal (OIDC later) |
| Auditor | Read-only compliance review | Audit workspace |

### 4.2 Personas

- **Amina** - patient, rural, smartphone-lite, low literacy. Uses WhatsApp/SMS; occasional data. Needs registration without forms, voice notes, clear instructions, no data waste.
- **Musa** - clinic nurse, offline tablet. Needs fast registration/triage/queue, never loses work, visible sync status.
- **Dr. Ada** - remote clinician. Needs a prioritised queue, full history, fast async review, prescribing, lab requests.
- **Chioma** - lab scientist. Needs clean orders, sample status, structured results, PDF upload, verification.
- **Yusuf** - pharmacist. Needs verifiable prescriptions, stock/pricing, dispense confirmation, delivery tracking.
- **Ngozi** - clinic administrator. Needs staff, schedules, templates, reports.
- **Tunde** - NGO program manager. Needs multi-clinic oversight, flags, exports, budgets.
- **Sade** - support/auditor. Needs account lookup and read-only PHI access with approval.
- **Kelechi** - platform/DevOps admin. Needs deploy, monitor, backup, restore, provider configuration.

---

## 5. Key user journeys

### J1 - WhatsApp-first patient intake (from WhatsApp PRD)
1. Patient messages the clinic number ("Hello, I need a doctor").
2. Welcome + privacy notice + consent (treatment, channel, WhatsApp processing).
3. Registration (minimum fields) or account lookup.
4. Symptom intake / triage; red-flag answers → emergency guidance immediately + urgent human task.
5. Routing: consultation request, appointment, follow-up or support.
6. Everything is mirrored into the platform record, not left in WhatsApp.

### J2 - Multi-channel linking (from PRE)
1. Patient registers (phone OTP) on app/web or via clinic-assisted registration.
2. Patient chooses "Connect WhatsApp" / "Connect Telegram".
3. Platform issues a short-lived linking token; patient confirms inside the channel.
4. Messaging identity is bound to the patient account (never by phone number alone).
5. Patient can disconnect a channel at any time; no PHI is disclosed before verification.

### J3 - Asynchronous consultation
1. Patient submits complaint, photos, voice note (P1) via any channel.
2. Triage → queue → clinician assigned.
3. Clinician reviews history, replies, prescribes, requests labs, refers.
4. Patient notified on preferred channel; summary/prescription delivered securely.
5. Follow-up scheduled; consultation closed with outcome.

### J4 - Offline clinic day (from v0.2)
Morning pull → all-day offline registration/triage/queue/prescription drafts → evening push
with per-record status and conflict surfacing.

### J5 - Clinician shift
Queue by urgency/SLA → open patient (history, triage, attachments) → respond/prescribe →
request lab → close; red flags pinned.

### J6 - Laboratory workflow (from PRE)
Doctor creates lab request (offline-capable) → lab receives in portal → accepts →
patient instructed (visit lab or home sample collection later) → sample status → result
entry (structured + PDF) → verification/approval → doctor and patient notified →
patient views results in app/portal → doctor reviews and advises.

### J7 - Pharmacy workflow (from PRE)
Doctor issues e-prescription → patient chooses participating pharmacy (or is directed) →
pharmacy verifies → availability + price → patient pays → dispense or delivery →
fulfilment status updated → record closed.

### J8 - Payment
Consultation/lab/medication charge → Paystack/Flutterwave hosted checkout link →
webhook confirms payment (idempotently) → receipt + invoice → service unlocked →
refunds handled in the finance workspace. Emergencies are never blocked by payment.

### J9 - Administrator onboarding
Create facility → invite staff → configure channels (SMS/USSD/WhatsApp/Telegram),
flags, templates → enroll devices → monitor sync, delivery, usage and costs.

---

## 6. Scope & phasing

All source-document features are in scope. Priorities: **P0** MVP, **P1** phase 2,
**P2** phase 3, **P3** phase 4.

### Phase 1 - MVP (P0): "useful in a real clinic"
- Monorepo, CI, Docker Compose, backups/restore.
- Auth (phone OTP, clinician login, RBAC), consent capture, audit base.
- Patient registry (offline-capable on clinic app).
- Triage engine + 2 templates (adult febrile, under-5), versioned and validated.
- Async consultations: text + images; clinician queue + notes.
- Prescription PDF + printable patient summary.
- Offline sync for clinic entities with conflict handling.
- WhatsApp channel: Cloud API adapter, inbound/outbound text + media, 24 h window,
  utility templates, cost metering, consent (**provisional scope**).
- SMS adapter with all 3 providers; USSD status/appointment menu.
- Admin console: clinics, users, flags, audit viewer, channel config, devices.
- Feature flags (per clinic).
- i18n framework (English shipped; all strings keyed).

### Phase 2 - Telemedicine core (P1)
- Patient mobile app (React Native): records, prescriptions, chat, notifications.
- Telegram channel; WhatsApp Flows for intake/triage; template management UI.
- Appointments full (slots, reschedule, cancel, reminders), queue management.
- Voice notes + audio prompts; push notifications.
- Video consultation (LiveKit) with low-bandwidth profiles.
- Payments (Paystack/Flutterwave), invoices/receipts.
- Lab requests (doctor-initiated) + notifications; results view in app.
- Referral management; follow-ups.
- Full translations (Hausa, Yoruba, Igbo, Pidgin).
- Reporting dashboards, CSV/JSON exports.
- NIN optional linking; DSAR tooling; retention jobs.
- E2E encryption optional per clinic (in-app only).

### Phase 3 - Care network (P2)
- Laboratory portal: full order lifecycle, structured results + PDF, verification, billing.
- Pharmacy portal: prescription reception, stock/pricing, fulfilment, delivery.
- Patient web portal; clinician/lab/pharmacy/admin/support/finance workspaces refined.
- FHIR R4 interoperability layer + external EHR adapter (optional per deployment).
- Support ticketing and finance reconciliation workspaces.
- Multi-facility and multi-organisation accounts.
- Home sample collection coordination.
- Advanced analytics.

### Phase 4 - Scale (P3)
- HMO/insurance integration, corporate health programmes.
- Homecare/home nursing/home doctor visits.
- Specialist marketplace and multi-location lab networks.
- Remote patient monitoring devices.
- AI-assisted administrative support (clinically bounded, human-approved).
- Multi-country configuration (Ghana, Kenya, Francophone Africa with French).
- Kubernetes/Helm path, FHIR ecosystem expansion.

---

## 7. Functional requirements

Conventions: `FR-<MODULE>-<n>` [priority]. Every **P0** requirement is test-first
(Section 14). Acceptance criteria use Given/When/Then shorthand.

### 7.1 Identity & access (`FR-AUTH`)

- **FR-AUTH-01 [P0]** Patient registers/signs in with phone + OTP.
  *AC:* Given an unregistered phone, when the OTP is verified, then a patient record is created and a session issued. Given a registered phone, the existing patient is reused (no duplicate).
- **FR-AUTH-02 [P0]** OTPs expire (10 min), are single-use and rate-limited per phone, IP and hour. *AC:* Given 5 wrong attempts, then the OTP is invalidated and further attempts throttled.
- **FR-AUTH-03 [P0]** Clinicians/admins authenticate with phone OTP + password (argon2id); TOTP 2FA is configurable and mandatory for platform admins.
- **FR-AUTH-04 [P0]** Access tokens are short-lived RS256 JWTs (≤ 15 min) with rotating refresh tokens; logout revokes the token family.
- **FR-AUTH-05 [P0]** Every API action is authorised by RBAC with organisation scoping (clinic, lab, pharmacy, program). *AC:* Every role × resource × action matrix cell is asserted by tests; unlisted cells deny by default.
- **FR-AUTH-06 [P0]** Devices enroll with a device-bound credential and can be revoked remotely.
- **FR-AUTH-07 [P0]** Consent is captured before processing - treatment consent, per-channel messaging consent (WhatsApp, Telegram, SMS), privacy-notice version - stored with timestamp, language and actor; withdrawal supported.
- **FR-AUTH-08 [P0]** Repeated failed logins lock the account for a cool-down and raise an audit event.
- **FR-AUTH-09 [P3]** OIDC login for partner/HMO portals; existing roles still apply.

### 7.2 Channel identity linking (`FR-LINK`)

- **FR-LINK-01 [P1]** Linking a messaging identity (WhatsApp/Telegram) uses a short-lived, single-use token issued to an authenticated patient - never phone-number matching alone.
- **FR-LINK-02 [P1]** Patients can connect and disconnect each channel at any time; disconnection is audited.
- **FR-LINK-03 [P1]** One messaging identity maps to at most one patient account; relinking requires an explicit controlled process (support + audit).
- **FR-LINK-04 [P1]** No PHI is disclosed to an unverified messaging identity; unlinked numbers get only registration/support menus.

### 7.3 Patient registry (`FR-PAT`)

- **FR-PAT-01 [P0]** Create a patient with the minimum fields (name, phone, sex, DOB/age estimate, location, language); works offline with client-generated ids.
- **FR-PAT-02 [P0]** Search by name/phone/id with fuzzy matching and a duplicate warning before creation.
- **FR-PAT-03 [P1]** Optional NIN linking (11 digits) - validated, encrypted, masked, consented.
- **FR-PAT-04 [P0]** Patient timeline: consultations, triage, prescriptions, attachments, appointments, lab orders/results, payments.
- **FR-PAT-05 [P1]** Merge duplicate patients with a reversible audit trail.
- **FR-PAT-06 [P2]** Patient self-service web portal (OTP login) for summaries and documents.

### 7.4 Patient mobile app (`FR-APP`)

- **FR-APP-01 [P1]** Register/login (phone OTP or email+OTP), manage profile, connect WhatsApp/Telegram.
- **FR-APP-02 [P1]** Discover doctors (specialty, availability) and book or request consultations.
- **FR-APP-03 [P1]** Chat with clinicians; join audio/video sessions; view consultation history and follow-up instructions.
- **FR-APP-04 [P1]** View medical records, prescriptions, lab results (download PDFs), and uploaded documents.
- **FR-APP-05 [P1]** View lab requests, choose a lab where enabled, track status, receive results.
- **FR-APP-06 [P1]** View prescriptions, find participating pharmacies, check availability, request pickup/delivery.
- **FR-APP-07 [P1]** Pay for consults/labs/medication via provider-hosted checkout; view receipts and history.
- **FR-APP-08 [P1]** Notifications: appointments, consultation updates, results, medication reminders.
- **FR-APP-09 [P1]** Offline read cache of recent records; queued actions sync later.

### 7.5 Triage (`FR-TRI`)

- **FR-TRI-01 [P0]** Author triage templates as JSON: nodes, answer types, branching, red-flag rules, outcomes with urgency (`emergency|urgent|semi_urgent|routine|self_care`).
- **FR-TRI-02 [P0]** Validate templates: schema, no unreachable nodes, all paths terminate, every red flag can reach an emergency outcome, translations present; invalid templates cannot be published.
- **FR-TRI-03 [P0]** Publishing is immutable and versioned; sessions pin their version; retired versions stay readable.
- **FR-TRI-04 [P0]** Start a session from clinic app (offline), WhatsApp (menu/Flow, P1), SMS menu or dashboard.
- **FR-TRI-05 [P0]** Red-flag invariant: a red-flag answer immediately raises urgency to at least `urgent` and creates an escalation task; later answers cannot lower it.
- **FR-TRI-06 [P0]** Outcome shows urgency, plain-language localised advice and next steps; creates a consultation for urgent cases or on request.
- **FR-TRI-07 [P0]** Triage works fully offline on clinic devices and syncs later.
- **FR-TRI-08 [P0]** Every answer, template version and outcome is auditable.
- **FR-TRI-09 [P1]** WhatsApp Flow-based intake renders the same question definitions.

### 7.6 Consultations & appointments (`FR-CON`, `FR-SCH`)

- **FR-CON-01 [P0]** Consultation created from triage, registration or clinician initiation; type async (MVP) or video (P1).
- **FR-CON-02 [P0]** Async messages: text + image (MVP); voice note and documents (P1).
- **FR-CON-03 [P0]** Clinician queue ordered by urgency/SLA with red-flag pinning, self/admin assignment.
- **FR-CON-04 [P0]** Structured clinical notes (SOAP fields, all optional) - immutable after signing; amendments create a new version.
- **FR-CON-05 [P0]** Lifecycle `open → in_review → awaiting_patient → resolved | referred | closed | cancelled`, every transition audited.
- **FR-CON-06 [P1]** Follow-ups link to the parent consultation and can be scheduled.
- **FR-CON-07 [P0]** Clinician can issue prescription/referral and request lab tests from a consultation.
- **FR-CON-08 [P1]** Accept/decline consultation requests with a reason (capacity management).
- **FR-SCH-01 [P1]** Appointments: create/reschedule/cancel, provider availability, slots, confirmation.
- **FR-SCH-02 [P0]** Walk-in queue for clinics: check-in → triage → seen; reorderable; offline-capable.
- **FR-SCH-03 [P1]** Clinician availability and slot templates.
- **FR-SCH-04 [P1]** Reminders at T-24 h and T-2 h on the patient's preferred channel.
- **FR-SCH-05 [P1]** Booking policy per clinic: patient selects a doctor, or system assigns (open question).

### 7.7 Media (`FR-MED`)

- **FR-MED-01 [P0]** Client-side image compression (≤ 300 KB target, max 1600 px, adaptive quality); original not uploaded by default (configurable).
- **FR-MED-02 [P0]** Resumable chunked uploads (≤ 256 KB chunks) with retry/backoff surviving app restarts.
- **FR-MED-03 [P0]** SHA-256 checksum verified end to end; content-type sniffed server-side; disallowed types rejected; virus-scan hook before availability.
- **FR-MED-04 [P0]** EXIF stripped (privacy) except orientation, applied to pixels.
- **FR-MED-05 [P0]** Server thumbnails; short-lived signed URLs; every access audited.
- **FR-MED-06 [P1]** Voice notes: Opus mono ≤ 24 kbps, 60 s ≤ 250 KB.

### 7.8 Clinician portal (`FR-CLIN`)

- **FR-CLIN-01 [P0]** Dashboard: today's appointments, pending requests, completed consults, upcoming.
- **FR-CLIN-02 [P0]** Patient profile, relevant history, previous consultations, submitted info - each view audited.
- **FR-CLIN-03 [P0]** Consultation management: accept/decline, notes, assessment, prescriptions, lab requests, follow-ups.
- **FR-CLIN-04 [P1]** Start voice/video session from the dashboard (LiveKit), with low-bandwidth fallback to audio.
- **FR-CLIN-05 [P1]** Send targeted updates and request additional information from the patient.
- **FR-CLIN-06 [P1]** Lab result review with acknowledgment and patient advice.

### 7.9 Laboratory (`FR-LAB`)

- **FR-LAB-01 [P2]** Laboratory organisation registration and profile (licence fields, catalogue).
- **FR-LAB-02 [P2]** Test catalogue management (name, code, price, sample type, turnaround).
- **FR-LAB-03 [P2]** Receive, accept or reject lab orders with a reason; patient/sample identification.
- **FR-LAB-04 [P2]** Sample collection and processing status tracking.
- **FR-LAB-05 [P2]** Structured result entry plus optional PDF report upload.
- **FR-LAB-06 [P2]** Result verification/approval by an authorised lab professional before release.
- **FR-LAB-07 [P2]** Notify doctor and patient when results are ready; patient sees results in app/portal.
- **FR-LAB-08 [P2]** Lab billing records and settlements.
- **FR-LAB-09 [P3]** Home sample collection coordination.

### 7.10 Pharmacy (`FR-PHAR`)

- **FR-PHAR-01 [P2]** Pharmacy organisation registration and profile.
- **FR-PHAR-02 [P2]** Receive prescriptions; verify authenticity/QR and pharmacist review.
- **FR-PHAR-03 [P2]** Medication availability and pricing management.
- **FR-PHAR-04 [P2]** Fulfilment: dispense confirmation, partial fulfilment, substitution with prescriber approval where required.
- **FR-PHAR-05 [P2]** Delivery or pickup management with status tracking.
- **FR-PHAR-06 [P2]** Payment and transaction records linked to prescriptions.

### 7.11 Payments & finance (`FR-PAY`)

- **FR-PAY-01 [P1]** One `PaymentProvider` interface with Paystack and Flutterwave implementations; selectable per organisation.
- **FR-PAY-02 [P1]** Provider-hosted checkout only; the platform never stores card data (PCI SAQ-A posture).
- **FR-PAY-03 [P1]** Webhooks verified by signature and processed idempotently (one payment → one confirmation). *AC:* Replaying the same webhook never double-credits or double-books.
- **FR-PAY-04 [P1]** Invoices and receipts (PDF) per transaction; transaction history per patient/organisation.
- **FR-PAY-05 [P2]** Refund workflow with approval and provider reconciliation.
- **FR-PAY-06 [P2]** Finance workspace: reconciliation, clinician/lab/pharmacy payouts, commission calculation, revenue reports.
- **FR-PAY-07 [P0]** Emergency or red-flag care is never blocked by payment; payment state is independent of clinical escalation.

### 7.12 Prescriptions & documents (`FR-RX`)

- **FR-RX-01 [P0]** Prescription PDF: clinic header, patient, drug/strength/dose/frequency/duration, localised instructions, prescriber + licence, date, QR verification. Deterministic (golden-tested).
- **FR-RX-02 [P0]** Printable patient summary (plain-language advice, meds, follow-up, contact).
- **FR-RX-03 [P1]** Referral document (facility, reason, urgency, transport advice).
- **FR-RX-04 [P1]** Public QR verification endpoint (validity + issuer only, no PHI).

### 7.13 Notifications (`FR-NOT`)

- **FR-NOT-01 [P0]** Channel preference per patient (WhatsApp/Telegram/SMS/USSD/app) with per-category opt-in/out.
- **FR-NOT-02 [P0]** Transactional outbox + worker delivery with retries and dead-lettering.
- **FR-NOT-03 [P0]** Localised, versioned templates validated against channel limits (SMS segments, USSD 182 chars, WhatsApp parameters).
- **FR-NOT-04 [P0]** Delivery receipts update status; permanent failure falls back to the next channel (configurable).

### 7.14 SMS & USSD (`FR-SMS`, `FR-USSD`)

- **FR-SMS-01 [P0]** `SmsProvider` interface with Africa's Talking, Termii and Twilio implementations passing one contract suite.
- **FR-SMS-02 [P0]** Deterministic GSM-7/UCS-2 detection, 160/153/70/67 segmentation, segment count shown before sending.
- **FR-SMS-03 [P0]** Inbound SMS webhook normalised and idempotent by provider message id; signatures verified.
- **FR-SMS-04 [P0]** Provider selectable per clinic; encrypted credentials; failures visible to admins.
- **FR-USSD-01 [P0]** Stateless USSD handler: session state keyed by session id + TTL; `CON`/`END`; normalised input accumulation.
- **FR-USSD-02 [P0]** MVP menu: check appointment, triage status, clinic hours, request callback; each screen ≤ 182 chars and localisable.
- **FR-USSD-03 [P0]** One `UssdRequest`/`UssdResponse` model across aggregator payloads.
- **FR-USSD-04 [P1]** USSD actions audited and rate-limited per phone.

### 7.15 WhatsApp (`FR-WA`) - **PROVISIONAL pending product details**

- **FR-WA-01 [P0-PROV]** Meta Cloud API adapter (plus one BSP later): webhook receiver, outbound text/media/templates.
- **FR-WA-02 [P0-PROV]** Webhook security: `X-Hub-Signature-256`, constant-time comparison, idempotency by message id.
- **FR-WA-03 [P0-PROV]** 24 h customer service window tracked per conversation; free-form only inside, approved templates outside; state machine property-tested.
- **FR-WA-04 [P0-PROV]** Template registry: submit, cache status, render variables, fallback to SMS when rejected/paused.
- **FR-WA-05 [P0-PROV]** Inbound media downloaded, scanned, compressed, stored as attachments linked to the conversation.
- **FR-WA-06 [P0-PROV]** WhatsApp messages appear in the unified conversation model with SMS/Telegram/in-app.
- **FR-WA-07 [P1-PROV]** WhatsApp Flows for intake and triage (schema-validated server-side).
- **FR-WA-08 [P0-PROV]** Cost metering per message (category, price snapshot, clinic) with budget caps and alerts.
- **FR-WA-09 [P0-PROV]** Consent + PHI minimisation policy: per-channel opt-in; configurable message-content policy (full text vs secure-link only); DPIA on record.
- **FR-WA-10 [P0-PROV]** Fallback to SMS/USSD by preference order when delivery fails or the channel is disabled.

### 7.16 Telegram (`FR-TG`)

- **FR-TG-01 [P1]** Telegram Bot API adapter (grammY): webhook with secret token, text/media messages, inline keyboards.
- **FR-TG-02 [P1]** Account linking via short-lived deep-link token (never phone-only).
- **FR-TG-03 [P1]** Inbound media stored with the same pipeline as WhatsApp/SMS attachments.
- **FR-TG-04 [P1]** Unified conversation model - one thread per patient visible across channels.
- **FR-TG-05 [P1]** Usable as a fallback/notification channel, never the only channel for urgent care.

### 7.17 EHR / FHIR interoperability (`FR-EHR`)

- **FR-EHR-01 [P2]** FHIR R4 mapping for core resources: `Patient`, `Encounter`, `Observation`, `ServiceRequest`, `DiagnosticReport`, `MedicationRequest`, `Practitioner`, `Organization`.
- **FR-EHR-02 [P2]** Export/import endpoints (FHIR bundle) with validation and audit.
- **FR-EHR-03 [P2]** Optional external EHR adapter (OpenMRS/OpenEMR/Bahmni/HAPI FHIR evaluated per deployment); the platform stays the system of record for synced clinic data.
- **FR-EHR-04 [P2]** Identifier crosswalk between platform ids and external system ids.

### 7.18 Offline sync (`FR-SYNC`)

- **FR-SYNC-01 [P0]** Device enrollment with clinic scope, device id and initial cursor; paginated bootstrap.
- **FR-SYNC-02 [P0]** Push batches with idempotency keys, base versions and per-op results (`applied|conflict|rejected`), returning canonical entities.
- **FR-SYNC-03 [P0]** Cursor-based ordered pull with tombstones; cursor advances only after a successful local transaction.
- **FR-SYNC-04 [P0]** Per-entity conflict policy (Section 10.5); every conflict persisted and surfaced, never silently dropped.
- **FR-SYNC-05 [P0]** Idempotent replay of any batch.
- **FR-SYNC-06 [P0]** Tombstones prevent resurrection.
- **FR-SYNC-07 [P0]** Full resync when a cursor is expired/invalid, with progress UI.
- **FR-SYNC-08 [P0]** Bandwidth profiles (low/medium/high) controlling batch size, image quality and prefetch.

### 7.19 Admin, support & finance workspaces (`FR-ADM`)

- **FR-ADM-01 [P0]** Organisation CRUD (clinic/lab/pharmacy/program): name, location, timezone, languages, channels, branding, flags.
- **FR-ADM-02 [P0]** Invite/manage staff across organisations; deactivate users; view sessions and devices.
- **FR-ADM-03 [P0]** Feature flags: per organisation/role/percentage overrides, audited.
- **FR-ADM-04 [P0]** Audit log viewer with filters and export (export P1).
- **FR-ADM-05 [P1]** Triage template editor with validation and preview; medical-lead approval workflow.
- **FR-ADM-06 [P0]** Channel configuration (SMS/USSD/WhatsApp/Telegram) with encrypted secrets, masked display and connection tests.
- **FR-ADM-07 [P0]** Device management: list, last sync, pending ops, remote revoke.
- **FR-ADM-08 [P2]** Support ticketing workspace: patient requests, complaints, assignment, escalation, communication history.
- **FR-ADM-09 [P2]** Finance workspace: transactions, payouts, commissions, refunds, reconciliation, revenue reports.
- **FR-ADM-10 [P2]** Multi-organisation accounts (a hospital group, lab network or pharmacy chain as separate organisations).

### 7.20 Reporting & export (`FR-REP`)

- **FR-REP-01 [P1]** Consultation metrics: volume, response time, completion, by clinic/period.
- **FR-REP-02 [P1]** Triage urgency distribution and red-flag counts.
- **FR-REP-03 [P0]** CSV/JSON export with a PHI warning and an audit event per export.
- **FR-REP-04 [P1]** DSAR export (machine-readable) and erase workflow with documented legal-retention exceptions.

### 7.21 Audit (`FR-AUD`)

- **FR-AUD-01 [P0]** Append-only audit events for auth, PHI access, mutations, exports, admin/flag changes, device actions and channel sends.
- **FR-AUD-02 [P0]** Opening a patient record or attachment records actor, purpose, IP, device, timestamp.
- **FR-AUD-03 [P1]** Audit export and configurable retention (default 6 years).

### 7.22 Feature flags (`FR-FLAG`)

- **FR-FLAG-01 [P0]** Deterministic evaluation (organisation, role, stable-hash percentage), server-side for APIs and exposed to clients.
- **FR-FLAG-02 [P0]** Every change audited with before/after values.

### 7.23 Integrations (`FR-INT`)

- **FR-INT-01 [P1]** Integration adapter interface (outbound): mapping, signing, retries.
- **FR-INT-02 [P1]** Exponential backoff + dead-letter queue visible to admins.
- **FR-INT-03 [P1]** Integrations feature-flagged per clinic, disabled by default.

### 7.24 Operations (`FR-OPS`)

- **FR-OPS-01 [P0]** `/healthz` (liveness) and `/readyz` (DB, storage, queue).
- **FR-OPS-02 [P0]** Encrypted automated backups (Postgres + object-storage manifest) with a documented, regularly tested restore.
- **FR-OPS-03 [P0]** Versioned forward-only migrations, tested from empty and from the previous release fixture.

---

## 8. Non-functional requirements

| ID | Requirement | Target / measure | How verified |
| --- | --- | --- | --- |
| NFR-PERF-01 | API latency | p95 ≤ 500 ms, p99 ≤ 1500 ms on 4 vCPU/8 GB | k6 load tests (nightly) |
| NFR-PERF-02 | Payload budgets | Triage form ≤ 50 KB gzipped; default sync pull batch ≤ 100 KB | Payload-size assertions |
| NFR-PERF-03 | Media budgets | Image ≤ 300 KB typical; 60 s voice note ≤ 250 KB | Property tests over fixtures |
| NFR-PERF-04 | Mobile startup | Cold start ≤ 3 s on a 2 GB-RAM Android | Detox timing on reference device |
| NFR-OFF-01 | Offline endurance | Clinic app fully functional ≥ 14 days offline; 200 MB disk guard | Simulation + soak test |
| NFR-OFF-02 | Sync UX | Automatic resume, no user action, per-record status visible | Detox airplane-mode scenarios |
| NFR-DEV-01 | Device support | Android 9+ (API 28), iOS 15+, evergreen browsers | Release matrix |
| NFR-DEV-02 | Low-end usability | Usable on 1 GB RAM (degraded); target 2 GB | Manual matrix + profiles |
| NFR-SEC-01 | Transport | TLS 1.2+ (1.3 preferred), HSTS | Config tests + ZAP |
| NFR-SEC-02 | At rest | AES-256 (DB/storage), SQLCipher on device, encrypted secrets | Inspection + tests |
| NFR-SEC-03 | Credentials | Argon2id, RS256 JWT, 15-min access tokens, rotating refresh | Unit tests |
| NFR-SEC-04 | App security | OWASP ASVS Level 2 target; ZAP baseline in CI | Security tests |
| NFR-SEC-05 | Payments | No card data stored; hosted checkout; signed webhook verification | Code review + tests |
| NFR-PRIV-01 | Minimisation | Every field has a documented purpose; retention jobs enforced | Data inventory + retention tests |
| NFR-PRIV-02 | Data subject rights | DSAR export ≤ 30 days (automated); erase with exceptions | E2E on fixture patient |
| NFR-PRIV-03 | Breach | Runbook, 72 h NDPC template, subject notification drafts | Tabletop drill |
| NFR-AVL-01 | Availability | 99.5% monthly for single-node deployments; degraded mode documented | Uptime monitor |
| NFR-ACC-01 | Accessibility | WCAG 2.1 AA web; ≥ 44 px targets; screen-reader labels; contrast | axe-core + manual |
| NFR-I18N-01 | Localisation | All strings from catalogs; 4 languages by v1; fallback English | Hardcoded-string lint + missing-key tests |
| NFR-OBS-01 | Observability | Structured logs with request ids, metrics, health endpoints; **no PHI in logs** | Log-scrubbing tests |
| NFR-DEP-01 | Deployability | Fresh VPS to running stack ≤ 15 min (Docker Compose); restore drill documented | Compose deployment test |
| NFR-DEP-02 | Footprint | Pilot floor 2 vCPU/4 GB/20 GB; comfortable 4 vCPU/8 GB | Load baseline |
| NFR-COST-01 | Data cost | Default profile ≤ 1 MB per consultation interaction | Budget assertions |
| NFR-INT-01 | Interoperability | FHIR R4 resources validate against the official validator | Contract tests |
| NFR-MT-01 | Multi-tenancy | Every query is organisation-scoped; cross-tenant access impossible | Repository-scope tests |
| NFR-CHAN-01 | Channel consistency | The same patient/conversation state is visible from every channel | Cross-channel E2E |

---

## 9. Data model (high level)

| Entity | Purpose | Sync | PII class |
| --- | --- | --- | --- |
| `Organization` | Clinic / lab / pharmacy / program tenant (type-scoped) | read | - |
| `User` | Login identity (patient, clinician, staff, partner) | server | sensitive |
| `Session` / `RefreshToken` | Auth sessions | server | sensitive |
| `Device` | Enrolled clinic device / patient phone | server | sensitive |
| `ChannelIdentity` | Verified WhatsApp/Telegram/SMS identity ↔ patient | server | sensitive |
| `LinkToken` | Short-lived channel-linking token | server | secret |
| `Consent` | Purpose/channel/version consent records | synced | sensitive |
| `Patient` | Demographics | synced | PHI |
| `PatientIdentifier` | NIN etc. (encrypted, masked) | server | PHI |
| `Clinician` | Profile, licence, specialty, organisation membership | synced (read) | sensitive |
| `TriageTemplate` / `Version` | Versioned decision trees | synced (read) | - |
| `TriageSession` / `TriageAnswer` | Per-patient triage run | synced | PHI |
| `Consultation` | Encounter | synced | PHI |
| `ConsultationNote` | Signed SOAP notes (amendments) | synced | PHI |
| `Message` | Unified conversation messages (all channels) | synced | PHI |
| `Attachment` | Media metadata; bytes in object storage | synced (meta) | PHI |
| `Appointment` / `QueueEntry` | Scheduling | synced | PHI |
| `Prescription` / `PrescriptionItem` | Issued prescriptions | synced | PHI |
| `LabOrder` / `LabResult` | Requests, sample status, structured results | synced | PHI |
| `PharmacyOrder` | Fulfilment records | server | PHI |
| `Referral` / `Document` | Referral and generated PDFs | synced (meta) | PHI |
| `Payment` / `Invoice` / `Refund` / `Payout` | Financial records | server | sensitive |
| `Notification` / `Delivery` | Outbox + delivery status | server | PHI-lite |
| `ChannelAccount` | Provider config (encrypted secrets) | server | secret |
| `WhatsAppConversation` / `WhatsAppTemplate` | Window state, template registry | server | PHI-lite |
| `TelegramConversation` | Telegram-specific state | server | PHI-lite |
| `UsageMeter` | Per-message/channel cost entries | server | - |
| `EhrMapping` | Platform id ↔ external EHR id | server | - |
| `SupportTicket` | Support conversations | server | PHI-lite |
| `ChangeLogEntry` | Ordered server change feed | server | PHI |
| `ProcessedOperation` | Idempotency ledger | server | - |
| `ConflictLog` | Rejected/merged ops for review | server | PHI |
| `AuditEvent` | Append-only audit trail | server | PHI-lite |
| `FeatureFlag` / `Override` | Flags | server | - |
| `IntegrationConfig` | External integration settings | server | secret |

Rules: PHI never appears in logs or analytics; identifiers are encrypted with keys managed outside the DB; attachments are referenced, not embedded; deletes are tombstoned.

**Clinical record strategy.** The platform's own Postgres is the authoritative clinical record (needed for offline sync). FHIR R4 mapping (FR-EHR) provides portability and optional integration with an external EHR. A deployment that already runs OpenMRS/OpenEMR/Bahmni can connect it as an external system while Telafiya remains the source of truth for clinic-synced data.

---

## 10. Sync protocol specification

### 10.1 Roles and flow

```
Clinic device (SQLite)                    Server (Postgres)
┌──────────────────┐   POST /sync/push   ┌─────────────────────┐
│ outbox (ops)     │ ──────────────────► │ authz + apply (tx)  │
│ local tables     │ ◄────────────────── │ per-op results      │
│ _sync_state      │   GET /sync/pull    │ ChangeLogEntry seq  │
└──────────────────┘ ◄────────────────── └─────────────────────┘
```

The device is the write authority while offline; the server is authoritative after sync.

### 10.2 Operation envelope

```json
{
  "opId": "018f3c9e-...-uuidv7",
  "deviceId": "dev_...",
  "entityType": "patient",
  "entityId": "pat_...",
  "op": "create | update | delete | action",
  "baseVersion": 3,
  "payload": { "...": "..." },
  "clientTimestamp": "2026-12-20T09:15:00Z"
}
```

`opId` is the idempotency key; `baseVersion` enables optimistic concurrency;
`action` covers transitions such as `consultation.sign`, `triage.submit`,
`lab_request.accept`.

### 10.3 Endpoints

| Endpoint | Behaviour |
| --- | --- |
| `POST /sync/push` | `{deviceId, ops[]}` (limit per bandwidth profile). Returns `{results[], serverCursor}` with per-op `{opId, status, serverEntity?, conflict?}`. |
| `GET /sync/pull?cursor=N&limit=K` | Returns `{changes[], nextCursor, hasMore}` ordered by `serverVersion`, tombstones included. |
| `GET /sync/bootstrap` | First-time snapshot metadata + initial cursor, paginated by entity type. |
| `POST /sync/ack` | Optional applied-range acknowledgement for monitoring. |

### 10.4 Cursor semantics

- `serverVersion` is a monotonic bigint assigned in the same transaction as the change.
- Pull: `WHERE server_version > :cursor ORDER BY server_version LIMIT K`.
- The device persists cursor + applied changes in one SQLite transaction.
- Cursor older than retention → `410 CURSOR_EXPIRED` → full resync.

### 10.5 Conflict policies

| Entity | Policy | Losing data |
| --- | --- | --- |
| Message, TriageAnswer, AuditEvent | Append-only merge | none |
| ConsultationNote | Server wins; amendment creates a new version | local version → ConflictLog |
| Prescription | Immutable once issued; changes create a new prescription | draft remains draft |
| Consultation transitions | Optimistic concurrency; invalid transition rejected | op returned with conflict |
| Patient demographics | Field-level merge; server wins identifiers | merged values logged |
| Appointment / QueueEntry | Server wins | local version logged |
| LabOrder status | Server wins (lab portal is authoritative) | local version logged |
| Drafts (unsent triage/message) | Client wins until submitted | none |

### 10.6 Error model

| Code | Meaning | Client behaviour |
| --- | --- | --- |
| 200 + per-op `conflict` | Stale base version / policy conflict | Fetch server entity, show conflict, keep local copy in log |
| 401 | Auth invalid | Re-authenticate; keep outbox |
| 403 | Not permitted | Mark rejected (never retry) + audit |
| 410 | Cursor expired | Full resync |
| 413 | Batch too large | Halve batch, retry |
| 422 | Validation error | Mark rejected with field errors; user fixes |
| 429 | Rate limited | Exponential backoff with jitter |
| 5xx | Transient | Retry with backoff; outbox persists |

### 10.7 Invariants (property-based simulation tests)

1. Convergence: quiescent devices at head equal server state.
2. No loss: every op acknowledged `applied` exists exactly once.
3. Idempotency: replay has no additional effect.
4. Order independence for mergeable entities.
5. Monotonic, gapless cursor per device.
6. Authz: a device never mutates beyond its user's permissions.
7. Conflict visibility: every conflict persisted and surfaced.
8. No resurrection after tombstones.

### 10.8 Schema evolution & recovery

- Payloads carry `schemaVersion`; server supports current + previous client versions; minimum version enforced with a clear upgrade message.
- Client migrations tested against fixture DBs from every released version.
- Lost device → re-enroll + full resync. Corrupt DB → rebuild. Server restore → devices ahead of the restored server get 410 and full resync.

---

## 11. Security, privacy & compliance

### 11.1 Threat model (summary)

| Threat | Example | Mitigation |
| --- | --- | --- |
| Spoofing | Stolen clinic tablet; fake WhatsApp webhook | Device-bound tokens, remote revoke, SQLCipher, signature verification |
| Tampering | Malicious sync/Telegram payload | Server validation, authz, optimistic concurrency, audit |
| Repudiation | Clinician denies prescribing | Signed notes/prescriptions, immutable audit |
| Information disclosure | PHI in logs, wrong-patient channel link, shared devices | Log scrubbing tests, linking tokens, RBAC, signed URLs, encryption |
| DoS | SMS/USSD/webhook floods | Rate limits, signature checks, queues |
| Elevation of privilege | Role bypass, cross-org access | Matrix-tested RBAC, deny-by-default, organisation scoping tests |
| Payment fraud | Forged/replayed payment webhook | Signature verification, idempotency, reconciliation |
| Supply chain | Malicious dependency | Lockfiles, OSV audit in CI, minimal deps |

### 11.2 Controls

- Deny-by-default RBAC; organisation scoping enforced in repositories and tested per query.
- Secrets in environment/KMS, never in the repo; channel credentials encrypted.
- Append-only audit; PHI access logged.
- TLS in transit; AES-256 at rest; SQLCipher on devices.
- Boundary validation with shared Zod contracts.
- Payment data never touches our servers (hosted checkout).
- Dependency/container scanning in CI.

### 11.3 RBAC (summary - full matrix is executable in tests)

| Role | Patients | Consults | Prescriptions | Lab | Pharmacy | Templates | Admin | Flags | Audit | Exports |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| patient | own | own | own read | own | own | - | - | - | - | - |
| clinician | assigned org | read/write assigned | issue | order | read | read | - | - | own actions | - |
| clinic_admin | org | read | read | read | - | read | org scope | org scope | org read | org |
| program_admin | - | aggregate | - | aggregate | - | read | program orgs | program scope | read | program |
| lab_partner | assigned orders | read (order context) | read | process/verify | - | - | - | - | own actions | - |
| pharmacist | assigned Rx | read (Rx context) | read/dispense | - | process | - | - | - | own actions | - |
| finance | - | - | read | read | read | - | - | - | own actions | finance |
| support | with approval | masked | masked | masked | masked | - | limited | - | own actions | - |
| auditor | - | masked read | masked | masked | masked | - | - | - | read | - |
| sysadmin | - | - | - | - | - | manage | all | all | all | with approval |

### 11.4 NDPA mapping

| NDPA principle | Implementation |
| --- | --- |
| Lawful basis | Consent ledger (treatment, channel, privacy version) |
| Purpose limitation | Per-field purpose in the data inventory |
| Minimisation | WhatsApp PHI policy, EXIF stripping, optional NIN, no PHI in logs |
| Storage limitation | Retention schedule + automated jobs (11.7) |
| Accuracy | Patient edit + merge with audit |
| Security | Encryption, RBAC, audit, device management |
| Breach notification | Incident runbook + 72 h NDPC template |
| Data subject rights | DSAR export/erase tooling (P1) |
| Cross-border transfer | DPIA + processor agreements for Meta/Telegram/aggregators; disclosed in the notice |
| Accountability | Processing register, DPIAs, audit trail |

### 11.5 HIPAA/GDPR mapping (configurable)

- HIPAA: access control, audit controls, integrity, transmission security, workforce checklist, BAAs where applicable, minimum-necessary principle, 6-year audit retention option.
- GDPR: lawful basis and consent records, portability export, erasure workflow with clinical exceptions, DPIA template, processor agreements, EU-region deployment option later.
- A configuration profile per organisation sets retention, consent text and channel policy.

### 11.6 Channel privacy policies

- **WhatsApp:** business-API messages are not end-to-end encrypted from the business; Meta/BSP process content. Default notifications carry minimal PHI ("Your result is ready. Open: <link>"). Full clinical text over WhatsApp is a per-clinic opt-in requiring consent + DPIA.
- **Telegram:** bot messages traverse Telegram servers; same minimisation policy as WhatsApp. Telegram bots cannot be E2E encrypted with the user.
- **SMS/USSD:** unencrypted at the carrier level; never include diagnoses, results or identifiers beyond a first name and a secure link/code.
- Inbound channel content is stored encrypted with the same retention as in-app messages.
- Separate, revocable consent per channel; no PHI before channel linking is verified.

### 11.7 Retention schedule (defaults)

| Data | Retention |
| --- | --- |
| Clinical records (consult, notes, prescriptions, lab results) | 6 years after last encounter (configurable) |
| Messages / attachments | Same as the clinical record |
| Audit events | 6 years |
| Raw provider payloads (SMS/USSD/WhatsApp/Telegram) | 90 days, then deleted (normalised clinical content retained) |
| Usage/cost meters | 2 years |
| Auth/session metadata | 1 year |
| Payment records | Per provider + local financial rules (7 years) |
| Backups | 30 days rolling + monthly for 12 months (encrypted) |

### 11.8 Regulatory considerations (Nigeria)

NDPA 2023 and NDPC guidance; MDCN and the National Telemedicine Guidelines; Pharmacy Council of Nigeria (PCN) for pharmacy workflows; Medical Laboratory Science Council for labs; professional indemnity and clinical governance. Legal review is required before commercial deployment. See `docs/research/01-market-regulatory-nigeria.md`.

### 11.9 Breach runbook

Detect → contain → assess → notify (NDPC ≤ 72 h; subjects without undue delay if high risk) → remediate → post-incident review. Templates and contacts live in `docs/runbooks/` (P1).

---

## 12. Clinical safety

### 12.1 Hazard log (initial)

| Hazard | Cause | Severity | Mitigation | Test |
| --- | --- | --- | --- | --- |
| Missed red flag | Branching/template error | Severe | Red-flag invariant, lint, medical review, escalation always available | Property + table-driven template tests |
| Stale template advice | Old cached version | Moderate | Version pinning, version shown, retire forces sync | Sync + template tests |
| Wrong patient record | Duplicate patient | Moderate | Dedupe search, merge tool | Integration tests |
| Prescription error | Wrong dose rendering | Severe | Structured fields, golden PDF, prescriber review | Golden + E2E |
| Wrong-patient lab result | Result attached to the wrong order | Severe | Sample/order identifiers, verification step, audit | Lab workflow tests |
| Pharmacy dispensing error | Unverified prescription | Severe | QR verification, pharmacist review, audit | Pharmacy tests |
| Lost consultation | Sync failure | Moderate | Outbox persistence, no-loss invariant, retry | Simulation tests |
| Delayed emergency referral | Queue starvation | Severe | Red-flag pinning, SLA timers, offline emergency advice | Queue tests |
| Message misdelivery | Wrong phone/channel | Severe | Phone canonicalisation + confirmation, OTP, linking tokens, audit | Channel tests |
| Payment blocks care | Payment gate misused | Severe | FR-PAY-07 emergency path; payment state independent of clinical state | E2E test |
| Over-reliance on app | Unclear framing | Moderate | Disclaimers, training, "does not replace in-person care" copy | Content review |

### 12.2 Governance

- A medical lead signs off every published triage template; versioned audit trail.
- Adverse-event intake in admin; severity scale; review within 7 days.
- Triage always offers human/emergency escalation and never blocks on the network.
- No dosing suggestions unless from a reviewed template with explicit clinician confirmation.
- Lab results are released only after professional verification; patients see a plain-language note to discuss results with a clinician.

---

## 13. Technical architecture

### 13.1 Components

```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Patient app  │ │ Clinic app   │ │ Staff portals │ │ Patient web  │
│ RN/Expo      │ │ RN/Expo      │ │ Next.js       │ │ Next.js      │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │ HTTPS          │ sync/media     │ HTTPS          │ HTTPS
       ▼                ▼                ▼                ▼
┌──────────────────────────────────────────────────────────────────────┐
│ NestJS API (modular monolith)                                        │
│ auth · patients · triage · consults · media · sync · channels        │
│ (WhatsApp/Telegram/SMS/USSD) · labs · pharmacy · payments · ehr       │
│ admin · reports · flags · audit · integrations                       │
└──────┬───────────────┬──────────────────┬───────────────┬───────────┘
       │               │                  │               │
   Postgres 16     Redis + BullMQ     MinIO/S3       External systems
   (system of      (queues, cache,    (attachments,   (WhatsApp Cloud API,
    record)         USSD sessions)     documents)      Telegram, SMS/USSD
                                                       aggregators, Paystack,
                                                       Flutterwave, Lab/Pharmacy
                                                       orgs, EHR, LiveKit)
```

### 13.2 Monorepo layout

```
apps/
  api/             NestJS backend
  worker/          background jobs (notifications, sync, payments, channel webhooks, FHIR)
  clinic-app/      React Native + Expo (offline sync agent)
  patient-app/     React Native + Expo (patient mobile app)
  admin-web/       Next.js (admin, clinician, lab, pharmacy, support, finance workspaces)
  patient-web/     Next.js patient portal
packages/
  domain/          Pure TS: triage engine, sync rules, RBAC policy, SMS encoding, pricing, window state machines
  contracts/       Shared Zod schemas + OpenAPI types
  db/              Prisma schema, migrations, fixtures
  sync-client/     SQLite sync engine shared by RN apps (testable in Node)
  i18n/            Catalogs + lint
  ui/              Design tokens/components (web)
  testing/         Factories, seeded faker, testcontainers helpers, sync simulation harness
infra/
  docker/          Compose files, Dockerfiles, Caddy config
  helm/            (P3)
docs/              PRD, research, ADRs, runbooks
```

Tooling: pnpm workspaces, Turborepo, TypeScript strict, ESLint + Prettier,
Vitest (TS units/integration), Playwright (web E2E), Detox (mobile E2E),
Testcontainers (Postgres/MinIO), OpenAPI generated from contracts.

### 13.3 Key technical decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Backend | NestJS modular monolith | Module boundaries, DI for testability, TS everywhere |
| DB access | Prisma + raw SQL for sync/log queries | Type-safe, migrations; raw SQL where needed |
| Queue | BullMQ + Redis | Retries, delayed jobs, simple ops |
| Object storage | MinIO (S3-compatible) | Self-hosted; swap to S3 later |
| Auth | Self-hosted JWT RS256 + OTP | No external dependency; offline-tolerant |
| Sync | Custom server-authoritative change log | Testable invariants, clinical conflict policies |
| WhatsApp | Meta Cloud API (adapter + optional BSP) | Cost control, one interface |
| Telegram | grammY Bot API adapter | TS-native, well tested |
| Payments | Paystack + Flutterwave via one interface | Local rails, no card data |
| Video | LiveKit self-hosted (Jitsi alternative) | Low bandwidth, Docker-friendly, RN SDK |
| EHR | Own record core + FHIR R4 layer | Offline sync needs a local system of record |
| PDFs | Deterministic renderer | Golden tests |
| Testing | Vitest + Playwright + Detox | Fast TS units; web and mobile E2E |
| Deploy | Docker Compose first; Helm later | Clinic budgets |

ADRs live in `docs/adr/` and are linked here when written.

### 13.4 Deployment topology (Docker Compose)

`api`, `worker`, `admin-web`, `patient-web`, `postgres`, `redis`, `minio`, `caddy`
(TLS), `backup` cron. Single VPS floor 2 vCPU/4 GB. Scaling path: stateless API/worker
behind an LB, managed Postgres, external object storage, then Kubernetes.

---

## 14. TDD strategy (this project is test-driven)

### 14.1 Principles

1. **No production code without a failing test** - red → green → refactor per requirement.
2. **Tests are the executable specification**: every acceptance criterion maps to at
   least one automated test named with its FR id (`describe('FR-SYNC-04 conflict policy')`).
3. **Test behaviour through public interfaces**; pure domain logic in `packages/domain`.
4. **Deterministic by construction**: injected `Clock`, `IdGenerator`, seeded randomness;
   no `Date.now()`/`Math.random()` in domain code (lint-enforced).
5. **No flaky sleeps** - fake timers only. Fail loudly; never swallow errors.
6. **Tests are refactored too** with builders and fixtures.

### 14.2 Test layers

| Layer | Tool | Scope | Speed | Gate |
| --- | --- | --- | --- | --- |
| Unit (domain) | Vitest | Triage, sync policies, RBAC, SMS encoding, pricing, window state machines | ms | ≥ 90% coverage |
| Integration | Vitest + Testcontainers | NestJS modules with Postgres/MinIO, migrations, webhooks | seconds | All modules |
| Contract | Vitest | Provider adapters (AT/Termii/Twilio/WhatsApp/Telegram/Paystack/Flutterwave), OpenAPI, FHIR | seconds | One suite per adapter |
| API E2E | Vitest + supertest | Full HTTP flows | seconds | P0 journeys |
| Sync simulation | Vitest + fast-check | Multi-device random ops, partitions, skew | minutes | Invariants 10.7 |
| Web E2E | Playwright + axe | Admin, clinician, lab, pharmacy, patient portal journeys + accessibility | minutes | P0 journeys |
| Mobile E2E | Detox | Register → triage → offline → sync → prescription; channel linking | minutes | P0 journeys |
| Security | ZAP baseline, OSV audit, RBAC matrix | OWASP baseline, role matrix | minutes | No high findings |
| Performance | k6 | API latency, sync payload sizes | nightly | NFR-PERF |
| Mutation | Stryker | Domain packages | nightly | ≥ 70% |

### 14.3 Test-first plans per risky module

- **Sync engine:** pure conflict resolvers first; then the simulation harness - N
  devices, random ops (create/update/delete/action), random partitions, clock skew;
  assert the 8 invariants with shrinking and stored seeds.
- **Triage engine:** table-driven per template (path → outcome) and properties:
  (a) red flag ⇒ urgency ≥ urgent forever; (b) every path terminates;
  (c) invalid templates rejected with specific errors; (d) translations complete.
- **RBAC:** matrix-driven - every role × resource × action cell asserted; a new
  permission without a test fails CI.
- **Channels:** one contract suite per adapter against recorded fixtures; webhook
  signature/replay tests; SMS segmentation golden table (English, Hausa, emoji, mixed);
  WhatsApp window state machine with a fake clock.
- **Payments:** webhook idempotency (same event twice → one effect), signature
  rejection, refund reconciliation, no card-data fields in any schema.
- **Lab/pharmacy state machines:** every transition (accept → sample → result →
  verify → release; receive → verify → dispense → deliver) has allowed/forbidden tests.
- **Linking:** token single-use/expiry, identity uniqueness, no PHI before linking.
- **FHIR mapping:** golden bundles validated with the official FHIR validator.
- **Media:** property tests over generated images (size budget, EXIF stripped,
  checksum stable); malicious fixtures rejected.
- **PDFs:** golden files with fixed clock/ids; locale variants.
- **i18n:** missing-key test fails the build; plural forms per language; no hardcoded
  strings lint.

### 14.4 Test data & doubles

- Factories/builders in `packages/testing` (`aPatient().withPhone(...).build()`).
- Faker with fixed seeds; fixture snapshots checked in.
- Fake clock/ids everywhere; Testcontainers for real infra (no mocked SQL).
- Mock only at process boundaries (provider HTTP) with recorded fixtures - never
  mock the module under test.

### 14.5 CI pipeline

1. Lint + format + typecheck.
2. Unit tests with coverage.
3. Integration + contract tests (containers).
4. Build apps + Docker images.
5. API E2E + sync simulation (sharded by seed).
6. Web E2E against the compose stack; Detox nightly on an emulator.
7. Security scans (ZAP baseline, OSV audit, secret scan).
8. Nightly: mutation, k6, full device matrix.

PR gates: all green, changed-package coverage thresholds met, no new high findings,
PR template includes FR ids and test evidence.

### 14.6 Definition of Done

- [ ] Acceptance criteria written as failing tests first (FR id in the test name).
- [ ] Unit + integration tests pass; coverage thresholds met.
- [ ] No-PHI-in-logs test passes.
- [ ] RBAC matrix updated/tested for new capabilities.
- [ ] i18n keys added (no hardcoded text).
- [ ] Contracts/OpenAPI updated.
- [ ] Migration tested if schema changed.
- [ ] Docs/ADR updated for decisions.

### 14.7 Targets

- Domain packages: ≥ 90% line, ≥ 85% branch, mutation ≥ 70%.
- Overall backend: ≥ 80% line.
- Sync: 100% invariant coverage; every fixed bug gets a regression test.
- Flaky tests quarantined within 24 h and fixed or deleted - never ignored.

### 14.8 Anti-patterns banned

Testing private methods; over-mocking; snapshot tests for logic (rendered output only);
`sleep()` in tests; asserting on log strings; shared mutable fixtures; order-dependent
tests; coverage without assertions.

---

## 15. Release plan & milestones

The PRE's 12-week roadmap assumed a full team. With a solo developer, the realistic
plan is below: **MVP in 4-6 months, full ecosystem in ~18 months.** Each phase is
independently useful.

| Milestone | Scope | Exit criteria |
| --- | --- | --- |
| M0 - Walking skeleton | Monorepo, CI, compose stack, health endpoints, test harness, Docker build | `docker compose up` works; CI green; smoke E2E |
| M1 - Identity & tenancy | Auth, OTP, RBAC, organisations/users, consent, audit base | RBAC matrix green; admin creates clinic/user |
| M2 - Patient registry & sync core | Patient CRUD, bootstrap/push/pull, outbox, conflict log | Sync invariants pass; offline create → sync → dashboard |
| M3 - Triage | Template engine, validation, 2 templates, session flow, escalation | Red-flag properties; offline triage outcome |
| M4 - Consultations & media | Messages, attachments, queue, notes, prescription PDF | Consult E2E + golden PDFs |
| M5 - Channels | SMS (3 providers), USSD menu, WhatsApp adapter, notification outbox | Provider contract suites; WhatsApp window tests; USSD session tests |
| M6 - Admin & flags | Console, flags, audit viewer, device management, channel config | Playwright journeys; flag audit |
| M7 - Hardening & pilot | Performance, security, backup/restore, i18n scaffolding, docs | NFR targets; ZAP clean; restore drill; 2-5 clinics pilot |
| **MVP complete** | | Metrics baseline; no Sev-1 incidents |
| M8 - Phase 2a | Patient app, Telegram, WhatsApp Flows, template UI | Detox journeys; Telegram contract |
| M9 - Phase 2b | Appointments full, voice notes, video (LiveKit), queue full | Video low-bandwidth profile tested |
| M10 - Phase 2c | Payments, lab requests, translations, reporting, DSAR | Payment idempotency; 4 languages; reports |
| M11 - Phase 3 | Lab portal, pharmacy portal, FHIR layer, patient web portal, support/finance | Partner E2E; FHIR validation |
| M12 - Phase 4 | HMO, homecare, marketplace, multi-country, Helm | Per-deployment acceptance |

Critical path: M2 sync → M3 triage → M4 consults → M5 channels. WhatsApp final
requirements must land by M5.

---

## 16. Risks & mitigations

| ID | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| R1 | Sync complexity causes data loss | Medium | High | Property-based simulation, invariants, phased entities, conflict log |
| R2 | Clinical safety incident | Low | Severe | Red-flag invariants, medical sign-off, disclaimers, escalation |
| R3 | Regulatory requirements change | Medium | Medium | Configurable compliance profiles, legal review |
| R4 | Scope explosion (all features, solo dev) | High | High | Strict phase gates, P0 cut, defer voice/video/labs portals |
| R5 | WhatsApp verification/template delays | Medium | Medium | Start Meta verification early; SMS fallback |
| R6 | WhatsApp/service message costs | Medium | Medium | Metering, budget caps, utility templates, SMS fallback, billing model |
| R7 | PHI exposure via messaging channels or logs | Medium | High | Minimisation policy, log tests, DPIA, consent, encryption |
| R8 | Device fragmentation | Medium | Medium | 1-2 GB reference devices, matrix, budgets |
| R9 | Provider outage (SMS/WhatsApp/Telegram/payments) | Medium | Medium | Adapter interfaces, fallbacks, provider health in admin |
| R10 | Clinic staff adoption | Medium | High | Local languages, large targets, audio (P1), training, offline simplicity |
| R11 | Server breach (self-hosted) | Low | High | Hardened compose, encrypted backups, updates, least privilege, audit |
| R12 | OTP delivery failures | Medium | Medium | Multi-channel OTP, clinic-assisted registration, voice OTP later |
| R13 | Wrong-patient lab/pharmacy errors | Low | Severe | Verification steps, QR, audit, professional sign-off tests |
| R14 | Payment disputes/fraud | Medium | Medium | Hosted checkout, webhook signing, reconciliation, refund workflow |
| R15 | Telegram adoption is low in Nigeria | High | Low | Treat as convenience channel; WhatsApp/SMS remain primary |
| R16 | EHR integration vendor lock | Medium | Medium | FHIR layer, identifier crosswalk, platform remains source of truth |
| R17 | Channel sprawl (6+ interfaces) | High | Medium | One unified conversation model + channel adapters |

---

## 17. Business model

From the WhatsApp PRD, kept as product options (to be decided - Section 18):

| Model | Description |
| --- | --- |
| Pay-per-consultation | Patients pay per consultation. |
| Subscription | Monthly/annual patient subscription for eligible services. |
| Corporate healthcare | Employers pay for employee access. |
| Facility partnerships | Hospitals/clinics pay for the platform as their telemedicine + engagement infrastructure. |
| Specialist marketplace | Platform fee on specialist consultations. |

Pricing must comply with healthcare professional and commercial regulations; all
revenue-sharing arrangements need legal review.

---

## 18. Open questions

**Channel & product**
1. WhatsApp details: full scope (notifications only vs consults vs Flows), number ownership, template management, PHI policy, SMS replacement, fee pass-through, call workflow (pending from product owner).
2. Primary patient interface: WhatsApp-first or mobile-app-first? (Both are supported; this decides default UX investment.)
3. Should patients get an immediate consultation with an available doctor, or must they book an appointment?
4. Are doctors selected by patients or assigned by the system?
5. Should patients be allowed to request lab tests directly, or only on a doctor's request?
6. Which third-party EHR (if any) to integrate first - OpenMRS, OpenEMR, Bahmni, HAPI FHIR sidecar - or own record core only for now?
7. Business model: marketplace of independent professionals vs managed care service?
8. Payment timing: before consultation, after, or configurable?
9. Multiple organisations per account (hospital group / lab network / pharmacy chain) at launch or later?
10. Telegram priority given lower Nigerian adoption?

**Operations & clinical**
11. Who is the medical lead signing off triage content?
12. Do pilot clinics have tablets? Procurement plan?
13. NIN verification API access - which provider?
14. Translation sourcing (professional, community, clinician-reviewed)?
15. Existing brand preference or domain already purchased?
16. Pilot clinic shortlist and launch date?
17. Home sample collection and homecare partners?

---

## 19. Naming

Full research: [`docs/research/05-naming.md`](research/05-naming.md).

| Name | Meaning | Note |
| --- | --- | --- |
| **Telafiya** ⭐ | tele + *lafiya* (Hausa: health) | Recommended; no exact conflict found |
| Itoju | Yoruba: care | Shortlist |
| Kula | Hausa: to care for | Shortlist |
| Jinya | Hausa: treatment | Shortlist |
| Kira | Hausa: call | Shortlist |
| Sannu | Hausa: hello | Shortlist |
| onCall | current codename | Conflicts with OnCall Health; internal only |

Next step: pick a favourite → trademark/domain/app-store checks → native-speaker meaning review.

---

## 20. Appendices

### 20.1 Glossary

- **PHI** - protected health information.
- **NDPA/NDPR** - Nigeria Data Protection Act 2023 / Regulation 2019.
- **MDCN** - Medical and Dental Council of Nigeria.
- **PCN** - Pharmacy Council of Nigeria.
- **HMO** - health maintenance organisation (insurance-style payer).
- **BSP** - WhatsApp Business Solution Provider.
- **CSW** - WhatsApp 24-hour customer service window.
- **IMCI** - WHO Integrated Management of Childhood Illness.
- **FHIR** - Fast Healthcare Interoperability Resources (HL7 standard).
- **EHR/EMR** - electronic health/medical record.
- **Change log** - server-side ordered feed of entity changes used for sync.
- **Outbox** - durable queue of unsent operations/notifications.
- **Red flag** - a symptom/sign that mandates urgent escalation.
- **DSAR** - data subject access request.

### 20.2 Source documents merged into v0.3

- `WhatsApp-Based Telemedicine Platform` PRD v1.0 (WhatsApp patient journey, consent, triage safety, payments, clinician dashboard, EMR/prescriptions, architecture, direct-vs-BSP analysis, business model, differentiators).
- `Integrated Multi-Channel Telemedicine Platform` PRE v1 (multi-channel account linking, mobile app, web portals for clinician/lab/pharmacy/admin/support/finance, roles, care workflows, EHR strategy, FHIR, future expansion, architectural decision table, open decisions).
- PRD v0.2 engineering core (offline sync protocol, TDD strategy, NFR budgets, compliance mapping, clinical safety).

### 20.3 Traceability

Requirement → test traceability is enforced by test naming (`FR-<MODULE>-<n>` in the test
title). A CI script lists FR ids without matching tests and fails for P0s.
