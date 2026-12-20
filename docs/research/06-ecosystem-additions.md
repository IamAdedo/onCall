# Ecosystem Additions Research - Telegram, Payments, EHR/FHIR, Video

Date: 2026-12-20. Companion to `04-messaging-channels.md`. Covers the modules added when the
WhatsApp PRD and the multi-channel PRE were merged into PRD v0.3. Re-verify limits before
implementation.

## 1. Telegram Bot API

- Bots talk to Telegram via the Bot API (`api.telegram.org`) in either long-polling or
  **webhook** mode. Webhooks support a **`secret_token`** that Telegram echoes in the
  `X-Telegram-Bot-Api-Secret-Token` header - verify it on every request (same discipline as
  WhatsApp's signature check).
- Account linking should use `https://t.me/<bot>?start=<short-lived-token>` deep links; the
  bot receives `/start <token>` and the server exchanges the token for a `ChannelIdentity`.
  Never link by phone number alone.
- Media: bots can send files up to ~50 MB; the Cloud Bot API caps **downloads at ~20 MB**
  (photos ~10 MB). Our own compression (images ≤ 300 KB, Opus voice notes) keeps us far
  below this. A self-hosted Bot API server raises limits but is not needed.
- Bots are **not end-to-end encrypted** with users - Telegram servers can read bot traffic.
  Apply the same PHI-minimisation policy as WhatsApp.
- Telegram can send inline keyboards, documents, voice notes and locations - a good fit for
  menus and notifications. No calls through the Bot API.
- Telegram adoption in Nigeria is far lower than WhatsApp/phone-based SMS; treat it as a
  convenience channel, never the only path for urgent care.

## 2. Payments - Paystack & Flutterwave

- Both offer **hosted checkout** (redirect or inline popup) - the platform never touches
  card data (PCI SAQ-A posture). Keep both behind one `PaymentProvider` interface:
  `initiateCharge()`, `verifyTransaction()`, `refund()`, `parseWebhook()`.
- **Paystack**: webhook events are signed; verify the signature header against the raw
  request body with the signing secret (HMAC), before JSON parsing. Also call the verify
  endpoint for the transaction reference before fulfilling.
- **Flutterwave**: webhook carries a `verif-hash` header that must equal the configured
  secret hash (constant-time compare). Verify the transaction via the API as well.
- Rules adopted in the PRD: acknowledge webhooks fast (200), process asynchronously in a
  queue, idempotency keyed by provider event/transaction id, reconciliation job for
  "provider says paid but platform did not fulfil" and vice versa.
- Never let payment state block a red-flag emergency path (FR-PAY-07).

## 3. EHR options & FHIR

Evaluated because the PRE proposed a third-party EHR as the clinical record.

| Option | What it is | Fit |
| --- | --- | --- |
| **OpenMRS** | Open-source medical record for low-resource/public-health programs; FHIR R4 via the FHIR2 module (~17 resources) | Good optional adapter for NGO/government deployments |
| **OpenEMR** | Practice management/EHR strong in US billing (US Core FHIR, SMART) | Less fit for low-resource clinics; useful if a deployment already runs it |
| **Bahmni** | Hospital suite packaging OpenMRS + OpenELIS (lab) + Odoo (billing) + dcm4chee (imaging) | Heavy; good for hospitals, too much for a clinic-first product |
| **HAPI FHIR** | FHIR server/interoperability toolkit (Java), not an EHR | Optional FHIR sidecar if a deployment needs a standards endpoint |

**Adopted strategy:** Telafiya's own Postgres record core is the system of record (required
for offline-first sync), with a FHIR R4 mapping/export layer and an optional external-EHR
adapter per deployment. This preserves the PRE's interoperability goal without making the
offline sync depend on a third-party EHR.

## 4. Video consultation

- Requirements: works on low bandwidth, self-hostable in Docker Compose, React Native SDK,
  audio-first fallback.
- **LiveKit** is a strong fit: open-source SFU, self-hostable, official JS/React/React
  Native SDKs, simulcast/SVC for adaptive low-bandwidth streams, TURN included in the
  deployment. **Jitsi** is a viable alternative (meeting UX, heavier resources).
- Managed options (Twilio, Agora, VideoSDK) reduce ops burden but cost per minute - not
  appropriate as the default for low-resource clinics.
- Adopted: LiveKit self-hosted in phase 2, joined via a time-limited tokenised room link
  shared through the messaging channel. Audio-only mode and a bandwidth meter are required.

## 5. Sources consulted

- Telegram Bot API documentation (core.telegram.org/bots/api) and 2026 developer guides
- Paystack webhook docs (paystack.com/docs/payments/webhooks)
- Flutterwave webhook docs (developer.flutterwave.com/docs/webhooks)
- OpenMRS FHIR2 documentation; medblocks OpenMRS guide; OpenMRS Talk (Bahmni vs Ozone)
- LiveKit/VideoSDK/Jitsi comparisons (faun.dev, videosdk.live, libhunt)
