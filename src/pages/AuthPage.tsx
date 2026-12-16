import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, MailCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../components/ui';
import { REFERRAL_XP, storedReferralCode } from '../lib/referral';
import { OAUTH_ERROR_KEY } from '../lib/googleAuth';
import '../styles/auth.css';

// login: email + password.
// signup: email + password. With email confirmation off, the student is signed in at once.
// forgot: sends a reset link by email (the default Supabase email template contains only a link).
// reset: the new-password form, opened from the link in the reset email.
type Mode = 'login' | 'signup' | 'forgot' | 'reset';

const COPY: Record<Mode, { title: string; korean: string; sub: string; submit: string }> = {
  login: {
    title: 'Welcome back',
    korean: '환영합니다',
    sub: 'Log in to continue your 60-day Korean journey.',
    submit: 'Log in',
  },
  signup: {
    title: 'Create your account',
    korean: '회원가입',
    sub: 'Create a free account to keep your progress safe across devices.',
    submit: 'Sign up',
  },
  forgot: {
    title: 'Reset your password',
    korean: '비밀번호 찾기',
    sub: 'Enter your email and we will send you a link to choose a new password.',
    submit: 'Send reset link',
  },
  reset: {
    title: 'Choose a new password',
    korean: '새 비밀번호',
    sub: 'Pick a new password with at least 8 characters.',
    submit: 'Save password',
  },
};

// Decorative Hangul characters that float behind the card. Purely visual, hidden from screen readers.
const GLYPHS = [
  { ch: '한', x: '6%', y: '12%', size: '4.5rem', dur: '17s', delay: '-2s', rot: '-10deg' },
  { ch: '글', x: '82%', y: '8%', size: '3.5rem', dur: '21s', delay: '-9s', rot: '8deg' },
  { ch: '안', x: '14%', y: '70%', size: '3rem', dur: '19s', delay: '-5s', rot: '6deg' },
  { ch: '녕', x: '86%', y: '64%', size: '5rem', dur: '23s', delay: '-12s', rot: '-6deg' },
  { ch: '사', x: '50%', y: '86%', size: '2.75rem', dur: '18s', delay: '-7s', rot: '4deg' },
  { ch: '랑', x: '72%', y: '34%', size: '2.5rem', dur: '20s', delay: '-14s', rot: '-12deg' },
] as const;

// Turns the common Supabase error messages into plain sentences. Anything else is shown as it is.
function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Email or password is not right. Please check and try again.';
  if (m.includes('email not confirmed')) return 'Please open the verification link sent to your email first, then log in.';
  if (m.includes('already registered') || m.includes('already been registered')) {
    return 'An account with this email already exists. Try logging in instead.';
  }
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many attempts. Please wait a minute and try again.';
  return message;
}

export default function AuthPage({ mode }: { mode: Mode }) {
  const auth = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();
  const { show } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);

  // An error handed over from a Google sign-in return trip (see App.tsx).
  useEffect(() => {
    try {
      const oauthError = sessionStorage.getItem(OAUTH_ERROR_KEY);
      if (oauthError) {
        sessionStorage.removeItem(OAUTH_ERROR_KEY);
        setError(t(oauthError));
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const continueWithGoogle = async () => {
    setError(null);
    setGoogleBusy(true);
    const err = await auth.signInWithGoogle();
    if (err) {
      setGoogleBusy(false);
      fail(err);
    }
    // On success the browser leaves for Google; keep the spinner meanwhile.
  };

  if (auth.user && mode !== 'reset' && !sentTo) return <Navigate to="/dashboard" replace />;

  const fail = (message: string) => setError(t(friendlyError(message)));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const mail = email.trim();

    if (mode === 'login') {
      setBusy(true);
      const err = await auth.signIn(mail, password);
      setBusy(false);
      if (err) {
        fail(err);
        return;
      }
      show(t('Welcome back!'), 'success');
      navigate('/dashboard', { replace: true });
      return;
    }

    if (mode === 'signup') {
      if (password.length < 8) {
        setError(t('Password must be at least 8 characters.'));
        return;
      }
      setBusy(true);
      const res = await auth.signUp(mail, password, name.trim());
      setBusy(false);
      if (res.error) {
        fail(res.error);
        return;
      }
      if (res.signedIn) {
        show(t('Your account is ready. Welcome!'), 'success');
        navigate('/start', { replace: true });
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
        fail(err);
        return;
      }
      setSentTo(mail);
      return;
    }

    // reset: set the new password for the signed-in recovery session.
    if (password.length < 8) {
      setError(t('Password must be at least 8 characters.'));
      return;
    }
    setBusy(true);
    const err = await auth.setNewPassword(password);
    setBusy(false);
    if (err) {
      fail(err);
      return;
    }
    show(t('Your password has been updated.'), 'success');
    navigate('/dashboard', { replace: true });
  };

  const copy = COPY[mode];

  return (
    <div className="auth-stage">
      {/* Background: glows, particles and floating Hangul. All decorative. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="auth-blob auth-blob-a" />
        <div className="auth-blob auth-blob-b" />
        <div className="auth-blob auth-blob-c" />
        <div className="auth-particles" />
        {GLYPHS.map((g) => (
          <span
            key={g.ch}
            className="auth-glyph"
            style={
              {
                '--x': g.x,
                '--y': g.y,
                '--size': g.size,
                '--dur': g.dur,
                '--delay': g.delay,
                '--rot': g.rot,
              } as CSSProperties
            }
          >
            {g.ch}
          </span>
        ))}
      </div>

      <main id="main-content" tabIndex={-1} className="relative z-10 grid min-h-dvh place-items-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-7 flex items-center justify-center gap-2.5 font-extrabold tracking-tight">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-accent to-electric shadow-[0_8px_24px_rgba(124,58,237,0.45)]">
              <Sparkles size={18} aria-hidden="true" />
            </span>
            <span className="text-xl text-gradient">HANGUL 60</span>
          </Link>

          <div className="auth-card auth-card-in rounded-3xl p-6 sm:p-8">
            {!auth.configured && (
              <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
                <p className="font-semibold">{t('Cloud accounts are not connected yet.')}</p>
                <p className="mt-1 text-amber-200/80">
                  {t('Add your Supabase keys as described in the README. Until then you can study as a guest; progress is saved on this device.')}
                </p>
                <Link to="/dashboard" className="auth-link mt-3 inline-block font-semibold underline">
                  {t('Continue as guest')}
                </Link>
              </div>
            )}

            {sentTo ? (
              <div className="auth-switch space-y-4 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-accent/30 to-electric/30 text-white">
                  <MailCheck size={26} aria-hidden="true" />
                </div>
                <h1 className="text-2xl font-extrabold">{t('Check your email')}</h1>
                <p className="text-sm leading-relaxed text-slate-400">
                  {mode === 'forgot'
                    ? t('We sent a password reset link to {email}. Open it on this device to choose a new password.', { email: sentTo })
                    : t('We sent a verification link to {email}. Open it to activate your account, then log in.', { email: sentTo })}
                </p>
                <Link to="/login" className="auth-link inline-block text-sm font-semibold hover:underline">
                  {t('Back to log in')}
                </Link>
              </div>
            ) : (
              <form key={mode} onSubmit={submit} className="auth-switch space-y-5" noValidate>
                <header className="space-y-1.5">
                  <p className="korean text-sm font-bold text-accent">{copy.korean}</p>
                  <h1 className="text-2xl font-extrabold tracking-tight">{t(copy.title)}</h1>
                  <p className="text-sm leading-relaxed text-slate-400">{t(copy.sub)}</p>
                </header>

                {mode === 'signup' && storedReferralCode() && (
                  <p className="rounded-xl border border-accent/30 bg-accent/[.08] px-4 py-3 text-sm leading-relaxed text-[#e8cfa2]">
                    {t(
                      'You were invited by a friend! Create your account and finish your first lesson — you both get {n} XP.',
                      { n: REFERRAL_XP },
                    )}
                  </p>
                )}

                {mode === 'signup' && (
                  <Field id="auth-name" label={t('Full name')} value={name} onChange={setName} autoComplete="name" />
                )}

                {(mode === 'login' || mode === 'signup' || mode === 'forgot') && (
                  <Field
                    id="auth-email"
                    label={t('Email')}
                    type="email"
                    value={email}
                    onChange={setEmail}
                    autoComplete="email"
                    inputMode="email"
                    required
                  />
                )}

                {(mode === 'login' || mode === 'signup' || mode === 'reset') && (
                  <Field
                    id="auth-password"
                    label={mode === 'reset' ? t('New password') : t('Password')}
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={setPassword}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                    hint={mode === 'signup' || mode === 'reset' ? t('At least 8 characters.') : undefined}
                    trailing={
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={showPassword ? t('Hide password') : t('Show password')}
                        aria-pressed={showPassword}
                        className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-white/5 hover:text-white"
                      >
                        {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                      </button>
                    }
                  />
                )}

                {mode === 'login' && (
                  <div className="-mt-2 text-right text-xs">
                    <Link to="/forgot" className="auth-link hover:underline">
                      {t('Forgot password?')}
                    </Link>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-200"
                  >
                    {error}
                  </p>
                )}

                <button type="submit" className="auth-btn" disabled={busy || !auth.configured}>
                  {busy && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
                  {busy ? t('Please wait…') : t(copy.submit)}
                </button>

                {(mode === 'login' || mode === 'signup') && (
                  <>
                    <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-slate-500" aria-hidden="true">
                      <span className="h-px flex-1 bg-white/10" />
                      {t('or')}
                      <span className="h-px flex-1 bg-white/10" />
                    </div>
                    <button
                      type="button"
                      onClick={continueWithGoogle}
                      disabled={busy || googleBusy || !auth.configured}
                      className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-white/15 bg-white/[.06] font-bold text-slate-100 transition hover:bg-white/[.1] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {googleBusy ? (
                        <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <GoogleMark />
                      )}
                      {googleBusy ? t('Please wait…') : t('Continue with Google')}
                    </button>
                  </>
                )}

                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 pt-1 text-sm text-slate-400">
                  {mode === 'login' && (
                    <>
                      <span>{t('New here?')}</span>
                      <Link to="/signup" className="auth-link font-semibold hover:underline">
                        {t('Create account')}
                      </Link>
                    </>
                  )}
                  {mode === 'signup' && (
                    <Link to="/login" className="auth-link font-semibold hover:underline">
                      {t('I already have an account')}
                    </Link>
                  )}
                  {mode === 'forgot' && (
                    <Link to="/login" className="auth-link font-semibold hover:underline">
                      {t('Back to log in')}
                    </Link>
                  )}
                </div>
              </form>
            )}
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-slate-500">
            {t('By continuing you agree to the')}{' '}
            <Link to="/terms" className="underline transition hover:text-slate-300">
              {t('Terms of Use')}
            </Link>{' '}
            {t('and')}{' '}
            <Link to="/privacy" className="underline transition hover:text-slate-300">
              {t('Privacy Policy')}
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.6 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  inputMode,
  required,
  hint,
  trailing,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  inputMode?: 'email' | 'text';
  required?: boolean;
  hint?: string;
  trailing?: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-300">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          className={`auth-input ${trailing ? 'pr-14' : ''}`}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          inputMode={inputMode}
          required={required}
          spellCheck={false}
          autoCapitalize="none"
        />
        {trailing}
      </div>
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
