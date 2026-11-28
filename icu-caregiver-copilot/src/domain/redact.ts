export interface Redaction {
  text: string;
  changed: boolean;
  reasons: string[];
}

function apply(
  text: string,
  pattern: RegExp,
  replacement: string,
  reason: string,
  reasons: string[],
): string {
  const next = text.replace(pattern, replacement);
  if (next !== text) reasons.push(reason);
  return next;
}

/**
 * Strips identifiers before a note is stored. The caregiver still confirms the result.
 * This is a filter, not a claim that every name in every language was found.
 */
export function redactIdentifiers(input: string): Redaction {
  const reasons: string[] = [];
  let text = input;
  text = apply(text, /\bUHID[:\s#-]*[A-Z0-9][A-Z0-9-]{2,}\b/gi, "[id]", "uhid", reasons);
  text = apply(
    text,
    /\b(MRN|IPD|OPD|patient\s*id)[:\s#-]*[A-Z0-9][A-Z0-9-]{2,}\b/gi,
    "[id]",
    "record_id",
    reasons,
  );
  text = apply(text, /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email]", "email", reasons);
  text = apply(text, /\b(?:\+?91[\s-]?)?[6-9]\d{9}\b/g, "[phone]", "phone", reasons);
  text = apply(text, /\bDr\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b/g, "the doctor", "doctor_name", reasons);
  text = apply(
    text,
    /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3}\s+(Hospital|Nursing Home|Medical College|Clinic)\b/g,
    "[hospital]",
    "hospital",
    reasons,
  );
  text = text.replace(/[ \t]{2,}/g, " ").replace(/\s+([,.])/g, "$1").trim();
  return { text, changed: text !== input.trim(), reasons };
}
