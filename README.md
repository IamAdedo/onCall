# onCall - Telemedicine for Tropical and Low Resource Settings

onCall is a telemedicine web &amp; mobile backend + admin console designed specifically for clinical delivery in tropical, under-resourced, and developing regions. The system focuses on offline-first workflows, low-bandwidth media (adaptive compression, selective sync), SMS/USSD integration, and culturally localizable interfaces.


---
Why onCall?

Healthcare delivery in low-resource settings has unique constraints:

Intermittent internet access and limited bandwidth

Low device capabilities (feature phones and older smartphones)

Need for SMS / USSD integration and support for pay-as-you-go data

Cultural & language localization

Lower infrastructure budgets (cost-focused)


onCall is built around these constraints: modular, offline-first, and prioritizes features with the highest clinical impact.


---
Key product goals:

Connect patients in low-connectivity areas with clinicians via asynchronous messaging, low-res video, and audio calls.

Provide triage workflows for common tropical diseases (malaria, dengue, typhoid, TB, etc.) with configurable guidance for clinicians.

Support local identity options (phone-based accounts, national IDs where available).

Keep the stack simple to deploy locally (Docker Compose) while supporting a path to Kubernetes for scale.



---
Features

Core features

Patient registration via phone (OTP) and optional NIN/National ID linking

Symptom triage form (configurable templates per clinic)

Asynchronous consultations (text + voice notes + images)

Low-bandwidth video consult using adaptive codec and short clips

Secure file and image uploads with client-side resizing/compression

Appointment scheduling and queue management for clinics

Clinician dashboard: queue, patient history, prescriptions, referrals

E-prescription export (PDF), printable summary for patients

Notifications: SMS, push notifications, email (optional)

Offline clinic app / sync agent for Windows/Linux/Android (syncs when connected)

Basic integrations: SMS gateway, USSD gateway, Nigeria NCD/health APIs (pluggable)


Admin features

Clinic & clinician management

Audit logs, activity streams

Data export (CSV, JSON) and reporting

Controlled feature flags for triage workflows


Security & privacy

End-to-end encryption for patient messages (configurable)

Role-based access control (RBAC)

Audit logs for data access

Encrypted backups


---

Documentation

- [Product Requirements Document (PRD)](docs/PRD.md) - comprehensive product spec, offline sync protocol, security/compliance, TDD strategy
- [Research index](docs/research/README.md) - market/regulatory, clinical triage, offline sync, messaging channels (SMS/USSD/WhatsApp/Telegram), naming
- [Architecture Decision Records](docs/adr/README.md) - stack and architecture decisions with context
- [Test Plan & Traceability](docs/TEST-PLAN.md) - every P0 requirement mapped to a test suite


---

Development

Prerequisites: Node 22+, pnpm 12+, Docker (for local services).

```bash
pnpm install                # install workspace dependencies
docker compose up -d        # postgres, redis, minio for local development
cp .env.example .env        # local configuration (never commit .env)
pnpm test                   # run the test suites (TDD)
pnpm typecheck              # TypeScript checks
```

Layout: `apps/*` (api, worker, mobile and web apps), `packages/*` (domain, contracts, db,
sync-client, i18n, ui, testing), `docs/` (PRD, research, ADRs).




