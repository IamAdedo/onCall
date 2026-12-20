# Architecture Decision Records (ADRs)

Short, numbered records of the significant decisions behind Telafiya. Format based on
Michael Nygard's template: **Context → Decision → Consequences**, with alternatives.

| ADR | Decision | Status |
| --- | --- | --- |
| [0001](0001-backend-stack.md) | Backend: TypeScript + NestJS modular monolith | Accepted |
| [0002](0002-mobile-framework.md) | Mobile: React Native + Expo | Accepted |
| [0003](0003-web-portals.md) | Web: Next.js for all portals | Accepted |
| [0004](0004-offline-sync.md) | Offline sync: custom server-authoritative change log | Accepted |
| [0005](0005-messaging-channels.md) | Messaging: adapter architecture over WhatsApp/Telegram/SMS/USSD | Accepted |
| [0006](0006-clinical-records.md) | Clinical records: own record core + FHIR interoperability | Accepted |
| [0007](0007-video.md) | Video consultations: LiveKit self-hosted (phase 2) | Accepted |
| [0008](0008-payments.md) | Payments: Paystack + Flutterwave behind one interface | Accepted |
| [0009](0009-testing.md) | Testing: TDD with Vitest + Playwright + Detox | Accepted |

New ADR: copy the shape of an existing file, number sequentially, add to this table, and
link it from the PRD section it affects.
