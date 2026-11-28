# ADR-003: Ship a static Vite + React app

## Status

Accepted

## Date

2026-11-28

## Context

The pilot is a mobile-first web helper (375px, one thumb, English / Hindi / Hinglish). It does not need accounts, payments, or a backend. The domain rules (redaction, extraction, two-strike escalation, question cap) must be unit-tested without a browser.

## Options Considered

### Option A: Next.js server

- Pros: familiar app framework
- Cons: invites server routes and server storage

### Option B: React Native

- Pros: installable
- Cons: the brief is a web pilot, and an app store build is a larger privacy review

### Option C: Vite + React + TypeScript, domain logic in plain modules

- Pros: static hosting, no server, Vitest can test the rules without the DOM
- Cons: no offline package install; storage is the browser's

## Decision

We choose Vite, React, and TypeScript. Domain modules under `src/domain` do not import React. The UI is a thin shell over those modules. CI runs lint, typecheck, unit tests, and a production build. There is no deploy job, because live enrollment is blocked on legal and ethics review.

## Consequences

- Styling follows the UI-stack defaults: 8px spacing, slate and warm paper, teal accent, five button states, 44px targets, light and dark tokens. Alarm red is not used.
- The app is `noindex`. It is a pilot, not a public marketing site.
