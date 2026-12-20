# ADR-0007: Video consultations - LiveKit self-hosted (phase 2)

- **Status:** Accepted (implementation phase 2)
- **Date:** 2026-12-20
- **Related:** PRD Sections 6, 7.8, 13; research 06 §4

## Context

Video consults were proposed early in both source documents (Jitsi, Twilio, Agora).
Requirements: low-bandwidth operation, Docker-Compose self-hosting for clinics, React
Native support, and audio-first fallback. WhatsApp cannot carry calls through its
Business API, so the platform must provide its own room and share the link via the
messaging channel.

## Decision

Use **LiveKit** (open-source SFU, self-hosted) in phase 2, with tokenised, time-limited
room links sent through WhatsApp/SMS/app. Alternative: Jitsi if a meeting-style UX is
preferred. Managed providers (Twilio, Agora) are documented as options but not the default.

## Consequences

- Adaptive simulcast/SVC helps on 2G/3G; audio-only mode is a first-class option.
- Self-hosting keeps per-minute costs near zero, important for low-resource clinics.
- We operate another stateful service (CPU/TURN), documented in the compose deployment.
- React Native SDK integration is supported; Detox coverage of the join flow in phase 2.

## Alternatives

- **Jitsi**: mature, easy rooms; heavier resource use and less control over adaptive streams.
- **Twilio/Agora**: fastest to ship, but per-minute pricing is hostile to the target market.
- **WhatsApp video calls**: not possible via the Business API.
