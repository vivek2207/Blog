# Design

## Information architecture

1. Sign-up. Headline, three benefits, the never-does boundary, three fields, consent, privacy, terms.
2. 60-second setup. Age band, gender, admission category, language. No name, hospital, or UHID.
3. Corridor capture. Report line, counseling note, one-tap vague update, bedside taps.
4. Ledger. Pinned promises, rationale items, numbers with the printed range. No arrow, no score, no color that means good or bad.
5. Questions. At most three template cards, a rights chip, and a feedback strip.
6. More. Saturday question, escalation ladder, transfer questions on request, dossier download, on-device counters.

## Visual system

Warm paper background `#f4efe6`, deep slate `#1c3d4e`, teal accent `#0f5f5a`. Dark theme uses `#101820` rather than pure black. Spacing is on an 8px grid. Body text is 16px. Targets are at least 44px. Buttons have default, hover, pressed, focus, and disabled states. Motion is skipped when the user asks for reduced motion.

The "Tell the nurse now" banner is a calm slate note. It is not a red alarm screen.

The wireframe's sentence "receiving right or wrong treatment" contains a word the same brief puts on the never-say list. The screen keeps the meaning ("whether care is appropriate") and omits that word. Doctor quotations such as "very sick" stay in quotes.

## Copy

Sign-up follows the v3 wireframe. Two claims in that copy are not true of this build, so they were changed rather than displayed:

- "An ICU doctor reviewed the question library" — not yet. The product says the questions are drafts.
- "Start Free Pilot on WhatsApp" — there is no concierge number, and inventing one would send families to nowhere. The button starts the on-device pilot and says no message is sent.

## Interaction rules

- A note is redacted, then shown, then the caregiver pins any promise. Unpinned drafts are discarded with the form.
- A vague meeting adds one deflection to every open item. Two in a row raise that item one rung, up to the patient-relations desk.
- "Got defensive" is logged as a safety event and does not write a sharper question.
- "Something worrying" and "Sudden change" open the nurse banner and stop there.
- Transfer questions stay collapsed until the caregiver asks.

## Skills used

`using-ui-stack`, `writing-copy`, `prompt-engineering` (the unused extractor prompt), `accessibility-auditing` (labels, roles, focus, targets).
