/** Tool-voice phrases the product brief forbids. Doctor quotations are separate. */
export const NEVER_SAY = [
  "wrong",
  "hidden",
  "too late",
  "danger",
  "debatable",
  "negligence",
  "negligent",
  "you should move",
  "survival odds",
  "survival chance",
] as const;

export function neverSayHits(text: string): string[] {
  const lower = text.toLowerCase();
  return NEVER_SAY.filter((phrase) => lower.includes(phrase));
}

export function assertToolVoice(text: string): void {
  const hits = neverSayHits(text);
  if (hits.length > 0) {
    throw new Error(`Tool voice contains a forbidden phrase: ${hits.join(", ")}`);
  }
}
