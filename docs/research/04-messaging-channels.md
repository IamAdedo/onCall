# Messaging Channels Research - SMS, USSD, WhatsApp

Date: 2026-12-20. Prices and platform limits change frequently; re-verify against
provider documentation before implementation.

## 1. SMS

- **Encoding limits**: GSM-7 text fits **160 characters** in a single message;
  153 per segment when concatenated. Non-GSM characters (emoji, some accents, curly
  quotes) force UCS-2: **70 characters** (67 per segment). The platform must encode,
  measure and split messages deterministically, and tests must assert segment counts.
- Delivery is not guaranteed: retries with backoff, delivery receipts where the
  aggregator supports them, and a status model (`queued → sent → delivered | failed`).
- Cost per message in Nigeria is small but non-zero; OTPs, reminders and results-ready
  notices are the main uses. Every message must be budgeted and metered.
- Sender ID registration is required by Nigerian operators (alphanumeric sender ID
  approval via the aggregator).
- **Providers**: Africa's Talking (SMS + USSD), Termii (Nigeria-focused SMS/USSD/WhatsApp),
  Twilio (global). All three are to be supported behind one adapter interface because
  clinics choose different providers and prices change.

## 2. USSD

- Session-based menus on any phone (no data required), driven by the aggregator
  pushing HTTP callbacks: `sessionId`, `phoneNumber`, `text` (accumulated input),
  `networkCode`, `serviceCode`.
- The handler must be **stateless**: state is keyed by `sessionId` with a TTL
  (typically 1–5 minutes of idle; carrier timeouts vary). Responses are plain text:
  `CON <menu>` continues the session, `END <message>` closes it.
- Practical limits: ~182 characters per screen, no media, no history the user can
  scroll back to, numeric menus preferred. Readability in one screen is the design
  constraint.
- USSD sessions cost the carrier (often pre-paid airtime) and are not free for users;
  keep menus short.
- Aggregators own short codes; onboarding takes time. Provider APIs differ in
  payload shape, so the adapter normalises them.
- **MVP scope** (per product decision): USSD is notification/appointment-check only -
  e.g. check appointment date, get triage status, request a callback, clinic hours.
  Full patient flows (registration, triage) stay on SMS/app/WhatsApp for now.

## 3. WhatsApp Business Platform (Cloud API) - added by product request

### Capabilities useful for telemedicine
- Rich two-way chat: text, images, documents (prescription PDFs), audio voice notes,
  video clips, location, interactive buttons/lists.
- **WhatsApp Flows**: JSON-defined native forms inside WhatsApp - ideal for patient
  intake, symptom triage questionnaires, appointment booking and feedback, with a
  data-exchange endpoint back to our server.
- Authentication templates can deliver OTPs; utility templates cover appointment
  reminders and "prescription ready" notices.
- Webhooks for inbound messages and delivery statuses; message history stays with us.
- Patients already know WhatsApp; no app install needed.

### Hard constraints (verified Dec 2026)
| Constraint | Detail | Product impact |
| --- | --- | --- |
| **24-hour customer service window** | Free-form replies/media only within 24 h of the patient's last message; otherwise only pre-approved templates | Design every outbound flow as "template → patient replies → session". Track window per conversation. |
| **Template approval** | Templates are per-language, reviewed by Meta; categories marketing/utility/authentication; can be paused for low quality | Template lifecycle tooling + fallback to SMS when a template is rejected/paused. |
| **Media limits** | Images 5 MB (JPEG/PNG), audio 16 MB, video 16 MB, documents 100 MB | Adequate: our own compression keeps images/audio far smaller. |
| **No calls via API** | The Business Platform cannot place voice/video calls | Video consults remain our own WebRTC stack (phase 2). |
| **No group chats** | API is 1:1 with each user | Clinician coordination cannot happen in WhatsApp groups; use our dashboard. |
| **Number requirements** | A dedicated number not in use by the WhatsApp app; business verification; display-name approval | Plan number procurement and Meta verification lead time (days–weeks). |
| **Pricing (per delivered message)** | Since Jul 2025 per-message billing. As of late 2026 for Nigeria: utility/service ≈ US$0.0101 (≈ ₦14–16), marketing ≈ US$0.062 (≈ ₦84–95). Service messages became chargeable on 1 Oct 2026 (1,000 free service messages/number/month; 72 h free entry-point window from Click-to-WhatsApp ads). Rates change quarterly. | Meter every message; clinic budgets; prefer utility templates; fall back to SMS when cheaper. |
| **Opt-in required** | Business must have documented opt-in for template messages | Consent ledger per channel, with opt-out handling. |
| **Not E2E encrypted from the business** | Meta and the BSP process content | Treat as a processor; DPIA; minimise PHI in message bodies; consent; prefer "result ready, open secure portal" patterns. |
| **Quality rating** | Number quality drops with blocks/reports; messaging limits tier by verification/quality | Monitor quality; avoid over-messaging; provide easy opt-out. |

### Integration options
1. **Meta Cloud API directly** (free platform fee; we host webhook receiver; pay Meta rates).
2. **BSP** (e.g. Termii, Twilio, 360dialog, Infobip): faster onboarding, extra markup/fees.

The adapter interface should allow both: `WhatsAppProvider` implementations for
`meta-cloud` and at least one BSP. MVP recommendation: direct Cloud API with a
sandbox/test number for development, production number later.

### Product flows proposed (provisional - full details requested from product owner)
1. **Patient intake**: WhatsApp Flow form (registration + symptom questions) → creates patient + triage session.
2. **Triage**: simple question flows or a Flow; red-flag answers escalate to a clinician task.
3. **Async consultation**: patient sends text/voice/image; clinician replies from the unified inbox; attachments stored on our platform.
4. **Notifications**: appointment reminder, prescription ready, follow-up due (utility templates outside the window).
5. **OTP**: authentication template as an alternative to SMS OTP (with SMS fallback).
6. **Handover**: "talk to a human" button assigns a clinician in the dashboard.
7. **Prescription delivery**: PDF document message + printable link.

### Open questions (pending product owner details)
- Channel scope: notifications only, full async consults, or also triage via Flows?
- One WhatsApp number for the whole platform, or one per clinic (cost per number + verification)?
- Who owns the Meta Business account - platform operator or each clinic?
- Consent copy / privacy posture: how much PHI may appear in WhatsApp messages?
- Is WhatsApp intended to replace SMS as the default channel when the patient has it?
- Pricing to clinics: pass-through Meta fees or bundled?

### Testing implications
- Contract tests for the provider adapter with recorded Graph API fixtures (no live API in CI).
- Webhook signature (`X-Hub-Signature-256`) verification and idempotent processing tests.
- Session-window state machine as a pure function: property tests across time zones, clock skew, message ordering.
- Template rendering snapshot tests per language; Flow JSON schema validation.
- Cost metering tests: every outbound message records category, price snapshot and clinic.

## 4. Sources consulted

- Meta for Developers: WhatsApp messages, templates, service windows, media limits
- Africa's Talking docs (SMS aggregator, CHT messaging documentation)
- Termii / Twilio provider documentation
- WhatsApp pricing analyses (awidigital.com, quickreply.ai, watso.app, blurstudio.ai)
- WhatsApp Flows use-case guides (braze.com, baat.ai, wa.expert)
- HIPAA/WhatsApp commentary (netsec.news, compliancehome.com)
