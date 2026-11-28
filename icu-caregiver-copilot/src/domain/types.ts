export type Language = "en" | "hi" | "hinglish";

export type IcuStatus = "within_48h" | "over_48h" | "researching";

export type AgeBand = "0-17" | "18-39" | "40-59" | "60-74" | "75+";

export type Gender = "female" | "male" | "other" | "prefer_not";

export type AdmissionCategory =
  | "after_surgery"
  | "infection"
  | "kidney_liver"
  | "heart_lung"
  | "other";

export type SpeakerRole = "duty_doctor" | "senior_consultant" | "nurse" | "unknown";

export type TimelineStatus = "SET" | "MISSING_TIMELINE";

export type CommitmentStatus = "OPEN" | "ANSWERED" | "NOT_MENTIONED";

export type RationaleKind = "lab" | "radiology" | "indent_drug" | "specialist";

export type RationaleStatus = "OPEN" | "EXPLAINED" | "VAGUE" | "NOT_MENTIONED";

export type LastTouch = "CREATED" | "VAGUE_DEFLECTION" | "NOT_MENTIONED" | "CLEAR";

export interface Enrollment {
  phoneLocal: string;
  icuStatus: IcuStatus;
  consentedAt: string;
  consentVersion: string;
  transmitted: false;
}

export interface Profile {
  ageBand: AgeBand;
  gender: Gender;
  admissionCategory: AdmissionCategory;
  language: Language;
  sample: boolean;
}

export interface Commitment {
  id: string;
  promisedAction: string;
  speakerRole: SpeakerRole;
  promisedByWhen: string | null;
  timelineStatus: TimelineStatus;
  status: CommitmentStatus;
  consecutiveDeflections: number;
  escalationRung: number;
  lastTouch: LastTouch;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

export interface RationaleItem {
  id: string;
  kind: RationaleKind;
  verbatimText: string;
  referenceRange: string | null;
  dayIndex: number;
  recordedInput: string | null;
  status: RationaleStatus;
  consecutiveDeflections: number;
  escalationRung: number;
  lastTouch: LastTouch;
  createdAt: string;
  updatedAt: string;
}

export interface LabReading {
  id: string;
  testCode: string;
  valueText: string;
  referenceRangeText: string;
  dayIndex: number;
  createdAt: string;
}

export interface CounselingLog {
  id: string;
  dayIndex: number;
  kind: "note" | "vague_deflection" | "bedside";
  redactedNote: string;
  createdAt: string;
  feedback: "clear_timeline" | "vague" | "defensive" | "worrying" | null;
}

export interface SafetyEvent {
  id: string;
  kind: "defensive" | "worrying" | "nurse_now";
  at: string;
  note: string;
}

export interface AppState {
  version: 1;
  enrollment: Enrollment | null;
  profile: Profile | null;
  dayOne: string | null;
  nextCounselingLabel: string;
  commitments: Commitment[];
  rationale: RationaleItem[];
  labs: LabReading[];
  logs: CounselingLog[];
  safetyEvents: SafetyEvent[];
  transferRequested: boolean;
  theme: "light" | "dark" | "system";
}

export const CONSENT_VERSION = "v3-2026-11-28";
export const MAX_RUNG = 4;
export const BASELINE_DAYS = 2;
export const STORAGE_KEY = "icu-copilot-v1";

export function emptyState(): AppState {
  return {
    version: 1,
    enrollment: null,
    profile: null,
    dayOne: null,
    nextCounselingLabel: "",
    commitments: [],
    rationale: [],
    labs: [],
    logs: [],
    safetyEvents: [],
    transferRequested: false,
    theme: "light",
  };
}

export function isOpenCommitment(item: Commitment): boolean {
  return item.status === "OPEN" || item.status === "NOT_MENTIONED";
}

export function isOpenRationale(item: RationaleItem): boolean {
  return item.status === "OPEN" || item.status === "VAGUE" || item.status === "NOT_MENTIONED";
}
