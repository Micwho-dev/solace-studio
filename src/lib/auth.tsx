import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { Profile, UserRole } from './types';

interface SignUpResult {
  error: string | null;
  requiresEmailConfirm: boolean;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isLoggedIn: boolean;
  loading: boolean;
  isAdmin: boolean;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: string | null; role?: UserRole }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signUp: (fullName: string, email: string, password: string) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchUserProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*, membership_plans(*)')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  return data as Profile | null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfileWithRetry = useCallback(
    async (userId: string, authUser?: User | null): Promise<Profile | null> => {
      try {
        let fetched = await fetchUserProfile(userId);
        // Allow brief moment for handle_new_user() trigger commit right after signup
        if (!fetched) {
          await new Promise((r) => setTimeout(r, 350));
          fetched = await fetchUserProfile(userId);
        }
        // Self-heal if an OAuth/existing auth user somehow has no profiles row yet
        if (!fetched && authUser?.email) {
          const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;
          const fallbackName =
            (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
            (typeof meta.name === 'string' && meta.name.trim()) ||
            authUser.email.split('@')[0] ||
            'New Member';

          await supabase.from('profiles').insert({
            id: authUser.id,
            full_name: fallbackName,
            email: authUser.email,
            role: 'user',
          });
          fetched = await fetchUserProfile(userId);
        }
        setProfile(fetched);
        return fetched;
      } catch {
        setProfile(null);
        return null;
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session: initialSession } }) => {
        if (!active) return;
        setSession(initialSession);
        if (initialSession?.user) {
          await loadProfileWithRetry(initialSession.user.id, initialSession.user);
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (nextSession?.user) {
        if (window.location.href.endsWith('#')) {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}`
          );
        }
        loadProfileWithRetry(nextSession.user.id, nextSession.user).finally(() => {
          if (active) setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfileWithRetry]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { error: error.message };
    }
    let role: UserRole | undefined;
    if (data.user) {
      const loaded = await loadProfileWithRetry(data.user.id, data.user);
      role = loaded?.role;
      if (!role) {
        const { data: roleRow } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();
        role = (roleRow as { role?: UserRole } | null)?.role;
      }
    }
    return { error: null, role };
  }, [loadProfileWithRetry]);

  const signUp = useCallback(
    async (fullName: string, email: string, password: string): Promise<SignUpResult> => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });
      if (error) {
        return { error: error.message, requiresEmailConfirm: false };
      }
      if (data.session && data.user) {
        await loadProfileWithRetry(data.user.id, data.user);
        return { error: null, requiresEmailConfirm: false };
      }
      return { error: null, requiresEmailConfirm: true };
    },
    [loadProfileWithRetry]
  );

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/login`,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });
    if (error) {
      const friendly = error.message.toLowerCase().includes('not enabled')
        ? 'Google sign-in is not enabled yet in Supabase (Authentication → Providers → Google).'
        : error.message;
      return { error: friendly };
    }
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user) {
      await loadProfileWithRetry(session.user.id, session.user);
    }
  }, [session, loadProfileWithRetry]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      isLoggedIn: Boolean(session?.user && profile),
      loading,
      isAdmin: profile?.role === 'admin',
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      refreshProfile,
    }),
    [session, profile, loading, signIn, signInWithGoogle, signUp, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
