# Plan

## Product

A free, on-device helper for the designated family spokesperson outside a closed private ICU in India. It tracks what the team promised, shows the family's own lab and scan lines verbatim, and drafts 1–3 process questions. It does not practice medicine.

Source: the v3 idea note, lean canvas, and pilot wireframe supplied with this work (28 Nov 2026).

## Users

- Primary: the family spokesperson, 25–45, smartphone, private ICU, ideally within 48 hours of admission.
- Secondary: a distant relative or a second-opinion clinician reading an exported dossier.

Languages in this build: English, Hindi, Hinglish.

## In scope for this build

- Sign-up with consent, a local number, and the 48-hour question.
- Five screens from the wireframe: setup, capture, ledger, questions, weekend / escalation / dossier.
- Noise filter, missing-timeline flag, two-strike step-up, rights reminder, transfer questions only on request, "Tell the nurse now".
- Days 1–2 of a real stay hide suggested questions (baseline versus later assisted counseling).
- Sample stay for someone who is researching, clearly labeled as fictional.

## Out of scope until a later gate

- Live enrollment of ICU families.
- WhatsApp concierge and 24-hour disappearing messages. This build sends no message.
- Cloud transcription, cloud OCR, cloud LLM, analytics, accounts, payments.
- A claim that a named intensivist has signed the question library. The screen says the wording is a draft.
- A named grievance officer. The footer says the role is still to be named.

## Pilot metrics, counted only on the device

48-hour reach is the sign-up answer. Asking, clear-timeline, vague updates, step-ups, and defensive moments are counters on the More screen. They are not uploaded.

## Gates before any real family uses it

1. Named intensivist signs the question templates, vague-phrase list, and never-say list.
2. Written legal opinion on CDSCO device scope and DPDP consent.
3. Ethics / ICMR AI checklist.
4. A real grievance contact.
5. Audit of extraction on de-identified sheets and notes (lean-canvas assumption 5). This build does not claim that pass.

## Skills used for this phase

`architecture-decision-records`, `saving-workspace-context`, `writing-commit-messages`, `creating-pr`.
