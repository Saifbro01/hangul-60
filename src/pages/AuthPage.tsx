import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card, useToast } from '../components/ui';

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
  const [sent, setSent] = useState<string | null>(null);

  if (auth.user && mode !== 'reset' && !sent) return <Navigate to="/dashboard" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    let err: string | null = null;

    if (mode === 'login') err = await auth.signIn(email.trim(), password);
    if (mode === 'signup') {
      if (password.length < 8) err = 'Password must be at least 8 characters.';
      else err = await auth.signUp(email.trim(), password, name.trim());
      if (!err) {
        setSent(email.trim());
        setBusy(false);
        return;
      }
    }
    if (mode === 'forgot') {
      err = await auth.sendReset(email.trim());
      if (!err) {
        setSent(email.trim());
        setBusy(false);
        return;
      }
    }
    if (mode === 'reset') {
      if (password.length < 8) err = 'Password must be at least 8 characters.';
      else err = await auth.setNewPassword(password);
      if (!err) {
        show('Your password has been updated.', 'success');
        navigate('/dashboard', { replace: true });
      }
    }

    setBusy(false);
    if (err) setError(err);
    else if (mode === 'login') {
      show('Welcome back!', 'success');
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-ink px-4 py-10">
      <div className="w-full max-w-md">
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

          {sent ? (
            <div className="space-y-3 text-center">
              <h1 className="text-xl font-bold">Check your email</h1>
              <p className="text-sm text-slate-400">
                {mode === 'forgot'
                  ? `We sent a reset link to ${sent}.`
                  : `We sent a verification link to ${sent}. Open it to activate your account, then log in.`}
              </p>
              <Link to="/login" className="inline-block text-sm text-electric hover:underline">
                Back to log in
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <h1 className="text-xl font-bold">{COPY[mode].title}</h1>

              {mode === 'signup' && (
                <Field label="Full name" value={name} onChange={setName} autoComplete="name" />
              )}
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
                  hint={mode === 'signup' ? 'At least 8 characters.' : undefined}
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

              {(mode === 'login' || mode === 'signup') && (
                <>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="h-px flex-1 bg-white/10" />
                    or
                    <span className="h-px flex-1 bg-white/10" />
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full"
                    disabled={busy || !auth.configured}
                    onClick={async () => {
                      setError(null);
                      const err = await auth.signInWithGoogle();
                      if (err) setError(err);
                    }}
                  >
                    <span className="font-bold text-electric">G</span> Continue with Google
                  </Button>
                </>
              )}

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
