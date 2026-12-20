# ADR-0008: Payments - Paystack + Flutterwave behind one interface

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** PRD Section 7.11; research 06 §2

## Context

Clinics and patients need consultation, lab and medication payments in Nigeria.
Paystack and Flutterwave both provide local rails with hosted checkout. Handling card
data directly would impose heavy PCI obligations.

## Decision

- One `PaymentProvider` interface (`initiateCharge`, `verifyTransaction`, `refund`,
  `parseWebhook`) with Paystack and Flutterwave implementations, selectable per organisation.
- **Hosted checkout only** - the platform never sees or stores card data (PCI SAQ-A posture).
- Webhooks are signature-verified on the raw body, acknowledged quickly, queued, processed
  idempotently by provider event id, and reconciled against the verify endpoint.
- Payment state is independent of clinical state: red-flag/emergency care is never blocked
  by payment.

## Consequences

- No card data in our systems; a breach of our DB does not expose cards.
- Clinics can choose their provider; switching is configuration.
- We must build reconciliation (provider-paid-but-not-fulfilled and vice versa) and
  refund workflows in the finance workspace.
- Webhook endpoints become a security-critical surface (signature tests mandatory).

## Alternatives

- **Single provider**: simpler, but no fallback and no clinic choice.
- **Direct card processing**: unacceptable PCI scope for a small team.
- **Cash only**: excludes the convenience that makes telemedicine viable, though cash/transfer
  remains an offline fallback tracked by the clinic.
