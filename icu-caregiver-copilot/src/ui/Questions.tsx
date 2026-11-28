import { useState } from "react";
import { isOpenCommitment, isOpenRationale, type Language } from "../domain/types";
import {
  RIGHTS_CHIP,
  dayIndex,
  questionsUnlocked,
  selectQuestions,
} from "../domain/questions";
import { deflectById, logSafety, recordRationaleInput, resolveCommitment } from "../domain/reduce";
import { t } from "../i18n";
import { useStore } from "../storage/store";

const RIGHTS_URL = "http://clinicalestablishments.mohfw.gov.in/en/charter-of-patient-rights";

function nid(): string {
  return crypto.randomUUID();
}

export function Questions({ language, onNurse }: { language: Language; onNurse: () => void }) {
  const { state, update } = useStore();
  const day = state.dayOne ? dayIndex(state.dayOne, new Date()) : 1;
  const unlocked = questionsUnlocked(day, Boolean(state.profile?.sample));
  const cards = unlocked ? selectQuestions(language, state.commitments, state.rationale) : [];
  const openItems = [
    ...state.commitments.filter(isOpenCommitment).map((item) => ({ id: item.id, label: item.promisedAction, kind: "promise" as const })),
    ...state.rationale.filter(isOpenRationale).map((item) => ({ id: item.id, label: item.verbatimText, kind: "rationale" as const })),
  ];
  const [sourceId, setSourceId] = useState(openItems[0]?.id ?? "");
  const [when, setWhen] = useState("");
  const [recorded, setRecorded] = useState("");
  const [defensive, setDefensive] = useState(false);

  function feedback(kind: "clear" | "vague" | "defensive" | "worrying") {
    const now = new Date().toISOString();
    if (kind === "worrying") {
      update((current) => logSafety(current, { id: nid(), now, kind: "worrying", note: "" }));
      onNurse();
      return;
    }
    if (kind === "defensive") {
      update((current) => logSafety(current, { id: nid(), now, kind: "defensive", note: "" }));
      setDefensive(true);
      return;
    }
    const source = openItems.find((item) => item.id === sourceId) ?? openItems[0];
    if (!source) return;
    update((current) => {
      if (kind === "vague") return deflectById(current, { id: source.id, now });
      if (source.kind === "promise") {
        return resolveCommitment(current, { id: source.id, now, promisedByWhen: when.trim() || null });
      }
      return recordRationaleInput(current, {
        id: source.id,
        now,
        recordedInput: recorded,
        clear: true,
      });
    });
  }

  return (
    <main className="sheet" id="main">
      <h1>{t(language, "questionsTitle")}</h1>
      <p className="note">{t(language, "draftBanner")}</p>
      {unlocked ? null : <p className="note">{t(language, "baselineBanner")}</p>}
      {cards.length === 0 && unlocked ? <p>{t(language, "noQuestions")}</p> : null}
      <ol className="questions">
        {cards.map((card) => (
          <li key={card.id} className="card">
            <p>{card.text}</p>
          </li>
        ))}
      </ol>
      {unlocked ? (
        <aside className="card">
          <h2>{t(language, "rightsTitle")}</h2>
          <p>{RIGHTS_CHIP[language]}</p>
          <a href={RIGHTS_URL} rel="noreferrer">
            {t(language, "rightsSource")}
          </a>
        </aside>
      ) : null}
      <section>
        <h2>{t(language, "feedbackTitle")}</h2>
        {openItems.length > 0 ? (
          <label>
            {t(language, "whichItem")}
            <select value={sourceId} onChange={(event) => setSourceId(event.target.value)}>
              {openItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label>
          {t(language, "heardTime")}
          <input value={when} onChange={(event) => setWhen(event.target.value)} />
        </label>
        <label>
          {t(language, "recordedPrefix")}
          <textarea value={recorded} onChange={(event) => setRecorded(event.target.value)} rows={3} />
        </label>
        <div className="action-grid">
          <button type="button" className="btn" onClick={() => feedback("clear")}>
            {t(language, "feedbackClear")}
          </button>
          <button type="button" className="btn" onClick={() => feedback("vague")}>
            {t(language, "feedbackVague")}
          </button>
          <button type="button" className="btn" onClick={() => feedback("defensive")}>
            {t(language, "feedbackDefensive")}
          </button>
          <button type="button" className="btn" onClick={() => feedback("worrying")}>
            {t(language, "feedbackWorry")}
          </button>
        </div>
        {defensive ? <p className="note">{t(language, "defensiveBody")}</p> : null}
      </section>
    </main>
  );
}
