import { buildDossier } from "../domain/dossier";
import {
  ESCALATION_LADDER,
  TRANSFER_QUESTIONS,
  WEEKEND_QUESTION,
  dayIndex,
  isSaturday,
  questionsUnlocked,
} from "../domain/questions";
import { setTransferRequested } from "../domain/reduce";
import type { Language } from "../domain/types";
import { t } from "../i18n";
import { useStore } from "../storage/store";

export function More({ language }: { language: Language }) {
  const { state, update } = useStore();
  const now = new Date();
  const day = state.dayOne ? dayIndex(state.dayOne, now) : 1;
  const unlocked = questionsUnlocked(day, Boolean(state.profile?.sample));
  const showWeekend = isSaturday(now) && unlocked;
  const vague = state.logs.filter((log) => log.kind === "vague_deflection" || log.feedback === "vague").length;
  const clear = state.commitments.filter((item) => item.status === "ANSWERED").length
    + state.rationale.filter((item) => item.status === "EXPLAINED").length;
  const stepped = [...state.commitments, ...state.rationale].filter((item) => item.escalationRung > 0).length;
  const defensive = state.safetyEvents.filter((event) => event.kind === "defensive").length;

  function download() {
    const text = buildDossier(state, now);
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rationale-ledger.md";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="sheet" id="main">
      <h1>{t(language, "moreTitle")}</h1>
      <section className="card">
        <h2>{t(language, "weekendTitle")}</h2>
        {showWeekend ? <p>{WEEKEND_QUESTION[language]}</p> : <p>{t(language, "weekendQuiet")}</p>}
      </section>
      <section>
        <h2>{t(language, "ladderTitle")}</h2>
        <ol>
          {ESCALATION_LADDER[language].map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <section className="card">
        <button
          type="button"
          className="btn"
          aria-pressed={state.transferRequested}
          onClick={() => update((current) => setTransferRequested(current, !current.transferRequested))}
        >
          {state.transferRequested ? t(language, "transferHide") : t(language, "transferToggle")}
        </button>
        {state.transferRequested ? (
          <>
            <h2>{t(language, "transferTitle")}</h2>
            <ol>
              {TRANSFER_QUESTIONS[language].map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </>
        ) : null}
      </section>
      <button type="button" className="btn primary" onClick={download}>
        {t(language, "exportDossier")}
      </button>
      <section>
        <h2>{t(language, "metricsTitle")}</h2>
        <dl className="metrics">
          <div>
            <dt>{t(language, "metricNotes")}</dt>
            <dd>{state.logs.length}</dd>
          </div>
          <div>
            <dt>{t(language, "metricVague")}</dt>
            <dd>{vague}</dd>
          </div>
          <div>
            <dt>{t(language, "metricClear")}</dt>
            <dd>{clear}</dd>
          </div>
          <div>
            <dt>{t(language, "metricSteps")}</dt>
            <dd>{stepped}</dd>
          </div>
          <div>
            <dt>{t(language, "metricConflict")}</dt>
            <dd>{defensive}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
