# ADR-004: Do not record voice or run cloud OCR

## Status

Accepted

## Date

2026-11-28

## Context

The wireframe asks for a 30-second voice note and a photo of today's reports, with header identifiers blurred. Browser speech recognition and typical OCR APIs upload audio or images. A photo of an Indian lab sheet usually contains the patient name, hospital, and UHID in the header. This build cannot reliably redact an image or an audio file.

## Options Considered

### Option A: MediaRecorder plus a cloud transcriber, and cloud OCR

- Pros: matches the wireframe literally
- Cons: sends bedside audio and unredacted pages off the device

### Option B: Keep audio and images only in memory

- Pros: nothing uploaded
- Cons: the bytes still hold names, and the ledger still needs text the machine did not read

### Option C: The caregiver types the note and the printed line

- Pros: redaction runs on text; the value is stored as the exact string they typed; no number is guessed
- Cons: more typing in a corridor. The vague-update button remains one tap.

## Decision

We choose typed notes and typed sheet lines. The note screen says voice upload is off so audio is not sent to a transcriber. A lab value is not saved unless the caregiver confirms they typed it from the sheet. Photos are not stored.

## Consequences

- The capture screen is not yet the zero-typing wireframe. That returns only with an on-device transcriber and an on-device redaction path that has been audited.
- Assumption 5 (extraction accuracy on real sheets and voice notes) is not claimed as passed.
