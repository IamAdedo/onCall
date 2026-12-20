# ADR-0005: Messaging channels - adapter architecture

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** PRD Sections 7.14-7.16, 11.6; research 04 & 06

## Context

Patients reach the platform through WhatsApp, Telegram, SMS and USSD (and app/web). Each
provider has different payloads, limits, pricing and reliability. Clinics may choose
different SMS aggregators. Provider APIs and prices change frequently.

## Decision

One channel abstraction:
- `SmsProvider` (Africa's Talking, Termii, Twilio), `UssdProvider`, `WhatsAppProvider`
  (Meta Cloud API, optional BSP), `TelegramBot` (grammY) - each with a contract test suite
  against recorded fixtures.
- A unified inbound normaliser producing `ChannelMessage` records attached to one
  conversation model.
- A notification outbox that renders channel-specific templates, respects per-channel
  consent and limits, meters cost, and falls back (WhatsApp → SMS → USSD/app).
- Webhook endpoints verify signatures/secrets and are idempotent by provider message id.

## Consequences

- New providers are additive; clinics can pick their aggregator.
- Media limits differ per channel (WhatsApp images 5 MB; Telegram download ~20 MB;
  SMS text only) - the pipeline compresses to the smallest common denominator.
- WhatsApp's 24-hour customer service window and template approvals are modelled
  explicitly; outside the window only approved templates are sent.
- No channel is trusted as the medical record: the platform stores the authoritative copy.

## Alternatives

- **Single provider for everything**: simpler, but ties clinics to one vendor and leaves
  no fallback when a provider is down.
- **WhatsApp-only**: excludes feature phones and violates the multi-channel goal.
