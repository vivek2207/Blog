import { useEffect, useState } from "react";
import type { Language } from "./domain/types";
import { StoreProvider, useStore } from "./storage/store";
import { Capture } from "./ui/Capture";
import { Ledger } from "./ui/Ledger";
import { Legal } from "./ui/Legal";
import { More } from "./ui/More";
import { Questions } from "./ui/Questions";
import { QuickStart } from "./ui/QuickStart";
import { Shell, type AppView } from "./ui/Shell";
import { Signup } from "./ui/Signup";

type Surface = AppView | "signup" | "start" | "privacy" | "terms";

function AppInner() {
  const { state } = useStore();
  const [language, setLanguage] = useState<Language>(state.profile?.language ?? "en");
  const [view, setView] = useState<Surface>("signup");
  const [nurse, setNurse] = useState(false);

  useEffect(() => {
    if (state.profile?.language) setLanguage(state.profile.language);
  }, [state.profile?.language]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") {
      document.documentElement.dataset.theme = state.theme === "dark" ? "dark" : "light";
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const mode = state.theme === "system" ? (media.matches ? "dark" : "light") : state.theme;
      document.documentElement.dataset.theme = mode;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state.theme]);

  const appView: AppView =
    view === "ledger" || view === "questions" || view === "more" ? view : "capture";

  if (!state.enrollment && view !== "privacy" && view !== "terms") {
    return (
      <Signup
        language={language}
        onLanguage={setLanguage}
        onLegal={(which) => setView(which)}
      />
    );
  }

  if (view === "privacy" || view === "terms") {
    return (
      <Legal
        language={language}
        which={view}
        onBack={() => setView(state.profile ? "capture" : state.enrollment ? "start" : "signup")}
      />
    );
  }

  if (!state.profile) {
    return <QuickStart language={language} onLanguage={setLanguage} />;
  }

  return (
    <Shell
      language={language}
      onLanguage={setLanguage}
      view={appView}
      onView={(next) => setView(next)}
      nurse={nurse}
      onNurse={() => setNurse(true)}
      onDismissNurse={() => setNurse(false)}
      onLegal={(which) => setView(which)}
    >
      {appView === "capture" ? (
        <Capture language={language} onOpenQuestions={() => setView("questions")} onNurse={() => setNurse(true)} />
      ) : null}
      {appView === "ledger" ? <Ledger language={language} /> : null}
      {appView === "questions" ? <Questions language={language} onNurse={() => setNurse(true)} /> : null}
      {appView === "more" ? <More language={language} /> : null}
    </Shell>
  );
}

export function App() {
  return (
    <StoreProvider>
      <AppInner />
    </StoreProvider>
  );
}
