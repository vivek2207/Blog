# Execution

## How to run

```bash
cd icu-caregiver-copilot
npm ci
npm test
npm run dev
```

## What was built

A static app. Domain rules are pure functions. The screens call them. CI (`.github/workflows/icu-caregiver-copilot.yml`) runs boundary lint, `tsc --noEmit`, Vitest, and `vite build` on Node 22.

## Tests that protect the boundary

- Blanket phrases and drug names do not become promises.
- A promise without a time is `MISSING_TIMELINE`.
- Two vague updates raise one rung. A third pair raises the next rung. The ladder stops at rung 4.
- At most three questions, with a stepped-up item first.
- Suggested questions stay off on days 1 and 2 unless the stay is the labeled sample.
- Lab values are stored as typed, including trailing zeros.
- Interface copy and templates avoid the never-say list.
- Sign-up blocks a missing consent. A sample stay can step a promise up, show the nurse banner, and delete the local number.

## Known limits

- Voice and photo capture are intentionally absent (ADR-004).
- Regex redaction misses names that are not in the patterns it knows.
- Question wording is a draft.
- The dev server does not apply `public/_headers`. A static host that understands that file does.
- This repository's older Python files are untouched. The app lives in `icu-caregiver-copilot/`.

## Skills used

`writing-tests`, `setting-up-ci`, `auto-type-checking`, `form-testing`, `verifying-in-browser`, `responsive-testing`, `reviewing-code`, `systematic-debugging`.

`adding-e2e-tests` was read and not installed. The critical paths are covered by Vitest plus a scripted Chrome pass. A Playwright suite can wait until the capture flow includes the on-device media that ADR-004 currently refuses.
