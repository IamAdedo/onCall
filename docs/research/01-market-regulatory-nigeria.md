# Market & Regulatory Research - Nigeria

Date: 2026-12-20. Internal engineering notes, not legal advice. Engage Nigerian counsel
before launch.

## 1. Market context

- Healthcare access in Nigeria is constrained by clinician shortages in rural areas,
  long travel distances, and out-of-pocket payment models. Telemedicine closes a
  distance gap, but connectivity and device cost remain the limiting factors.
- Mobile data is the main ongoing cost for patients: NCC reported an average of
  roughly **₦487 per GB** in 2026 and network bundles commonly range
  **₦400–₦700 per GB**. A clinical image at 300 KB costs a fraction of a naira,
  but a 10 MB upload is real money for a patient. Media compression is a
  product requirement, not an optimisation.
- Smartphone adoption is growing (majority of mobile connections) but feature phones
  and low-RAM Android Go devices remain common in rural areas. SMS/USSD is still the
  lowest common denominator; WhatsApp is common on smartphones.
- Relevant Nigerian health-tech players found during research: Lafiya Telehealth,
  Likita On Demand / MyLikita, Helium Health, Tremendoc, mDoc, Ilera Eko (Lagos
  health insurance). None appears to combine offline-first clinic operation,
  tropical-disease triage, and multi-channel (SMS/USSD/WhatsApp) delivery - the
  positioning gap this product targets.

## 2. Data protection: NDPA 2023 (+ NDPR legacy)

The **Nigeria Data Protection Act 2023 (NDPA)** is the governing law, enforced by the
**Nigeria Data Protection Commission (NDPC)**. The older NDPR (2019) remains relevant
conceptually; NDPA supersedes it.

Key obligations that shape the product:

| NDPA theme | What it requires | Product implication |
| --- | --- | --- |
| Sensitive personal data | Health status, medical history, biometrics, diagnostics are sensitive; higher care required | Encrypt PHI at rest and in transit; strict RBAC; minimise collection |
| Lawful basis | Six bases incl. consent, vital interests, legal obligation | Consent capture at registration and per messaging channel; vital-interest basis for emergency triage |
| Transparency | Plain-language notice of what is collected, why, retention, sharing | Multilingual privacy notice; per-channel consent screens |
| Data subject rights | Access, rectification, erasure, portability, withdraw consent | DSAR export/erase tooling; consent ledger |
| Breach notification | Notify NDPC within **72 hours** of discovery; notify data subjects without undue delay where high risk | Incident workflow, audit trail, notification templates |
| Cross-border transfers | Requires adequacy decision or appropriate safeguards | Meta/WhatsApp and SMS aggregators process data abroad: DPIA, contractual safeguards, disclosure |
| Accountability | Records of processing, DPIA for high-risk processing | Keep a processing register and DPIAs in `docs/` |

## 3. Telemedicine regulation

- The **Medical and Dental Council of Nigeria (MDCN)** governs medical practice under
  the Medical and Dental Practitioners Act. Telemedicine-specific rules have been
  emerging: the **National Council on Health reportedly approved National Telemedicine
  Guidelines in November 2026** (widely shared on professional networks). The official
  text must be obtained and mapped to product requirements before launch.
- Practical implications commonly required by such guidelines: identified and
  licensed clinicians, documented consent, record keeping, referral and emergency
  escalation pathways, and clarity that telemedicine does not replace emergency care.
- Prescription generation should carry clinician identity, licence number, clinic
  details, and a verifiable signature/QR code.

## 4. WhatsApp / Meta as a data processor

- WhatsApp Business Platform messages are **not end-to-end encrypted** between the
  patient and the business: Meta (and the BSP) process message content. That makes
  WhatsApp a processor arrangement for health data, requiring a DPIA, patient
  consent, and careful data minimisation (e.g. notification + secure portal link
  instead of lab results in the message body).
- Whether Meta signs a BAA for HIPAA purposes is deployment-specific (US customers
  only); for Nigerian deployments the NDPA analysis is primary.

## 5. Sources consulted

- NDPA overview articles (securaconsults.com, ao2law.com, barristerng.com)
- NDPA data subject access rights commentary (DPLAN)
- MDCN / National Telemedicine Guidelines coverage (LinkedIn, Facebook professional
  posts, dailytrust.com) - **secondary sources only; obtain the official guidelines**
- NCC data price reporting; MTN/Airtel bundle pricing pages
- Nigeria health-tech landscape (Helium Health, Tremendoc, Lafiya Telehealth, MyLikita)

## 6. Open items

- [ ] Obtain the official National Telemedicine Guidelines (2026) text.
- [ ] Confirm registration requirements for a digital health service with MDCN/NHIA.
- [ ] Confirm whether NIN verification API access is available to private clinics.
- [ ] Legal opinion on cross-border processing for WhatsApp/SMS/Twilio.
