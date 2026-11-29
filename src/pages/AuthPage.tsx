import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card, useToast } from '../components/ui';

// Modes: login, signup and forgot use a 6-digit email code (no link to click).
// 'reset' is kept only for old reset links that were already sent.
type Mode = 'login' | 'signup' | 'forgot' | 'reset';
// form → (signup/forgot) code → newpass (forgot only). 'reset' starts at newpass.
type Step = 'form' | 'code' | 'newpass';

const COPY: Record<Mode, { title: string; submit: string }> = {
  login: { title: 'Welcome back', submit: 'Log in' },
  signup: { title: 'Create your account', submit: 'Send code' },
  forgot: { title: 'Reset your password', submit: 'Send code' },
  reset: { title: 'Choose a new password', submit: 'Save password' },
};

const CODE_PATTERN = /^\d{4,10}$/;

export default function AuthPage({ mode }: { mode: Mode }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const { show } = useToast();
  const [step, setStep] = useState<Step>(mode === 'reset' ? 'newpass' : 'form');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Signed-in users go to the dashboard, except while a code or new password is being completed.
  if (auth.user && mode !== 'reset' && step === 'form') return <Navigate to="/dashboard" replace />;

  const run = async (fn: () => Promise<string | null>): Promise<string | null> => {
    setError(null);
    setBusy(true);
    const err = await fn();
    setBusy(false);
    return err;
  };

  // Step 1: email and password (login), or email (signup and forgot) to get a code.
  const onForm = async (e: FormEvent) => {
    e.preventDefault();
    const mail = email.trim();

    if (mode === 'login') {
      const err = await run(() => auth.signIn(mail, password));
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
      const err = await run(() => auth.signUp(mail, password, name.trim()));
      if (err) {
        setError(err);
        return;
      }
      setStep('code');
      show('We sent a 6-digit code to your email.', 'info');
      return;
    }

    if (mode === 'forgot') {
      const err = await run(() => auth.sendReset(mail));
      if (err) {
        setError(err);
        return;
      }
      setStep('code');
      show('We sent a 6-digit code to your email.', 'info');
    }
  };

  // Step 2: the code from the email. Signup verifies the account; forgot opens the new-password step.
  const onCode = async (e: FormEvent) => {
    e.preventDefault();
    const digits = code.trim();
    if (!CODE_PATTERN.test(digits)) {
      setError('Enter the code from your email.');
      return;
    }

    if (mode === 'signup') {
      const err = await run(() => auth.verifySignupCode(email.trim(), digits));
      if (err) {
        setError(err);
        return;
      }
      show('Your account is verified. Welcome!', 'success');
      navigate('/dashboard', { replace: true });
      return;
    }

    const err = await run(() => auth.verifyResetCode(email.trim(), digits));
    if (err) {
      setError(err);
      return;
    }
    setPassword('');
    setStep('newpass');
    show('Code accepted. Choose a new password.', 'success');
  };

  // Step 3: set the new password (after a reset code, or from an old reset link).
  const onNewPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    const err = await run(() => auth.setNewPassword(password));
    if (err) {
      setError(err);
      return;
    }
    show('Your password has been updated.', 'success');
    navigate('/dashboard', { replace: true });
  };

  const resend = async () => {
    const mail = email.trim();
    const err = await run(() => (mode === 'signup' ? auth.resendSignupCode(mail) : auth.sendReset(mail)));
    if (err) setError(err);
    else show('A new code has been sent.', 'success');
  };

  const onSubmit = step === 'code' ? onCode : step === 'newpass' ? onNewPassword : onForm;

  const heading =
    step === 'code' ? 'Enter your code' : step === 'newpass' ? COPY.reset.title : COPY[mode].title;
  const submitLabel =
    step === 'code' ? 'Verify code' : step === 'newpass' ? COPY.reset.submit : COPY[mode].submit;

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

          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <h1 className="text-xl font-bold">{heading}</h1>

            {step === 'code' && (
              <p className="text-sm text-slate-400">
                We sent a 6-digit code to <span className="text-slate-200">{email.trim()}</span>. Type it below. It may take
                a minute, and it may be in your spam folder.
              </p>
            )}

            {step === 'form' && mode === 'signup' && (
              <Field label="Full name" value={name} onChange={setName} autoComplete="name" />
            )}
            {step === 'form' && (mode === 'login' || mode === 'signup' || mode === 'forgot') && (
              <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" required />
            )}
            {step === 'form' && (mode === 'login' || mode === 'signup') && (
              <Field
                label="Password"
                type="password"
                value={password}
                onChange={setPassword}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                hint={mode === 'signup' ? 'At least 8 characters.' : undefined}
              />
            )}
            {step === 'code' && (
              <Field
                label="6-digit code"
                value={code}
                onChange={setCode}
                autoComplete="one-time-code"
                inputMode="numeric"
                required
              />
            )}
            {step === 'newpass' && (
              <Field
                label="New password"
                type="password"
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                required
                hint="At least 8 characters."
              />
            )}

            {error && (
              <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={busy || !auth.configured}>
              {busy ? 'Please wait…' : submitLabel}
            </Button>

            <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-400">
              {step === 'form' && mode === 'login' && (
                <>
                  <Link to="/forgot" className="hover:text-white">Forgot password?</Link>
                  <Link to="/signup" className="hover:text-white">Create account</Link>
                </>
              )}
              {step === 'form' && mode === 'signup' && (
                <Link to="/login" className="hover:text-white">I already have an account</Link>
              )}
              {step === 'form' && mode === 'forgot' && (
                <Link to="/login" className="hover:text-white">Back to log in</Link>
              )}
              {step === 'code' && (
                <>
                  <button type="button" onClick={resend} disabled={busy} className="hover:text-white disabled:opacity-50">
                    Didn’t get it? Send a new code
                  </button>
                  <button type="button" onClick={() => setStep('form')} className="hover:text-white">
                    Use a different email
                  </button>
                </>
              )}
            </div>
          </form>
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
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
  inputMode?: 'numeric' | 'text' | 'email';
}) {
  return (
    <label className="block text-sm">
      <span className="text-slate-300">{label}</span>
      <input
        className="mt-1.5 w-full rounded-xl border border-white/10 bg-ink px-4 py-2.5 text-slate-100 outline-none focus:border-accent focus:ring-2 focus:ring-accent/40"
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required={required}
      />
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}
