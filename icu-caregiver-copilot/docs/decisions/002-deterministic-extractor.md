# ADR-002: Extract promises with rules, not a cloud model

## Status

Accepted

## Date

2026-11-28

## Context

The product needs to turn a counseling note into `Plan / Next check / By when` records, flag `MISSING_TIMELINE`, and avoid inventing promises. A cloud model would send clinical text off the device. Assumption 5 in the lean canvas also says a hallucinated commitment is a failed test. Legal review and intensivist sign-off of question templates are still open.

## Options Considered

### Option A: Cloud LLM on each note

- Pros: handles messy Hinglish better than a regex
- Cons: ships the note to a third party; can invent a promise or a clinical judgment

### Option B: On-device model

- Pros: text stays on the phone
- Cons: not justified until the rules version has been audited on real (de-identified) notes

### Option C: Deterministic extractor plus family confirmation

- Pros: a sentence becomes a promise only when it is framed as one ("we will", "we plan to"); vague-only lines and drug names produce nothing; the caregiver edits and pins it
- Cons: misses promises phrased without those frames, so some real commitments need to be typed in

## Decision

We choose the deterministic extractor in `src/domain/extract.ts`. Nothing is pinned until the caregiver confirms it. The versioned prompt in `docs/prompts/commitment-extractor.md` is the spec for a future model. This build does not call it.

Feature flags `cloudTranscription`, `serverStorage`, and `phoneHomeAnalytics` stay false. Days 1 and 2 of a real stay hide suggested questions so the pilot can compare unassisted counseling with later assisted counseling.

## Consequences

- Recall of oddly phrased promises is lower. Precision is the priority, because a made-up promise is worse than a missed one.
- Question cards are filled from fixed templates. The UI says they are drafts until a named intensivist signs them off.
