import { glossaryEntry } from "../domain/glossary";
import { dayIndex } from "../domain/questions";
import { isOpenCommitment, isOpenRationale, type Language } from "../domain/types";
import { t, type CopyKey } from "../i18n";
import { useStore } from "../storage/store";

const STATUS_KEY = {
  OPEN: "statusOpen",
  ANSWERED: "statusAnswered",
  EXPLAINED: "statusExplained",
  VAGUE: "statusVague",
  NOT_MENTIONED: "statusNotMentioned",
} as const;

const ROLE_KEY = {
  duty_doctor: "roleDuty",
  senior_consultant: "roleSenior",
  nurse: "roleNurse",
  unknown: "roleUnknown",
} as const;

export function Ledger({ language }: { language: Language }) {
  const { state } = useStore();
  const day = state.dayOne ? dayIndex(state.dayOne, new Date()) : 1;
  const open = state.commitments.filter(isOpenCommitment);
  const answered = state.commitments.filter((item) => item.status === "ANSWERED");

  return (
    <main className="sheet" id="main">
      <p className="dayline">{t(language, "dayLine", { day: String(day) })}</p>
      <h1>{t(language, "ledgerTitle")}</h1>
      {state.profile?.sample ? <p className="note">{t(language, "sampleBanner")}</p> : null}
      <section>
        <h2>{t(language, "pinnedTitle")}</h2>
        {open.length === 0 ? <p>{t(language, "nonePinned")}</p> : null}
        {open.map((item) => (
          <article key={item.id} className="card">
            <p className="kicker">{t(language, STATUS_KEY[item.status] as CopyKey)}</p>
            <h3>{item.promisedAction}</h3>
            <p>
              {t(language, "speakerPrefix")}: {t(language, ROLE_KEY[item.speakerRole])}
            </p>
            <p>{item.timelineStatus === "SET" && item.promisedByWhen ? item.promisedByWhen : t(language, "missingTime")}</p>
          </article>
        ))}
      </section>
      <section>
        <h2>{t(language, "rationaleTitle")}</h2>
        {state.rationale.length === 0 ? <p>{t(language, "noneRationale")}</p> : null}
        {state.rationale.map((item) => (
          <article key={item.id} className="card">
            <p className="kicker">
              {t(language, isOpenRationale(item) ? STATUS_KEY[item.status] : "statusExplained")}
            </p>
            <h3>{item.verbatimText}</h3>
            {item.referenceRange ? <p>{item.referenceRange}</p> : null}
            <p>
              {t(language, "recordedPrefix")}: {item.recordedInput || t(language, "noneRecorded")}
            </p>
          </article>
        ))}
      </section>
      <section>
        <h2>{t(language, "numbersTitle")}</h2>
        {state.labs.length === 0 ? <p>{t(language, "noneNumbers")}</p> : null}
        {state.labs.length > 0 ? (
          <table>
            <caption className="sr-only">{t(language, "numbersTitle")}</caption>
            <thead>
              <tr>
                <th scope="col">{t(language, "dayColumn")}</th>
                <th scope="col">{t(language, "testLabel")}</th>
                <th scope="col">{t(language, "valueLabel")}</th>
                <th scope="col">{t(language, "rangeLabel")}</th>
              </tr>
            </thead>
            <tbody>
              {state.labs.map((lab) => {
                const entry = glossaryEntry(lab.testCode);
                return (
                  <tr key={lab.id}>
                    <td>{lab.dayIndex}</td>
                    <td>
                      {entry?.label[language] ?? lab.testCode}
                      <span className="hint">{entry?.about[language]}</span>
                    </td>
                    <td className="num">{lab.valueText}</td>
                    <td className="num">{lab.referenceRangeText}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : null}
      </section>
      {answered.length > 0 ? (
        <section>
          <h2>{t(language, "answeredTitle")}</h2>
          {answered.map((item) => (
            <article key={item.id} className="card quiet">
              <h3>{item.promisedAction}</h3>
              <p>{item.promisedByWhen}</p>
            </article>
          ))}
        </section>
      ) : null}
    </main>
  );
}
