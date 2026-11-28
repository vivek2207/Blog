import { isVagueOnly } from "./vague";

export interface DraftCommitment {
  promisedAction: string;
  promisedByWhen: string | null;
  timelineStatus: "SET" | "MISSING_TIMELINE";
  needsConfirmation: true;
}

const PROMISE =
  /\b(we will|we'll|we shall|we're going to|we are going to|we promised to|promised to|we plan to|plan to|planned to)\b/i;

const TIMELINE =
  /\b(tomorrow morning|tomorrow evening|tomorrow|today|tonight|this morning|this evening|in the morning|in the evening|next round|monday|tuesday|wednesday|thursday|friday|saturday|sunday|in \d+ hours?|by \d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b/i;

/**
 * Pulls promise drafts only from sentences the speaker framed as a promise.
 * A drug name or a lab number alone is not a promise. Nothing here is auto-pinned.
 */
export function extractCommitments(note: string): DraftCommitment[] {
  const sentences = note
    .split(/[.!\n]+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  const drafts: DraftCommitment[] = [];

  for (const sentence of sentences) {
    if (!PROMISE.test(sentence)) continue;
    if (isVagueOnly(sentence)) continue;
    const time = sentence.match(TIMELINE);
    const action = sentence
      .replace(PROMISE, "")
      .replace(TIMELINE, "")
      .replace(/\s+/g, " ")
      .replace(/^[\s,:\-–]+|[\s,:\-–]+$/g, "")
      .trim();
    if (action.length < 3) continue;
    drafts.push({
      promisedAction: action.slice(0, 180),
      promisedByWhen: time ? time[0] : null,
      timelineStatus: time ? "SET" : "MISSING_TIMELINE",
      needsConfirmation: true,
    });
  }

  return drafts;
}
