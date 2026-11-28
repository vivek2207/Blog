# Data

## What is stored

One JSON document on the device. The relational contract is `docs/data/schema.sql`.

- Enrollment: local mobile number, ICU timing answer, consent version, `transmitted = false`.
- Profile: age band, gender, broad admission category, language, whether this is the fictional sample.
- Commitments, rationale items, lab readings (value kept as the typed string), counseling logs after redaction, safety events.

## What is not stored

Patient name, hospital name, UHID, doctor name, photographs, voice audio. Redaction runs before a note or a sheet line is saved. The caregiver still has to read the redacted text. The filter does not claim to find every name in every language.

## Derived, not stored

Question cards (maximum 3), ICU day number, medicine day-counts in the dossier, and the on-device counters.

## Delete

"Stop and delete all data" removes the document. There is no server copy to delete.

## Identifiers

Primary keys are random UUIDs created in the browser. They are not hospital IDs.

## Why there is no ORM

ADR-001. A Prisma or Drizzle client would imply a database server. The schema file is the contract the JSON document follows.

## Skills used

`database-design`.
