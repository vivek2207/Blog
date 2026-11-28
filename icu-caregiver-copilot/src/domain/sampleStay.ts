import { addRationale, pinCommitment, setProfile } from "./reduce";
import { emptyState, type AppState } from "./types";

/** Fictional stay so a researching visitor can see the ledger. Not a real patient. */
export function buildSampleStay(now: Date): AppState {
  const dayOne = new Date(now);
  dayOne.setDate(dayOne.getDate() - 3);
  const created = new Date(now);
  created.setDate(created.getDate() - 1);
  let state = emptyState();
  state = setProfile(state, {
    ageBand: "60-74",
    gender: "prefer_not",
    admissionCategory: "infection",
    language: "en",
    sample: true,
    dayOne: dayOne.toISOString(),
  });
  state = {
    ...state,
    nextCounselingLabel: "4:00 PM",
    enrollment: {
      phoneLocal: "",
      icuStatus: "researching",
      consentedAt: now.toISOString(),
      consentVersion: "sample",
      transmitted: false,
    },
  };
  state = pinCommitment(state, {
    id: "sample-culture",
    now: created.toISOString(),
    promisedAction: "review the blood culture report",
    speakerRole: "duty_doctor",
    promisedByWhen: null,
    timelineStatus: "MISSING_TIMELINE",
  });
  state = addRationale(state, {
    id: "sample-ct",
    now: created.toISOString(),
    kind: "radiology",
    verbatimText: "Patchy opacities in the right lower zone.",
    referenceRange: null,
    dayIndex: 3,
  });
  state = addRationale(state, {
    id: "sample-creat",
    now: created.toISOString(),
    kind: "lab",
    verbatimText: "Creatinine 2.4",
    referenceRange: "0.6-1.3",
    dayIndex: 3,
    testCode: "creatinine",
    valueText: "2.4",
  });
  return state;
}
