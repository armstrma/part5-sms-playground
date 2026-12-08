import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { SmsState, RoleId } from '../lib/types';
import { buildInitialState, loadState, saveState, personForRole, STORAGE_KEY } from '../lib/store';

interface Ctx {
  state: SmsState;
  /** apply a pure state transition (use helpers from lib/store so every change is audit-logged) */
  apply: (fn: (s: SmsState) => SmsState) => void;
  setRole: (r: RoleId) => void;
  reset: () => void;
  me: ReturnType<typeof personForRole>;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SmsState>(() => loadState());
  useEffect(() => saveState(state), [state]);
  const apply = useCallback((fn: (s: SmsState) => SmsState) => setState((s) => fn(s)), []);
  const setRole = useCallback((role: RoleId) => setState((s) => ({ ...s, role })), []);
  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(buildInitialState());
  }, []);
  const me = personForRole(state, state.role);
  const value = useMemo(() => ({ state, apply, setRole, reset, me }), [state, apply, setRole, reset, me]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSms(): Ctx {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useSms outside provider');
  return c;
}
