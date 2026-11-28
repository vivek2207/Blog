import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildDossier } from "./dossier";
import { extractCommitments } from "./extract";
import { flags } from "./flags";
import { GLOSSARY } from "./glossary";
import { applyDeflection } from "./ledger";
import { neverSayHits } from "./neverSay";
import { normalizeIndianMobile } from "./phone";
import {
  dayIndex,
  questionsUnlocked,
  selectQuestions,
  staticToolVoice,
} from "./questions";
import { redactIdentifiers } from "./redact";
import {
  addRationale,
  deflectById,
  enroll,
  pinCommitment,
  recordVagueMeeting,
  resolveCommitment,
  wipe,
} from "./reduce";
import { buildSampleStay } from "./sampleStay";
import { emptyState, type Commitment } from "./types";
import { isVagueOnly } from "./vague";

const now = "2026-11-28T12:00:00.000Z";

function commitment(partial: Partial<Commitment> = {}): Commitment {
  return {
    id: "c1",
    promisedAction: "review the blood culture report",
    speakerRole: "duty_doctor",
    promisedByWhen: null,
    timelineStatus: "MISSING_TIMELINE",
    status: "OPEN",
    consecutiveDeflections: 0,
    escalationRung: 0,
    lastTouch: "CREATED",
    createdAt: now,
    updatedAt: now,
    resolvedAt: null,
    ...partial,
  };
}

describe("vague filter", () => {
  it("treats a blanket update as vague", () => {
    expect(isVagueOnly("Patient is very sick, under observation.")).toBe(true);
    expect(isVagueOnly("same")).toBe(true);
    expect(isVagueOnly("We'll see")).toBe(true);
  });

  it("keeps a sentence that names a check", () => {
    expect(isVagueOnly("We will review the blood culture report tomorrow morning.")).toBe(false);
  });
});

describe("redaction", () => {
  it("strips doctor names, hospitals, phones, and UHID before storage", () => {
    const result = redactIdentifiers(
      "Dr. Sharma at Apollo Hospital will review UHID AB12345. Call 9876543210.",
    );
    expect(result.text).not.toMatch(/Sharma|Apollo|AB12345|9876543210/);
    expect(result.reasons).toEqual(
      expect.arrayContaining(["doctor_name", "hospital", "uhid", "phone"]),
    );
  });
});

describe("commitment extraction", () => {
  it("extracts a promised check and its time", () => {
    const drafts = extractCommitments(
      "We will review the blood culture report tomorrow morning.",
    );
    expect(drafts).toEqual([
      {
        promisedAction: "review the blood culture report",
        promisedByWhen: "tomorrow morning",
        timelineStatus: "SET",
        needsConfirmation: true,
      },
    ]);
  });

  it("flags a promise that has no time", () => {
    const drafts = extractCommitments("We will repeat the CT scan.");
    expect(drafts).toHaveLength(1);
    expect(drafts[0].timelineStatus).toBe("MISSING_TIMELINE");
    expect(drafts[0].promisedByWhen).toBeNull();
  });

  it("does not invent a promise from a blanket phrase or a drug name", () => {
    expect(extractCommitments("Patient is very sick and under observation.")).toEqual([]);
    expect(extractCommitments("Meropenem 1g")).toEqual([]);
    expect(extractCommitments("Creatinine is 2.4")).toEqual([]);
    expect(extractCommitments("He is going to die.")).toEqual([]);
    expect(extractCommitments("")).toEqual([]);
  });

  it("does not keep a promise that is only a vague phrase", () => {
    expect(extractCommitments("We will see.")).toEqual([]);
  });
});

describe("two-strike escalation", () => {
  it("steps up one rung after two vague updates, then again after two more", () => {
    const first = applyDeflection([commitment()], now);
    expect(first.stepped).toHaveLength(0);
    expect(first.items[0].consecutiveDeflections).toBe(1);
    expect(first.items[0].status).toBe("NOT_MENTIONED");

    const second = applyDeflection(first.items, now);
    expect(second.stepped).toHaveLength(1);
    expect(second.items[0].escalationRung).toBe(1);
    expect(second.items[0].consecutiveDeflections).toBe(0);

    const third = applyDeflection(second.items, now);
    const fourth = applyDeflection(third.items, now);
    expect(fourth.items[0].escalationRung).toBe(2);
  });

  it("leaves an answered promise pinned no further", () => {
    const result = applyDeflection([commitment({ status: "ANSWERED" })], now);
    expect(result.items[0].status).toBe("ANSWERED");
    expect(result.items[0].escalationRung).toBe(0);
  });

  it("stops at the top of the ladder", () => {
    const result = applyDeflection(
      [commitment({ escalationRung: 4, consecutiveDeflections: 1 })],
      now,
    );
    expect(result.items[0].escalationRung).toBe(4);
  });
});

describe("questions", () => {
  it("keeps suggested questions off on days 1 and 2 of a real stay", () => {
    const dayOne = "2026-11-28T08:00:00.000Z";
    expect(dayIndex(dayOne, new Date("2026-11-28T18:00:00.000Z"))).toBe(1);
    expect(dayIndex(dayOne, new Date("2026-11-29T18:00:00.000Z"))).toBe(2);
    expect(questionsUnlocked(1, false)).toBe(false);
    expect(questionsUnlocked(2, false)).toBe(false);
    expect(questionsUnlocked(3, false)).toBe(true);
    expect(questionsUnlocked(1, true)).toBe(true);
  });

  it("asks at most three questions and prefers a stepped-up item", () => {
    let state = emptyState();
    state = pinCommitment(state, {
      id: "late",
      now,
      promisedAction: "review the blood culture report",
      speakerRole: "duty_doctor",
      promisedByWhen: null,
      timelineStatus: "MISSING_TIMELINE",
    });
    state = recordVagueMeeting(state, { id: "l1", now, dayIndex: 3 });
    state = recordVagueMeeting(state, { id: "l2", now, dayIndex: 3 });
    state = addRationale(state, {
      id: "scan",
      now,
      kind: "radiology",
      verbatimText: "Patchy opacities in the right lower zone.",
      referenceRange: null,
      dayIndex: 3,
    });
    state = addRationale(state, {
      id: "drug",
      now,
      kind: "indent_drug",
      verbatimText: "albumin",
      referenceRange: null,
      dayIndex: 3,
    });
    state = addRationale(state, {
      id: "spec",
      now,
      kind: "specialist",
      verbatimText: "respiratory specialist",
      referenceRange: null,
      dayIndex: 3,
    });
    const cards = selectQuestions("en", state.commitments, state.rationale);
    expect(cards).toHaveLength(3);
    expect(cards[0].kind).toBe("escalation");
    expect(cards[0].text).toMatch(/senior consultant or ICU head/);
    for (const card of cards) expect(neverSayHits(card.text)).toEqual([]);
  });

  it("drops a resolved promise from the question list", () => {
    let state = pinCommitment(emptyState(), {
      id: "c1",
      now,
      promisedAction: "review the blood culture report",
      speakerRole: "duty_doctor",
      promisedByWhen: "tomorrow morning",
      timelineStatus: "SET",
    });
    state = resolveCommitment(state, { id: "c1", now, promisedByWhen: "tomorrow morning" });
    expect(selectQuestions("en", state.commitments, state.rationale)).toEqual([]);
  });

  it("uses a single vague tap on one item as the first strike", () => {
    let state = pinCommitment(emptyState(), {
      id: "c1",
      now,
      promisedAction: "review the blood culture report",
      speakerRole: "nurse",
      promisedByWhen: null,
      timelineStatus: "MISSING_TIMELINE",
    });
    state = deflectById(state, { id: "c1", now });
    expect(state.commitments[0].consecutiveDeflections).toBe(1);
    expect(selectQuestions("en", state.commitments, [])[0].kind).toBe("promise");
  });
});

describe("tool voice", () => {
  it("keeps standing copy inside the never-say list", () => {
    for (const language of ["en", "hi", "hinglish"] as const) {
      for (const text of staticToolVoice(language)) {
        expect(neverSayHits(text)).toEqual([]);
      }
    }
    for (const entry of GLOSSARY) {
      for (const text of Object.values(entry.about)) expect(neverSayHits(text)).toEqual([]);
    }
  });
});

describe("privacy posture", () => {
  it("keeps cloud switches off and never marks enrollment as transmitted", () => {
    expect(flags.cloudTranscription).toBe(false);
    expect(flags.serverStorage).toBe(false);
    expect(flags.phoneHomeAnalytics).toBe(false);
    const state = enroll(emptyState(), {
      phoneLocal: "9876543210",
      icuStatus: "within_48h",
      at: now,
    });
    expect(state.enrollment?.transmitted).toBe(false);
  });

  it("stores a lab value as the exact string that was typed", () => {
    const state = addRationale(emptyState(), {
      id: "lab1",
      now,
      kind: "lab",
      verbatimText: "Creatinine 2.40",
      referenceRange: "0.60-1.30",
      dayIndex: 1,
      testCode: "creatinine",
      valueText: "2.40",
    });
    expect(state.labs[0].valueText).toBe("2.40");
    expect(state.labs[0].referenceRangeText).toBe("0.60-1.30");
  });

  it("wipes to an empty device state", () => {
    const sample = buildSampleStay(new Date(now));
    expect(sample.commitments.length).toBeGreaterThan(0);
    expect(wipe().commitments).toEqual([]);
    expect(wipe().enrollment).toBeNull();
  });

  it("writes a dossier without a phone number or a clinical verdict", () => {
    const sample = buildSampleStay(new Date(now));
    const text = buildDossier(sample, new Date(now));
    expect(text).toMatch(/SAMPLE STAY/);
    expect(text).toMatch(/2\.4/);
    expect(text).toMatch(/0\.6-1\.3/);
    expect(text.toLowerCase()).not.toMatch(/wrong|danger|negligen|survival/);
    expect(neverSayHits(text)).toEqual([]);
  });
});

describe("phone", () => {
  it("accepts an Indian mobile and rejects anything else", () => {
    expect(normalizeIndianMobile("98765 43210")).toBe("9876543210");
    expect(normalizeIndianMobile("+91 9876543210")).toBe("9876543210");
    expect(normalizeIndianMobile("12345")).toBeNull();
    expect(normalizeIndianMobile("5876543210")).toBeNull();
  });
});

describe("source boundary", () => {
  it("does not call the network from the app source", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "..");
    const files = walk(root).filter((file) => /\.(ts|tsx|css)$/.test(file) && !file.endsWith(".test.ts"));
    const banned = [/fetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/, /navigator\.mediaDevices/, /openai/i, /posthog/i, /sentry/i];
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      for (const pattern of banned) {
        expect(source, file).not.toMatch(pattern);
      }
    }
  });
});

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return [path];
  });
}
