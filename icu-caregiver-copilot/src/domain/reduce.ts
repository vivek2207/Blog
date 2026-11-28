import { applyDeflection, markAnswered } from "./ledger";
import { redactIdentifiers } from "./redact";
import {
  CONSENT_VERSION,
  emptyState,
  type AdmissionCategory,
  type AgeBand,
  type AppState,
  type Commitment,
  type Gender,
  type IcuStatus,
  type Language,
  type RationaleItem,
  type RationaleKind,
  type SpeakerRole,
  type TimelineStatus,
} from "./types";

export function enroll(
  state: AppState,
  input: { phoneLocal: string; icuStatus: IcuStatus; at: string },
): AppState {
  return {
    ...state,
    enrollment: {
      phoneLocal: input.phoneLocal,
      icuStatus: input.icuStatus,
      consentedAt: input.at,
      consentVersion: CONSENT_VERSION,
      transmitted: false,
    },
  };
}

export function setProfile(
  state: AppState,
  profile: {
    ageBand: AgeBand;
    gender: Gender;
    admissionCategory: AdmissionCategory;
    language: Language;
    sample: boolean;
    dayOne: string;
  },
): AppState {
  return {
    ...state,
    profile: {
      ageBand: profile.ageBand,
      gender: profile.gender,
      admissionCategory: profile.admissionCategory,
      language: profile.language,
      sample: profile.sample,
    },
    dayOne: profile.dayOne,
  };
}

export function pinCommitment(
  state: AppState,
  input: {
    id: string;
    now: string;
    promisedAction: string;
    speakerRole: SpeakerRole;
    promisedByWhen: string | null;
    timelineStatus: TimelineStatus;
  },
): AppState {
  const redacted = redactIdentifiers(input.promisedAction);
  const item: Commitment = {
    id: input.id,
    promisedAction: redacted.text,
    speakerRole: input.speakerRole,
    promisedByWhen: input.timelineStatus === "SET" ? input.promisedByWhen : null,
    timelineStatus: input.timelineStatus,
    status: "OPEN",
    consecutiveDeflections: 0,
    escalationRung: 0,
    lastTouch: "CREATED",
    createdAt: input.now,
    updatedAt: input.now,
    resolvedAt: null,
  };
  return { ...state, commitments: [...state.commitments, item] };
}

export function addRationale(
  state: AppState,
  input: {
    id: string;
    now: string;
    kind: RationaleKind;
    verbatimText: string;
    referenceRange: string | null;
    dayIndex: number;
    testCode?: string;
    valueText?: string;
  },
): AppState {
  const verbatim = redactIdentifiers(input.verbatimText).text;
  const item: RationaleItem = {
    id: input.id,
    kind: input.kind,
    verbatimText: verbatim,
    referenceRange: input.referenceRange,
    dayIndex: input.dayIndex,
    recordedInput: null,
    status: "OPEN",
    consecutiveDeflections: 0,
    escalationRung: 0,
    lastTouch: "CREATED",
    createdAt: input.now,
    updatedAt: input.now,
  };
  const labs =
    input.kind === "lab" && input.testCode && input.valueText
      ? [
          ...state.labs,
          {
            id: `${input.id}-lab`,
            testCode: input.testCode,
            valueText: input.valueText.trim(),
            referenceRangeText: input.referenceRange?.trim() ?? "",
            dayIndex: input.dayIndex,
            createdAt: input.now,
          },
        ]
      : state.labs;
  return { ...state, rationale: [...state.rationale, item], labs };
}

export function recordNote(
  state: AppState,
  input: { id: string; now: string; dayIndex: number; note: string },
): AppState {
  const redacted = redactIdentifiers(input.note);
  return {
    ...state,
    logs: [
      ...state.logs,
      {
        id: input.id,
        dayIndex: input.dayIndex,
        kind: "note",
        redactedNote: redacted.text,
        createdAt: input.now,
        feedback: null,
      },
    ],
  };
}

export function recordVagueMeeting(
  state: AppState,
  input: { id: string; now: string; dayIndex: number },
): AppState {
  const commitments = applyDeflection(state.commitments, input.now);
  const rationale = applyDeflection(state.rationale, input.now);
  return {
    ...state,
    commitments: commitments.items,
    rationale: rationale.items,
    logs: [
      ...state.logs,
      {
        id: input.id,
        dayIndex: input.dayIndex,
        kind: "vague_deflection",
        redactedNote: "",
        createdAt: input.now,
        feedback: "vague",
      },
    ],
  };
}

export function resolveCommitment(
  state: AppState,
  input: { id: string; now: string; promisedByWhen: string | null },
): AppState {
  return {
    ...state,
    commitments: state.commitments.map((item) => {
      if (item.id !== input.id) return item;
      const answered = markAnswered(item, input.now, "ANSWERED");
      if (!input.promisedByWhen) return answered;
      return { ...answered, promisedByWhen: input.promisedByWhen, timelineStatus: "SET" };
    }),
  };
}

export function deflectById(state: AppState, input: { id: string; now: string }): AppState {
  return {
    ...state,
    commitments: state.commitments.map((item) =>
      item.id === input.id ? applyDeflection([item], input.now).items[0] : item,
    ),
    rationale: state.rationale.map((item) =>
      item.id === input.id ? applyDeflection([item], input.now).items[0] : item,
    ),
  };
}

export function recordRationaleInput(
  state: AppState,
  input: { id: string; now: string; recordedInput: string; clear: boolean },
): AppState {
  const text = redactIdentifiers(input.recordedInput).text;
  return {
    ...state,
    rationale: state.rationale.map((item) => {
      if (item.id !== input.id) return item;
      if (!input.clear) {
        return {
          ...item,
          recordedInput: text || item.recordedInput,
          status: "VAGUE" as const,
          lastTouch: "VAGUE_DEFLECTION" as const,
          updatedAt: input.now,
        };
      }
      const answered = markAnswered(item, input.now, "EXPLAINED");
      return { ...answered, recordedInput: text };
    }),
  };
}

export function logSafety(
  state: AppState,
  input: { id: string; now: string; kind: "defensive" | "worrying" | "nurse_now"; note: string },
): AppState {
  return {
    ...state,
    safetyEvents: [
      ...state.safetyEvents,
      { id: input.id, kind: input.kind, at: input.now, note: input.note },
    ],
  };
}

export function setCounselingLabel(state: AppState, label: string): AppState {
  return { ...state, nextCounselingLabel: label.slice(0, 40) };
}

export function setTransferRequested(state: AppState, value: boolean): AppState {
  return { ...state, transferRequested: value };
}

export function setTheme(state: AppState, theme: AppState["theme"]): AppState {
  return { ...state, theme };
}

export function setLanguage(state: AppState, language: Language): AppState {
  if (!state.profile) return state;
  return { ...state, profile: { ...state.profile, language } };
}

export function wipe(): AppState {
  return emptyState();
}
