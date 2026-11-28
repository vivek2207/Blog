import type { Language } from "../domain/types";
import { t } from "../i18n";

export function Legal({
  language,
  which,
  onBack,
}: {
  language: Language;
  which: "privacy" | "terms";
  onBack: () => void;
}) {
  return (
    <main className="sheet" id="main">
      <button type="button" className="text-btn" onClick={onBack}>
        {t(language, "back")}
      </button>
      <h1>{t(language, which === "privacy" ? "privacyTitle" : "termsTitle")}</h1>
      <p>{t(language, which === "privacy" ? "privacyBody" : "termsBody")}</p>
      <p>{t(language, "grievance")}</p>
    </main>
  );
}
