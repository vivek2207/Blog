import { useState, type FormEvent } from "react";
import { buildSampleStay } from "../domain/sampleStay";
import { setProfile } from "../domain/reduce";
import type { AdmissionCategory, AgeBand, Gender, Language } from "../domain/types";
import { t } from "../i18n";
import { useStore } from "../storage/store";

export function QuickStart({
  language,
  onLanguage,
}: {
  language: Language;
  onLanguage: (language: Language) => void;
}) {
  const { state, update } = useStore();
  const [ageBand, setAgeBand] = useState<AgeBand>("40-59");
  const [gender, setGender] = useState<Gender>("prefer_not");
  const [category, setCategory] = useState<AdmissionCategory>("other");
  const [sample, setSample] = useState(state.enrollment?.icuStatus === "researching");

  function submit(event: FormEvent) {
    event.preventDefault();
    const chosen = language;
    update((current) => {
      if (sample) {
        const demo = buildSampleStay(new Date());
        return {
          ...demo,
          enrollment: current.enrollment,
          theme: current.theme,
          profile: demo.profile
            ? { ...demo.profile, language: chosen, ageBand, gender, admissionCategory: category }
            : demo.profile,
        };
      }
      return setProfile(current, {
        ageBand,
        gender,
        admissionCategory: category,
        language: chosen,
        sample: false,
        dayOne: new Date().toISOString(),
      });
    });
    onLanguage(chosen);
  }

  return (
    <main className="sheet" id="main">
      <h1>{t(language, "setupTitle")}</h1>
      <p className="hint">{t(language, "consentSummary")}</p>
      {state.enrollment?.icuStatus === "over_48h" ? <p className="note">{t(language, "over48")}</p> : null}
      <form onSubmit={submit}>
        <label>
          {t(language, "ageLabel")}
          <select value={ageBand} onChange={(event) => setAgeBand(event.target.value as AgeBand)}>
            {(["0-17", "18-39", "40-59", "60-74", "75+"] as const).map((band) => (
              <option key={band} value={band}>
                {band}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(language, "genderLabel")}
          <select value={gender} onChange={(event) => setGender(event.target.value as Gender)}>
            <option value="female">{t(language, "genderFemale")}</option>
            <option value="male">{t(language, "genderMale")}</option>
            <option value="other">{t(language, "genderOther")}</option>
            <option value="prefer_not">{t(language, "genderSkip")}</option>
          </select>
        </label>
        <label>
          {t(language, "categoryLabel")}
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as AdmissionCategory)}
          >
            <option value="after_surgery">{t(language, "catSurgery")}</option>
            <option value="infection">{t(language, "catInfection")}</option>
            <option value="kidney_liver">{t(language, "catKidney")}</option>
            <option value="heart_lung">{t(language, "catHeart")}</option>
            <option value="other">{t(language, "catOther")}</option>
          </select>
        </label>
        <label>
          {t(language, "languageLabel")}
          <select value={language} onChange={(event) => onLanguage(event.target.value as Language)}>
            <option value="en">{t(language, "langEn")}</option>
            <option value="hi">{t(language, "langHi")}</option>
            <option value="hinglish">{t(language, "langHinglish")}</option>
          </select>
        </label>
        {state.enrollment?.icuStatus === "researching" ? (
          <label className="choice">
            <input type="checkbox" checked={sample} onChange={(event) => setSample(event.target.checked)} />
            <span>{t(language, "sampleToggle")}</span>
          </label>
        ) : null}
        <button type="submit" className="btn primary">
          {t(language, "startDay")}
        </button>
      </form>
    </main>
  );
}
