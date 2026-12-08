import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  apiEnabled as cloudEnabled,
  loadSession,
  login as apiLogin,
  me as apiMe,
  register as apiRegister,
  saveSession,
  type ApiRole,
  type ApiUser,
  type AuthSession,
} from '../api';

const DEMO_KEY = 'salonpulse:demo-mode';
const JUST_REGISTERED_KEY = 'salonpulse:just-registered';

export const demoUser: ApiUser = {
  id: 'demo-owner',
  name: 'Jordan Lee',
  email: 'jordan@salonpulse.demo',
  role: 'owner',
  salonId: 'demo-soho',
  salonName: 'SalonPulse SoHo',
  clientId: null,
};

type AuthContextValue = {
  apiEnabled: boolean;
  loading: boolean;
  session: AuthSession | null;
  user: ApiUser | null;
  role: ApiRole | null;
  isDemo: boolean;
  signIn: (email: string, password: string) => Promise<ApiUser>;
  signUp: (input: {
    salonName: string;
    name: string;
    email: string;
    password: string;
  }) => Promise<ApiUser>;
  signOut: () => void;
  enterDemo: () => void;
  refreshSession: () => Promise<void>;
  justRegistered: boolean;
  clearJustRegistered: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function initialDemo(): boolean {
  if (!cloudEnabled) return true;
  try {
    return sessionStorage.getItem(DEMO_KEY) === '1';
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    cloudEnabled ? loadSession() : null,
  );
  const [isDemo, setIsDemo] = useState(initialDemo);
  const [loading, setLoading] = useState(Boolean(cloudEnabled && loadSession()));
  const [justRegistered, setJustRegistered] = useState(false);

  useEffect(() => {
    if (!cloudEnabled || !session) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const fresh = await apiMe(session);
        if (cancelled) return;
        saveSession(fresh);
        setSession(fresh);
      } catch {
        if (cancelled) return;
        saveSession(null);
        setSession(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // Verify once on load; token changes through the auth actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applySession = useCallback((next: AuthSession) => {
    saveSession(next);
    setSession(next);
    setIsDemo(false);
    try {
      sessionStorage.removeItem(DEMO_KEY);
    } catch {
      // ignore
    }
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const next = await apiLogin({ email, password });
      applySession(next);
      setJustRegistered(false);
      return next.user;
    },
    [applySession],
  );

  const signUp = useCallback(
    async (input: { salonName: string; name: string; email: string; password: string }) => {
      const next = await apiRegister(input);
      applySession(next);
      setJustRegistered(true);
      try {
        sessionStorage.setItem(JUST_REGISTERED_KEY, '1');
      } catch {
        // ignore
      }
      return next.user;
    },
    [applySession],
  );

  const signOut = useCallback(() => {
    saveSession(null);
    setSession(null);
    setIsDemo(false);
    setJustRegistered(false);
    try {
      sessionStorage.removeItem(DEMO_KEY);
      sessionStorage.removeItem(JUST_REGISTERED_KEY);
    } catch {
      // ignore
    }
  }, []);

  const enterDemo = useCallback(() => {
    saveSession(null);
    setSession(null);
    setIsDemo(true);
    try {
      sessionStorage.setItem(DEMO_KEY, '1');
    } catch {
      // ignore
    }
  }, []);

  const refreshSession = useCallback(async () => {
    if (!session) return;
    const fresh = await apiMe(session);
    saveSession(fresh);
    setSession(fresh);
  }, [session]);

  const clearJustRegistered = useCallback(() => {
    setJustRegistered(false);
    try {
      sessionStorage.removeItem(JUST_REGISTERED_KEY);
    } catch {
      // ignore
    }
  }, []);

  const user = isDemo ? demoUser : session?.user ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      apiEnabled: cloudEnabled,
      loading,
      session,
      user,
      role: user?.role ?? null,
      isDemo,
      signIn,
      signUp,
      signOut,
      enterDemo,
      refreshSession,
      justRegistered,
      clearJustRegistered,
    }),
    [
      loading,
      session,
      user,
      isDemo,
      signIn,
      signUp,
      signOut,
      enterDemo,
      refreshSession,
      justRegistered,
      clearJustRegistered,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
