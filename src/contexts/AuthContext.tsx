import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AuthValue {
  configured: boolean;
  user: User | null;
  session: Session | null;
  loading: boolean;
  recovering: boolean; // true after a password-reset link was opened
  fullName: string;
  signUp: (email: string, password: string, fullName: string) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  sendReset: (email: string) => Promise<string | null>;
  verifySignupCode: (email: string, code: string) => Promise<string | null>;
  resendSignupCode: (email: string) => Promise<string | null>;
  verifyResetCode: (email: string, code: string) => Promise<string | null>;
  setNewPassword: (password: string) => Promise<string | null>;
  updateName: (fullName: string) => Promise<string | null>;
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

  // Load the display name from the profile row (protected by RLS: own row only).
  useEffect(() => {
    const uid = session?.user.id;
    if (!supabase || !uid) {
      setFullName('');
      return;
    }
    supabase
      .from('profiles')
      .select('full_name')
      .eq('id', uid)
      .maybeSingle()
      .then(({ data }) => setFullName(data?.full_name ?? (session?.user.user_metadata?.full_name as string) ?? ''));
  }, [session?.user.id, session?.user.user_metadata]);

  const value: AuthValue = {
    configured: isSupabaseConfigured,
    user: session?.user ?? null,
    session,
    loading,
    recovering,
    fullName,

    async signUp(email, password, name) {
      if (!supabase) return 'Cloud sign-up is not configured yet.';
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name }, emailRedirectTo: appUrl() },
      });
      return error ? error.message : null;
    },

    async signIn(email, password) {
      if (!supabase) return 'Cloud sign-in is not configured yet.';
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return error ? error.message : null;
    },

    async signOut() {
      await supabase?.auth.signOut();
    },

    async sendReset(email) {
      if (!supabase) return 'Cloud accounts are not configured yet.';
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: appUrl() });
      return error ? error.message : null;
    },

    // OTP flows: the student types the 6-digit code from the email. No link is clicked.
    async verifySignupCode(email, code) {
      if (!supabase) return 'Cloud accounts are not configured yet.';
      const { error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: 'signup' });
      return error ? error.message : null;
    },

    async resendSignupCode(email) {
      if (!supabase) return 'Cloud accounts are not configured yet.';
      const { error } = await supabase.auth.resend({ type: 'signup', email });
      return error ? error.message : null;
    },

    async verifyResetCode(email, code) {
      if (!supabase) return 'Cloud accounts are not configured yet.';
      const { error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: 'recovery' });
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
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
