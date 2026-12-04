import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { DEFAULT_PROFIL, type Profil } from '@/lib/profile';
import type { TagesversVerlauf } from '@/lib/recommend';

const STORAGE_KEY = 'bibelapp:state:v1';

export interface Favorit {
  key: string;
  gespeichertAm: string;
}

export interface LastRead {
  buchId: string;
  kapitel: number;
  vers?: number;
}

export interface PersistedState {
  onboardingDone: boolean;
  profil: Profil;
  favoriten: Favorit[];
  verlauf: TagesversVerlauf;
  lastRead: LastRead | null;
  notificationsEnabled: boolean;
}

export const INITIAL_STATE: PersistedState = {
  onboardingDone: false,
  profil: DEFAULT_PROFIL,
  favoriten: [],
  verlauf: {},
  lastRead: null,
  notificationsEnabled: true,
};

interface AppStateValue extends PersistedState {
  loaded: boolean;
  favoritenKeys: string[];
  isFavorit: (key: string) => boolean;
  toggleFavorit: (key: string) => void;
  completeOnboarding: (profil: Profil) => void;
  setProfil: (profil: Profil) => void;
  setVerlauf: (v: TagesversVerlauf) => void;
  setLastRead: (r: LastRead) => void;
  setNotificationsEnabled: (on: boolean) => void;
  resetAll: () => void;
}

const Ctx = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(INITIAL_STATE);
  const [loaded, setLoaded] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState({ ...INITIAL_STATE, ...parsed, profil: { ...DEFAULT_PROFIL, ...parsed.profil } });
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  // Speichern (leicht verzögert, damit z. B. Scroll-Positionen nicht dauernd schreiben)
  useEffect(() => {
    if (!loaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }, 300);
  }, [state, loaded]);

  const update = useCallback((patch: Partial<PersistedState> | ((s: PersistedState) => Partial<PersistedState>)) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  }, []);

  const favoritenKeys = useMemo(() => state.favoriten.map((f) => f.key), [state.favoriten]);
  const favSet = useMemo(() => new Set(favoritenKeys), [favoritenKeys]);

  const value = useMemo<AppStateValue>(
    () => ({
      ...state,
      loaded,
      favoritenKeys,
      isFavorit: (key) => favSet.has(key),
      toggleFavorit: (key) =>
        update((s) => ({
          favoriten: s.favoriten.some((f) => f.key === key)
            ? s.favoriten.filter((f) => f.key !== key)
            : [{ key, gespeichertAm: new Date().toISOString() }, ...s.favoriten],
        })),
      completeOnboarding: (profil) => update({ profil, onboardingDone: true }),
      setProfil: (profil) => update({ profil }),
      setVerlauf: (verlauf) => update({ verlauf }),
      setLastRead: (lastRead) => update({ lastRead }),
      setNotificationsEnabled: (notificationsEnabled) => update({ notificationsEnabled }),
      resetAll: () => setState(INITIAL_STATE),
    }),
    [state, loaded, favoritenKeys, favSet, update],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppStateValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState außerhalb von AppStateProvider');
  return v;
}
