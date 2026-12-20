# Research Index

Research performed on **2026-12-20** to ground the product requirements. Findings are
summarised here and expanded in the numbered documents. Web sources move and change;
re-verify prices, limits and regulations before implementation.

| Doc | Topic | Key takeaway |
| --- | --- | --- |
| [01-market-regulatory-nigeria.md](01-market-regulatory-nigeria.md) | Market context, NDPA/NDPR, telemedicine regulation | Health data is "sensitive" under NDPA; 72 h breach notification; National Telemedicine Guidelines approved Nov 2026 (verify official text). |
| [02-clinical-triage.md](02-clinical-triage.md) | Triage design, tropical disease protocols | Follow WHO IMCI-style syndromic, red-flag-first algorithms; decision support, never auto-diagnosis. |
| [03-offline-sync.md](03-offline-sync.md) | Offline-first architecture | Server-authoritative change-log sync over SQLite; property-based simulation tests are mandatory. |
| [04-messaging-channels.md](04-messaging-channels.md) | SMS, USSD, WhatsApp | SMS is universal but costly; USSD needs aggregators; WhatsApp is rich but has a 24 h window, template approvals, no calls/groups via API, and PHI-privacy caveats. |
| [05-naming.md](05-naming.md) | Project name candidates | `onCall` conflicts with an existing telehealth company. **Telafiya** is the recommended working name. |
| [06-ecosystem-additions.md](06-ecosystem-additions.md) | Telegram, payments, EHR/FHIR, video | Telegram is a convenience channel (20 MB download cap, no E2E for bots); Paystack/Flutterwave use signed webhooks; own record core + FHIR layer, optional OpenMRS/OpenEMR adapter; LiveKit fits low-bandwidth self-hosted video. |

## Cross-cutting assumptions

- Primary market: **Nigeria**, with a configuration path to other low-resource settings.
- Primary customers: **private clinics and NGOs** operating in low-connectivity areas.
- Data cost budget: assume **₦400–700 per GB** for mobile data (NCC-reported average
  around ₦487/GB in 2026; bundles vary by network) and design for kilobyte-level payloads,
  not megabytes.
- Devices to support: Android 9+ down to **1–2 GB RAM** phones and clinic tablets,
  plus feature phones for SMS/USSD.
- Compliance: **NDPA/NDPR first**, with configurable controls that let deployments map to
  HIPAA and GDPR.
