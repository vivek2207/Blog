# ADR-001: Keep the ledger on the device

## Status

Accepted

## Date

2026-11-28

## Context

The v3 brief forbids storing identifiable patient data on a server. The pilot also has no written DPDP opinion yet, and the 14-day WhatsApp concierge (with its own disappearing-message SOP) is a separate test. The web helper still has to remember promises across a multi-day ICU stay.

## Options Considered

### Option A: Server database for the ledger

- Pros: works across phones, easier for a concierge operator to see the same record
- Cons: creates a patient-adjacent store before the legal opinion exists

### Option B: Device-local document (this build)

- Pros: nothing identifiable leaves the browser; one-tap delete is real; matches the "no server storage" boundary
- Cons: the ledger disappears if the browser storage is cleared; it does not sync to a second phone

### Option C: End-to-end encrypted server sync

- Pros: survives a lost phone
- Cons: still a server holding ciphertext, plus key management, before the pilot has proven demand

## Decision

We choose device-local storage (`localStorage` key `icu-copilot-v1`). The relational shape lives in `docs/data/schema.sql` as the contract. There is no server database and no ORM. A WhatsApp number typed at sign-up stays in that same local document, is never transmitted, and is removed by "Stop and delete all data".

## Consequences

- A family that changes phones starts again. That is acceptable for a pilot that must not hold records.
- Screens must keep working with the network disabled.
- Any later sync is a new ADR, written only after the legal opinion.
