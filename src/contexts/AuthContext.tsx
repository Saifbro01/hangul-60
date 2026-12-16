import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { parseAvatarValue } from '../lib/avatar';
import { GOOGLE_OAUTH_PENDING_KEY, friendlyGoogleError, googleRedirectUrl } from '../lib/googleAuth';

interface AuthValue {
  configured: boolean;
  user: User | null;
  session: Session | null;
  loading: boolean;
  recovering: boolean; // true after a password-reset link was opened
  fullName: string;
  avatarUrl: string;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null; signedIn: boolean }>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signInWithGoogle: () => Promise<string | null>;
  signOut: () => Promise<void>;
  sendReset: (email: string) => Promise<string | null>;
  setNewPassword: (password: string) => Promise<string | null>;
  updateName: (fullName: string) => Promise<string | null>;
  updateAvatar: (avatarUrl: string | null) => Promise<string | null>;
}

const AuthContext = createContext<AuthValue | null>(null);

// Where email links send the student back to. Must be listed in Supabase → Authentication → URL Configuration.
function appUrl(): string {
  return window.location.origin + window.location.pathname;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [recovering, setRecovering] = useState(false);
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      if (event === 'SIGNED_OUT') setRecovering(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Load the display name and avatar from the profile row (protected by RLS: own row only).
  useEffect(() => {
    const uid = session?.user.id;
    if (!supabase || !uid) {
      setFullName('');
      setAvatarUrl('');
      return;
    }
    supabase
      .from('profiles')
      .select('full_name, avatar_url')
      .eq('id', uid)
      .maybeSingle()
      .then(({ data }) => {
        setFullName(data?.full_name || (session?.user.user_metadata?.full_name as string) || (session?.user.user_metadata?.name as string) || '');
        setAvatarUrl(data?.avatar_url ?? '');
      });
  }, [session?.user.id, session?.user.user_metadata]);

  const value: AuthValue = {
    configured: isSupabaseConfigured,
    user: session?.user ?? null,
    session,
    loading,
    recovering,
    fullName,
    avatarUrl,

    async signUp(email, password, name) {
      if (!supabase) return { error: 'Cloud sign-up is not configured yet.', signedIn: false };
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name }, emailRedirectTo: appUrl() },
      });
      if (error) return { error: error.message, signedIn: false };
      // With email confirmation off, Supabase returns a session straight away.
      return { error: null, signedIn: !!data.session };
    },

    async signIn(email, password) {
      if (!supabase) return 'Cloud sign-in is not configured yet.';
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return error ? error.message : null;
    },

    async signInWithGoogle() {
      if (!supabase) return 'Cloud sign-in is not configured yet.';
      // Remember the trip so App can send the student to the dashboard when
      // Google sends them back to the plain site URL (HashRouter-safe).
      try {
        localStorage.setItem(GOOGLE_OAUTH_PENDING_KEY, 'google');
      } catch {
        /* storage unavailable: sign-in still works, lands on the home page */
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: googleRedirectUrl(window.location.origin, window.location.pathname) },
      });
      if (error) {
        try {
          localStorage.removeItem(GOOGLE_OAUTH_PENDING_KEY);
        } catch {
          /* ignore */
        }
        return friendlyGoogleError(error.message);
      }
      return null; // browser is navigating to Google
    },

    async signOut() {
      await supabase?.auth.signOut();
    },

    async sendReset(email) {
      if (!supabase) return 'Cloud accounts are not configured yet.';
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: appUrl() });
      return error ? error.message : null;
    },

    async setNewPassword(password) {
      if (!supabase) return 'Cloud accounts are not configured yet.';
      const { error } = await supabase.auth.updateUser({ password });
      if (!error) setRecovering(false);
      return error ? error.message : null;
    },

    async updateName(name) {
      if (!supabase || !session?.user) return 'You must be signed in.';
      const trimmed = name.trim().slice(0, 80);
      const { error } = await supabase.from('profiles').update({ full_name: trimmed }).eq('id', session.user.id);
      if (error) return error.message;
      setFullName(trimmed);
      return null;
    },

    async updateAvatar(value) {
      if (!supabase || !session?.user) return 'You must be signed in.';
      const next = (value ?? '').trim();
      if (next && !parseAvatarValue(next)) return 'That avatar is not available.';
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: next || null })
        .eq('id', session.user.id);
      if (error) return error.message;
      setAvatarUrl(next);
      return null;
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
