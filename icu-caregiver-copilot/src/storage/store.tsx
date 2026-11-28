import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { emptyState, STORAGE_KEY, type AppState } from "../domain/types";

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.commitments)) return emptyState();
    return { ...emptyState(), ...parsed, version: 1 };
  } catch {
    return emptyState();
  }
}

interface StoreApi {
  state: AppState;
  update: (recipe: (current: AppState) => AppState) => void;
  wipe: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const api = useMemo<StoreApi>(
    () => ({
      state,
      update: (recipe) => setState((current) => recipe(current)),
      wipe: () => {
        localStorage.removeItem(STORAGE_KEY);
        setState(emptyState());
      },
    }),
    [state],
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreApi {
  const store = useContext(StoreContext);
  if (!store) throw new Error("Store missing");
  return store;
}
