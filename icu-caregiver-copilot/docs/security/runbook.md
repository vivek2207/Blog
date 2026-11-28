# Pilot runbook

This build has no production traffic. Use this when a real pilot later exists, and use the "stop" steps now if someone tests it with a real note by mistake.

## Severity for this product

| Level | What it means here |
| --- | --- |
| SEV1 | Identifiable clinical text left this device, or the tool gave a diagnosis or a medicine instruction |
| SEV2 | A caregiver reports that the team became hostile after a prompted question, or a promise was pinned that nobody said |
| SEV3 | Export, language, or delete is broken and a workaround exists |
| SEV4 | Wording or layout |

## If a real name was typed

1. Tell the person to tap "Stop and delete all data" on that phone.
2. Confirm no screenshot of the ledger was shared with the name still in it.
3. If a cloud model was ever connected later, treat that as SEV1 and rotate any key. This build has no such key.

## If a family says the conversation went badly

1. Severity SEV2 for a pilot, even for one family.
2. Do not send them a sharper question. The screen already tells them they can step out and speak with the nurse or the patient-relations desk.
3. Write a blameless note: what was asked, which rung, what happened, whether the question text was a draft. Do not name the patient in the note.

## If the extractor pins something that was not said

1. The caregiver can leave it unpinned. If it was pinned, delete all data or wait for a future per-item delete.
2. Add the sentence to `src/domain/domain.test.ts` as a case that must return no commitment.
3. Do not "fix" it by sending the note to a model.

## Postmortem template

Use the incident-response shape: date, duration, severity, impact, timeline, root cause, what went well, what went wrong, action items. No blame, no patient name.
