/** Blanket phrases clinicians use. These are quotations, not the tool's voice. */
export const VAGUE_PHRASES = [
  "very sick",
  "critically ill",
  "critical",
  "under observation",
  "under obs",
  "observing",
  "observation only",
  "same",
  "no change",
  "we'll see",
  "we will see",
  "doing our best",
  "as expected",
  "nothing new",
] as const;

const FILLER =
  /\b(the|a|an|patient|is|are|and|or|only|just|he|she|they|them|was|were|still|remains|remained|remain|doctor|said|says|saying|today|now|very|quite|really|sir|maam|madam)\b/g;

export function isVagueOnly(note: string): boolean {
  let rest = ` ${note.toLowerCase().replace(/[^a-z\s']/g, " ").replace(/\s+/g, " ").trim()} `;
  if (rest.trim().length === 0) return true;
  const sorted = [...VAGUE_PHRASES].sort((a, b) => b.length - a.length);
  for (const phrase of sorted) {
    rest = rest.split(` ${phrase} `).join(" ");
  }
  rest = rest.replace(FILLER, " ").replace(/\s+/g, " ").trim();
  return rest.length === 0;
}
