import { glossaryEntry } from "./glossary";
import type { AppState } from "./types";
import { dayIndex } from "./questions";

function line(label: string, value: string): string {
  return `- ${label}: ${value}`;
}

export function buildDossier(state: AppState, now: Date): string {
  const language = state.profile?.language ?? "en";
  const day = state.dayOne ? dayIndex(state.dayOne, now) : 1;
  const lines: string[] = [
    "# Commitment and rationale ledger",
    "",
    "Neutral chronological notes for a second-opinion conversation.",
    "This file does not judge care and does not recommend treatment.",
    state.profile?.sample ? "SAMPLE STAY. Not a real patient." : "Recorded on this device by the family.",
    "",
    "## Context",
    line("ICU day", String(day)),
    line("Age band", state.profile?.ageBand ?? "not set"),
    line("Gender", state.profile?.gender ?? "not set"),
    line("Admission category", state.profile?.admissionCategory ?? "not set"),
  ];

  lines.push("", "## Promises");
  if (state.commitments.length === 0) lines.push("- None recorded.");
  for (const item of state.commitments) {
    lines.push(
      `- [${item.status}] ${item.promisedAction} | speaker role: ${item.speakerRole} | ${
        item.timelineStatus === "SET" ? item.promisedByWhen : "MISSING_TIMELINE"
      } | rung ${item.escalationRung}`,
    );
  }

  lines.push("", "## Rationale ledger");
  if (state.rationale.length === 0) lines.push("- None recorded.");
  for (const item of state.rationale) {
    const recorded = item.recordedInput ? item.recordedInput : "no verbal input recorded yet";
    lines.push(
      `- [${item.status}] ${item.kind} day ${item.dayIndex}: "${item.verbatimText}" | recorded: ${recorded}`,
    );
  }

  lines.push("", "## Numbers by day");
  if (state.labs.length === 0) lines.push("- None recorded.");
  for (const lab of state.labs) {
    const entry = glossaryEntry(lab.testCode);
    const about = entry ? entry.about[language] : "";
    lines.push(
      `- Day ${lab.dayIndex} | ${entry?.label[language] ?? lab.testCode}: ${lab.valueText} | printed range: ${lab.referenceRangeText || "not entered"}. ${about}`,
    );
  }

  const drugDays = new Map<string, number>();
  for (const item of state.rationale) {
    if (item.kind !== "indent_drug") continue;
    const key = item.verbatimText.trim().toLowerCase();
    drugDays.set(key, (drugDays.get(key) ?? 0) + 1);
  }
  lines.push("", "## Medicine names by days mentioned");
  if (drugDays.size === 0) lines.push("- None recorded.");
  for (const [name, count] of drugDays) {
    lines.push(`- ${name}: mentioned on ${count} day${count === 1 ? "" : "s"}`);
  }

  lines.push(
    "",
    "Generated on this device. No patient name, hospital name, or ID is included.",
  );
  return lines.join("\n");
}
