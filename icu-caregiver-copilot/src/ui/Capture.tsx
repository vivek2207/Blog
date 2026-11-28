import { useState } from "react";
import { extractCommitments, type DraftCommitment } from "../domain/extract";
import { GLOSSARY } from "../domain/glossary";
import { redactIdentifiers } from "../domain/redact";
import {
  addRationale,
  pinCommitment,
  recordNote,
  recordVagueMeeting,
  setCounselingLabel,
} from "../domain/reduce";
import { dayIndex } from "../domain/questions";
import type { Language, RationaleKind, SpeakerRole } from "../domain/types";
import { t, type CopyKey } from "../i18n";
import { useStore } from "../storage/store";

function nid(): string {
  return crypto.randomUUID();
}

export function Capture({
  language,
  onOpenQuestions,
  onNurse,
}: {
  language: Language;
  onOpenQuestions: () => void;
  onNurse: () => void;
}) {
  const { state, update } = useStore();
  const [panel, setPanel] = useState<"report" | "note" | null>(null);
  const [note, setNote] = useState("");
  const [checked, setChecked] = useState("");
  const [drafts, setDrafts] = useState<DraftCommitment[]>([]);
  const [notice, setNotice] = useState("");
  const [kind, setKind] = useState<RationaleKind>("lab");
  const [verbatim, setVerbatim] = useState("");
  const [valueText, setValueText] = useState("");
  const [range, setRange] = useState("");
  const [testCode, setTestCode] = useState("creatinine");
  const [typed, setTyped] = useState(false);
  const [reportError, setReportError] = useState("");

  const day = state.dayOne ? dayIndex(state.dayOne, new Date()) : 1;

  function checkNote() {
    const redacted = redactIdentifiers(note);
    setChecked(redacted.text);
    setDrafts(extractCommitments(redacted.text));
    setNotice(redacted.changed ? t(language, "redactionNotice") : "");
  }

  function pin(draft: DraftCommitment, action: string, when: string, missing: boolean, role: SpeakerRole) {
    const now = new Date().toISOString();
    update((current) => {
      const withNote = recordNote(current, { id: nid(), now, dayIndex: day, note: checked || note });
      return pinCommitment(withNote, {
        id: nid(),
        now,
        promisedAction: action,
        speakerRole: role,
        promisedByWhen: missing ? null : when,
        timelineStatus: missing ? "MISSING_TIMELINE" : "SET",
      });
    });
    setDrafts((current) => current.filter((item) => item !== draft));
    setNotice(t(language, "pinnedOk"));
  }

  function markVague() {
    update((current) => recordVagueMeeting(current, { id: nid(), now: new Date().toISOString(), dayIndex: day }));
    setPanel(null);
    setNote("");
    setDrafts([]);
    setNotice(t(language, "reportSaved"));
  }

  function saveReport() {
    if (!typed) {
      setReportError(t(language, "needConfirm"));
      return;
    }
    if (!verbatim.trim()) return;
    if (kind === "lab" && !valueText.trim()) return;
    const now = new Date().toISOString();
    update((current) =>
      addRationale(current, {
        id: nid(),
        now,
        kind,
        verbatimText: verbatim,
        referenceRange: range.trim() || null,
        dayIndex: day,
        testCode: kind === "lab" ? testCode : undefined,
        valueText: kind === "lab" ? valueText : undefined,
      }),
    );
    setVerbatim("");
    setValueText("");
    setRange("");
    setTyped(false);
    setReportError("");
    setNotice(t(language, "reportSaved"));
  }

  function bedside(which: "same" | "worry" | "sudden") {
    if (which === "sudden") {
      onNurse();
      return;
    }
    const text = which === "same" ? t(language, "bedsideSame") : t(language, "bedsideWorry");
    update((current) =>
      recordNote(current, { id: nid(), now: new Date().toISOString(), dayIndex: day, note: text }),
    );
    setNotice(t(language, "bedsideLogged"));
  }

  return (
    <main className="sheet" id="main">
      <p className="dayline">{t(language, "dayLine", { day: String(day) })}</p>
      <label>
        {t(language, "nextCounseling")}
        <input
          value={state.nextCounselingLabel}
          placeholder={t(language, "counselingPlaceholder")}
          onChange={(event) => update((current) => setCounselingLabel(current, event.target.value))}
        />
      </label>
      {state.profile?.sample ? <p className="note">{t(language, "sampleBanner")}</p> : null}
      {notice ? <p className="note" role="status">{notice}</p> : null}
      <div className="action-grid">
        <button type="button" className="btn" onClick={() => setPanel(panel === "report" ? null : "report")}>
          {t(language, "sendReport")}
        </button>
        <button type="button" className="btn" onClick={() => setPanel(panel === "note" ? null : "note")}>
          {t(language, "writeNote")}
        </button>
        <button type="button" className="btn" onClick={markVague}>
          {t(language, "vagueTap")}
        </button>
      </div>
      {panel === "note" ? (
        <section className="panel">
          <p className="hint">{t(language, "noteHint")}</p>
          <label>
            {t(language, "writeNote")}
            <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={4} />
          </label>
          <button type="button" className="btn" onClick={checkNote}>
            {t(language, "checkNote")}
          </button>
          {checked ? (
            <>
              <p className="hint">{t(language, "redactionNotice")}</p>
              <blockquote>{checked}</blockquote>
              {drafts.length === 0 ? <p>{t(language, "noPromise")}</p> : null}
              {drafts.map((draft, index) => (
                <DraftCard key={`${draft.promisedAction}-${index}`} draft={draft} language={language} onPin={pin} />
              ))}
              <button type="button" className="btn" onClick={markVague}>
                {t(language, "markVague")}
              </button>
            </>
          ) : null}
        </section>
      ) : null}
      {panel === "report" ? (
        <section className="panel">
          <label>
            {t(language, "kindLabel")}
            <select value={kind} onChange={(event) => setKind(event.target.value as RationaleKind)}>
              <option value="lab">{t(language, "kindLab")}</option>
              <option value="radiology">{t(language, "kindScan")}</option>
              <option value="indent_drug">{t(language, "kindDrug")}</option>
              <option value="specialist">{t(language, "kindSpecialist")}</option>
            </select>
          </label>
          {kind === "lab" ? (
            <>
              <label>
                {t(language, "testLabel")}
                <select value={testCode} onChange={(event) => setTestCode(event.target.value)}>
                  {GLOSSARY.map((entry) => (
                    <option key={entry.code} value={entry.code}>
                      {entry.label[language]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t(language, "valueLabel")}
                <input value={valueText} onChange={(event) => setValueText(event.target.value)} />
              </label>
              <label>
                {t(language, "rangeLabel")}
                <input value={range} onChange={(event) => setRange(event.target.value)} />
              </label>
            </>
          ) : null}
          <label>
            {t(language, "verbatimLabel")}
            <textarea value={verbatim} onChange={(event) => setVerbatim(event.target.value)} rows={3} />
          </label>
          <label className="choice">
            <input type="checkbox" checked={typed} onChange={(event) => setTyped(event.target.checked)} />
            <span>{t(language, "confirmTyped")}</span>
          </label>
          {reportError ? <p role="alert">{reportError}</p> : null}
          <button type="button" className="btn primary" onClick={saveReport}>
            {t(language, "saveItem")}
          </button>
        </section>
      ) : null}
      <section>
        <h2>{t(language, "bedsideTitle")}</h2>
        <div className="action-grid">
          <button type="button" className="btn" onClick={() => bedside("same")}>
            {t(language, "bedsideSame")}
          </button>
          <button type="button" className="btn" onClick={() => bedside("worry")}>
            {t(language, "bedsideWorry")}
          </button>
          <button type="button" className="btn" onClick={() => bedside("sudden")}>
            {t(language, "bedsideSudden")}
          </button>
        </div>
      </section>
      <button type="button" className="btn primary sticky" onClick={onOpenQuestions}>
        {t(language, "viewLedger")}
      </button>
    </main>
  );
}

function DraftCard({
  draft,
  language,
  onPin,
}: {
  draft: DraftCommitment;
  language: Language;
  onPin: (draft: DraftCommitment, action: string, when: string, missing: boolean, role: SpeakerRole) => void;
}) {
  const [action, setAction] = useState(draft.promisedAction);
  const [when, setWhen] = useState(draft.promisedByWhen ?? "");
  const [missing, setMissing] = useState(draft.timelineStatus === "MISSING_TIMELINE");
  const [role, setRole] = useState<SpeakerRole>("duty_doctor");
  const roles: Array<[SpeakerRole, CopyKey]> = [
    ["duty_doctor", "roleDuty"],
    ["senior_consultant", "roleSenior"],
    ["nurse", "roleNurse"],
    ["unknown", "roleUnknown"],
  ];

  return (
    <div className="card">
      <label>
        {t(language, "actionLabel")}
        <input value={action} onChange={(event) => setAction(event.target.value)} />
      </label>
      <label>
        {t(language, "speakerLabel")}
        <select value={role} onChange={(event) => setRole(event.target.value as SpeakerRole)}>
          {roles.map(([value, key]) => (
            <option key={value} value={value}>
              {t(language, key)}
            </option>
          ))}
        </select>
      </label>
      <label className="choice">
        <input type="checkbox" checked={missing} onChange={(event) => setMissing(event.target.checked)} />
        <span>{t(language, "noTime")}</span>
      </label>
      {missing ? null : (
        <label>
          {t(language, "whenLabel")}
          <input value={when} onChange={(event) => setWhen(event.target.value)} />
        </label>
      )}
      <button type="button" className="btn primary" onClick={() => onPin(draft, action, when, missing, role)}>
        {t(language, "pinPromise")}
      </button>
    </div>
  );
}
