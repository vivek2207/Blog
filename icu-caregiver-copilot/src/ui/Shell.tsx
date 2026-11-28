import { useEffect, useRef, useState, type ReactNode } from "react";
import { logSafety, setLanguage, setTheme } from "../domain/reduce";
import type { Language } from "../domain/types";
import { t } from "../i18n";
import { useStore } from "../storage/store";

export type AppView = "capture" | "ledger" | "questions" | "more";

function nid(): string {
  return crypto.randomUUID();
}

export function Shell({
  language,
  onLanguage,
  view,
  onView,
  nurse,
  onNurse,
  onDismissNurse,
  onLegal,
  children,
}: {
  language: Language;
  onLanguage: (language: Language) => void;
  view: AppView;
  onView: (view: AppView) => void;
  nurse: boolean;
  onNurse: () => void;
  onDismissNurse: () => void;
  onLegal: (which: "privacy" | "terms") => void;
  children: ReactNode;
}) {
  const { state, update, wipe } = useStore();
  const [confirming, setConfirming] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
  }, [confirming]);

  function askNurse() {
    update((current) => logSafety(current, { id: nid(), now: new Date().toISOString(), kind: "nurse_now", note: "" }));
    onNurse();
  }

  const nav: Array<[AppView, "navCapture" | "navLedger" | "navQuestions" | "navMore"]> = [
    ["capture", "navCapture"],
    ["ledger", "navLedger"],
    ["questions", "navQuestions"],
    ["more", "navMore"],
  ];

  return (
    <div className="app-frame">
      <header className="topbar">
        <p className="brand">{t(language, "appName")}</p>
        <div className="top-actions">
          <label className="inline">
            <span className="sr-only">{t(language, "languageLabel")}</span>
            <select
              aria-label={t(language, "languageLabel")}
              value={language}
              onChange={(event) => {
                const next = event.target.value as Language;
                onLanguage(next);
                update((current) => setLanguage(current, next));
              }}
            >
              <option value="en">{t(language, "langEn")}</option>
              <option value="hi">{t(language, "langHi")}</option>
              <option value="hinglish">{t(language, "langHinglish")}</option>
            </select>
          </label>
          <label className="inline">
            <span className="sr-only">{t(language, "theme")}</span>
            <select
              aria-label={t(language, "theme")}
              value={state.theme}
              onChange={(event) =>
                update((current) => setTheme(current, event.target.value as "light" | "dark" | "system"))
              }
            >
              <option value="light">{t(language, "themeLight")}</option>
              <option value="dark">{t(language, "themeDark")}</option>
            </select>
          </label>
          <button type="button" className="text-btn" onClick={askNurse}>
            {t(language, "tellNurse")}
          </button>
          <button type="button" className="text-btn" onClick={() => setConfirming(true)}>
            {t(language, "stopDelete")}
          </button>
        </div>
      </header>
      {nurse ? (
        <div className="nurse" role="alert">
          <strong>{t(language, "tellNurse")}</strong>
          <p>{t(language, "nurseBody")}</p>
          <button type="button" className="btn" onClick={onDismissNurse}>
            {t(language, "dismiss")}
          </button>
        </div>
      ) : null}
      {children}
      <nav className="tabbar" aria-label={t(language, "appName")}>
        {nav.map(([id, key]) => (
          <button
            key={id}
            type="button"
            className={view === id ? "on" : ""}
            aria-current={view === id ? "page" : undefined}
            onClick={() => onView(id)}
          >
            {t(language, key)}
          </button>
        ))}
      </nav>
      <p className="disclosure">
        {t(language, "aiDisclosure")}{" "}
        <button type="button" className="text-btn" onClick={() => onLegal("privacy")}>
          {t(language, "privacyLink")}
        </button>
        <button type="button" className="text-btn" onClick={() => onLegal("terms")}>
          {t(language, "termsLink")}
        </button>
      </p>
      {confirming ? (
        <div
          className="modal-back"
          role="presentation"
          onKeyDown={(event) => {
            if (event.key === "Escape") setConfirming(false);
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <h2 id="delete-title">{t(language, "deleteTitle")}</h2>
            <p>{t(language, "deleteBody")}</p>
            <button
              ref={confirmRef}
              type="button"
              className="btn primary"
              onClick={() => {
                wipe();
                setConfirming(false);
              }}
            >
              {t(language, "deleteConfirm")}
            </button>
            <button type="button" className="btn" onClick={() => setConfirming(false)}>
              {t(language, "cancel")}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
