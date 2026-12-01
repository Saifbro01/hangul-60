import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card, useToast } from '../components/ui';

// login: email + password.
// signup: email + password. With email confirmation off, the student is signed in at once.
// forgot: sends a reset link by email (the default Supabase email template contains only a link).
// reset: the new-password form, opened from the link in the reset email.
type Mode = 'login' | 'signup' | 'forgot' | 'reset';

const COPY: Record<Mode, { title: string; submit: string }> = {
  login: { title: 'Welcome back', submit: 'Log in' },
  signup: { title: 'Create your account', submit: 'Sign up' },
  forgot: { title: 'Reset your password', submit: 'Send reset link' },
  reset: { title: 'Choose a new password', submit: 'Save password' },
};

export default function AuthPage({ mode }: { mode: Mode }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const { show } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (auth.user && mode !== 'reset' && !sentTo) return <Navigate to="/dashboard" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const mail = email.trim();

    if (mode === 'login') {
      setBusy(true);
      const err = await auth.signIn(mail, password);
      setBusy(false);
      if (err) {
        setError(err);
        return;
      }
      show('Welcome back!', 'success');
      navigate('/dashboard', { replace: true });
      return;
    }

    if (mode === 'signup') {
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      setBusy(true);
      const res = await auth.signUp(mail, password, name.trim());
      setBusy(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.signedIn) {
        show('Your account is ready. Welcome!', 'success');
        navigate('/dashboard', { replace: true });
        return;
      }
      // Email confirmation is on: the student must open the link first.
      setSentTo(mail);
      return;
    }

    if (mode === 'forgot') {
      setBusy(true);
      const err = await auth.sendReset(mail);
      setBusy(false);
      if (err) {
        setError(err);
        return;
      }
      setSentTo(mail);
      return;
    }

    // reset: set the new password for the signed-in recovery session.
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    const err = await auth.setNewPassword(password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    show('Your password has been updated.', 'success');
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-ink px-4 py-10">
      <div className="page-in w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2 font-extrabold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-electric">
            <Sparkles size={18} />
          </span>
          HANGUL 60
        </Link>

        <Card>
          {!auth.configured && (
            <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
              <p className="font-semibold">Cloud accounts are not connected yet.</p>
              <p className="mt-1 text-amber-200/80">
                Add your Supabase keys as described in the README. Until then you can study as a guest; progress is saved
                on this device.
              </p>
              <Link to="/dashboard" className="mt-3 inline-block font-semibold text-white underline">
                Continue as guest
              </Link>
            </div>
          )}

          {sentTo ? (
            <div className="space-y-3 text-center">
              <h1 className="text-xl font-bold">Check your email</h1>
              <p className="text-sm text-slate-400">
                {mode === 'forgot'
                  ? `We sent a password reset link to ${sentTo}. Open it on this device to choose a new password.`
                  : `We sent a verification link to ${sentTo}. Open it to activate your account, then log in.`}
              </p>
              <Link to="/login" className="inline-block text-sm text-electric hover:underline">
                Back to log in
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <h1 className="text-xl font-bold">{COPY[mode].title}</h1>

              {mode === 'signup' && <Field label="Full name" value={name} onChange={setName} autoComplete="name" />}
              {(mode === 'login' || mode === 'signup' || mode === 'forgot') && (
                <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" required />
              )}
              {(mode === 'login' || mode === 'signup' || mode === 'reset') && (
                <Field
                  label={mode === 'reset' ? 'New password' : 'Password'}
                  type="password"
                  value={password}
                  onChange={setPassword}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  hint={mode === 'signup' || mode === 'reset' ? 'At least 8 characters.' : undefined}
                />
              )}

              {error && (
                <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={busy || !auth.configured}>
                {busy ? 'Please wait…' : COPY[mode].submit}
              </Button>

              <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-400">
                {mode === 'login' && (
                  <>
                    <Link to="/forgot" className="hover:text-white">Forgot password?</Link>
                    <Link to="/signup" className="hover:text-white">Create account</Link>
                  </>
                )}
                {mode === 'signup' && <Link to="/login" className="hover:text-white">I already have an account</Link>}
                {mode === 'forgot' && <Link to="/login" className="hover:text-white">Back to log in</Link>}
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  required,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="text-slate-300">{label}</span>
      <input
        className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink px-4 py-2.5 text-slate-100 outline-none focus:border-accent focus:ring-2 focus:ring-accent/40"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required={required}
      />
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}
