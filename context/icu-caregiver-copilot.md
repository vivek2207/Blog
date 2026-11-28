# ICU Caregiver Co-pilot — Context

## 2026-11-28 — v3 build started

- **What it is:** A free on-device web helper that turns ICU counseling notes into a promise ledger and draft process questions.
- **Who it's for:** The designated family spokesperson outside a private ICU in India, reached within 48 hours when possible.
- **Key differentiator:** Zero-relaxation tracking of `Plan / Next check / By when`, verbatim report and indent call-outs, and a two-strike step-up. Not a report explainer and not a clinical verdict.
- **Current stage:** Pre-enrollment build. Monetization is not in scope.
- **Current goals:** Keep the clinical and privacy boundary enforceable in code, and give the five wireframe screens a working local ledger.

## Positioning

Cut through vague ICU updates without confronting the team and without judging the care.

## Constraints

- Never diagnose, recommend treatment, or say whether the patient is improving or the care is appropriate.
- Never store name, hospital, UHID, doctor name, photo, or audio. No server ledger.
- Never claim intensivist sign-off, a grievance officer, or a WhatsApp send that does not exist.
- Question templates are drafts. Days 1–2 of a real stay are a baseline with suggested questions off.
- Tool voice must pass the never-say list. Doctor phrases such as "very sick" may appear only as quotations.

## Decisions

See `icu-caregiver-copilot/docs/decisions/`. Local storage, deterministic extractor, static Vite app, no cloud speech or OCR.
