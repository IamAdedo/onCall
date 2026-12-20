# ADR-0002: Mobile framework - React Native + Expo

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** PRD Sections 1.1, 7.4, 13

## Context

Two mobile apps are needed: a **clinic app** that works offline for days on low-end
Android devices, and a **patient app** for records, chat, payments and video. Needed
capabilities: local SQLite, camera/audio capture, push notifications, deep links,
background sync, OTA updates for cheap field iteration. The PRE proposed Flutter.

## Decision

Use **React Native with Expo** (expo-router, EAS builds/updates), sharing TypeScript with
the backend and the sync engine (`packages/sync-client`).

## Consequences

- The sync engine can be one tested TS library used by both mobile and Node tests.
- OTA updates reduce the cost of fixing field bugs in clinics with poor connectivity.
- Expo config plugins cover SQLite (SQLCipher), notifications, camera, audio.
- Detox provides E2E tests on Android emulators.
- Performance ceiling is lower than native; acceptable for forms, chat, and queue apps,
  and mitigated by profiling on 1-2 GB reference devices.
- Flutter's rendering performance advantage is real but does not outweigh the shared
  language/contracts benefit for this team size.

## Alternatives considered

- **Flutter** (PRE v1): excellent performance and tooling, but Dart duplicates contracts
  and the sync engine; team would own two languages.
- **Native Android (Kotlin)**: best on low-end devices, but doubles work for iOS and the
  patient app.
- **PWA only**: cheapest, but background sync, camera, and push on low-end Android are
  unreliable.
