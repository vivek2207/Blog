import { useState, type FormEvent } from "react";
import { normalizeIndianMobile } from "../domain/phone";
import { enroll } from "../domain/reduce";
import type { IcuStatus, Language } from "../domain/types";
import { t } from "../i18n";
import { useStore } from "../storage/store";

const RIGHTS_URL = "http://clinicalestablishments.mohfw.gov.in/en/charter-of-patient-rights";

export function Signup({
  language,
  onLanguage,
  onLegal,
}: {
  language: Language;
  onLanguage: (language: Language) => void;
  onLegal: (which: "privacy" | "terms") => void;
}) {
  const { update } = useStore();
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<IcuStatus | "">("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; status?: string; consent?: string }>({});

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    const normalized = normalizeIndianMobile(phone);
    if (!normalized) next.phone = t(language, "phoneError");
    if (!status) next.status = t(language, "statusError");
    if (!consent) next.consent = t(language, "consentError");
    setErrors(next);
    if (Object.keys(next).length > 0 || !normalized || !status) return;
    update((current) =>
      enroll(current, { phoneLocal: normalized, icuStatus: status, at: new Date().toISOString() }),
    );
  }

  return (
    <main className="sheet signup" id="main">
      <p className="eyebrow">{t(language, "eyebrow")}</p>
      <h1>{t(language, "headline")}</h1>
      <p className="lede">{t(language, "subhead")}</p>
      <div className="lang-row" role="group" aria-label={t(language, "languageLabel")}>
        {(["en", "hi", "hinglish"] as const).map((code) => (
          <button
            key={code}
            type="button"
            className={code === language ? "chip on" : "chip"}
            aria-pressed={code === language}
            onClick={() => onLanguage(code)}
          >
            {t(language, code === "en" ? "langEn" : code === "hi" ? "langHi" : "langHinglish")}
          </button>
        ))}
      </div>
      <ul className="benefits">
        <li>
          <strong>{t(language, "benefit1Title")}</strong>
          <span>{t(language, "benefit1")}</span>
        </li>
        <li>
          <strong>{t(language, "benefit2Title")}</strong>
          <span>{t(language, "benefit2")}</span>
        </li>
        <li>
          <strong>{t(language, "benefit3Title")}</strong>
          <span>{t(language, "benefit3")}</span>
        </li>
      </ul>
      <aside className="boundary">{t(language, "neverDoes")}</aside>
      <form onSubmit={submit} noValidate>
        <label>
          {t(language, "phoneLabel")}
          <input
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <span className="hint">{t(language, "phoneHint")}</span>
        </label>
        {errors.phone ? <p role="alert">{errors.phone}</p> : null}
        <fieldset>
          <legend>{t(language, "statusLabel")}</legend>
          {(
            [
              ["within_48h", "status48"],
              ["over_48h", "statusOver"],
              ["researching", "statusNo"],
            ] as const
          ).map(([value, key]) => (
            <label key={value} className="choice">
              <input
                type="radio"
                name="icu-status"
                value={value}
                checked={status === value}
                onChange={() => setStatus(value)}
              />
              <span>{t(language, key)}</span>
            </label>
          ))}
        </fieldset>
        {errors.status ? <p role="alert">{errors.status}</p> : null}
        <label className="choice">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          <span>{t(language, "consent")}</span>
        </label>
        {errors.consent ? <p role="alert">{errors.consent}</p> : null}
        <button type="submit" className="btn primary">
          {t(language, "cta")}
        </button>
        <p className="hint">{t(language, "micro")}</p>
      </form>
      <footer className="legal-foot">
        <button type="button" className="text-btn" onClick={() => onLegal("privacy")}>
          {t(language, "privacyLink")}
        </button>
        <button type="button" className="text-btn" onClick={() => onLegal("terms")}>
          {t(language, "termsLink")}
        </button>
        <p>{t(language, "aiDisclosure")}</p>
        <p>{t(language, "grievance")}</p>
        <p>{t(language, "noSale")}</p>
        <p>
          <a href={RIGHTS_URL} rel="noreferrer">
            {t(language, "rightsSource")}
          </a>
        </p>
      </footer>
    </main>
  );
}
