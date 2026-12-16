"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { initialState, type HubState } from "@/lib/hub";
import { CheckIcon } from "@/components/Icons";

type Ctx = {
  state: HubState;
  /** Replace one slice of the hub state, optionally confirming with a toast. */
  set: <K extends keyof HubState>(key: K, value: HubState[K] | ((v: HubState[K]) => HubState[K]), toast?: string) => void;
  toast: (text: string) => void;
};
const HubCtx = createContext<Ctx | null>(null);

/** Lives in the hub layout, so edits survive moving between pages (until a refresh). */
export function HubProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<HubState>(initialState);
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const toast = useCallback((text: string) => {
    setMsg(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 3200);
  }, []);
  const set = useCallback<Ctx["set"]>((key, value, text) => {
    setState((s) => ({ ...s, [key]: typeof value === "function" ? value(s[key]) : value }));
    if (text) toast(text);
  }, [toast]);

  return (
    <HubCtx.Provider value={{ state, set, toast }}>
      {children}
      <div className="toast-wrap" role="status">{msg && <div className="toast"><CheckIcon /> {msg}</div>}</div>
    </HubCtx.Provider>
  );
}

export function useHub() {
  const ctx = useContext(HubCtx);
  if (!ctx) throw new Error("useHub must be used inside HubProvider");
  return ctx;
}

/** Local draft of one slice: edit freely, then save or discard. Pair with <SaveBar>. */
export function useDraft<K extends keyof HubState>(key: K) {
  const { state, set } = useHub();
  const [draft, setDraft] = useState<HubState[K]>(state[key]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(state[key]);
  return {
    draft, setDraft, dirty,
    patch: (p: Partial<HubState[K]>) => setDraft((d) => ({ ...d, ...p })),
    save: () => set(key, draft, "Changes saved"),
    reset: () => setDraft(state[key]),
  };
}
