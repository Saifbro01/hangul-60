import { Suspense, lazy, useEffect, useRef } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { useSettings } from './contexts/SettingsContext';
import { trackPageView } from './lib/analytics';
import { GOOGLE_OAUTH_PENDING_KEY, OAUTH_ERROR_KEY, parseOAuthReturnError } from './lib/googleAuth';
import AppLayout from './layouts/AppLayout';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';

// Every other page loads on demand, so the first paint only pays for the
// landing/auth shell instead of all 60 lessons and every practice lab.
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LessonsPage = lazy(() => import('./pages/LessonsPage'));
const LessonPage = lazy(() => import('./pages/LessonPage'));
const RevisionPage = lazy(() => import('./pages/RevisionPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const AvatarPage = lazy(() => import('./pages/AvatarPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
const FinalExamPage = lazy(() => import('./pages/FinalExamPage'));
const CertificatePage = lazy(() => import('./pages/CertificatePage'));
const SurvivalPage = lazy(() => import('./pages/SurvivalPage'));
const LearnPathPage = lazy(() => import('./pages/LearnPathPage'));
const LessonEnginePage = lazy(() => import('./pages/LessonEnginePage'));
const CheckpointPage = lazy(() => import('./pages/CheckpointPage'));
const MistakesPage = lazy(() => import('./pages/MistakesPage'));
const ChallengePage = lazy(() => import('./pages/ChallengePage'));
const ReadingLabPage = lazy(() => import('./pages/ReadingLabPage'));
const TypingPage = lazy(() => import('./pages/TypingPage'));
const KeyboardPage = lazy(() => import('./pages/KeyboardPage'));
const ListeningLabPage = lazy(() => import('./pages/ListeningLabPage'));
const SpeakingLabPage = lazy(() => import('./pages/SpeakingLabPage'));
const Day61Page = lazy(() => import('./pages/Day61Page'));
const GrammarPage = lazy(() => import('./pages/GrammarPage'));
const CertificateSharePage = lazy(() => import('./pages/CertificateSharePage'));
const PracticePage = lazy(() => import('./pages/PracticePage'));
const SpeedRoundPage = lazy(() => import('./pages/SpeedRoundPage'));
const DictationPage = lazy(() => import('./pages/DictationPage'));
const SentenceBuilderPage = lazy(() => import('./pages/SentenceBuilderPage'));
const TopikMockPage = lazy(() => import('./pages/TopikMockPage'));
const EpsPage = lazy(() => import('./pages/EpsPage').then(m=>({default:m.EpsPage})));
const DramaPage = lazy(() => import('./pages/DramaPage').then(m=>({default:m.DramaPage})));
const WritingPage = lazy(() => import('./pages/WritingPage').then(m=>({default:m.WritingPage})));
const DeckPage = lazy(() => import('./pages/DeckPage'));
const StoriesPage = lazy(() => import('./pages/StoriesPage'));
const SavedWordsPage = lazy(() => import('./pages/SavedWordsPage'));
const SavedWordsPracticePage = lazy(() => import('./pages/SavedWordsPracticePage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const StartPage = lazy(() => import('./pages/StartPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const DonatePage = lazy(() => import('./pages/DonatePage'));
import { ReminderWatcher } from './components/ReminderWatcher';
import { ReferralWatcher } from './components/ReferralWatcher';
import { NewUserRedirect } from './components/NewUserRedirect';
import { OnboardingTour } from './components/OnboardingTour';
import { PWAUpdatePrompt } from './components/PWAUpdatePrompt';
import { OfflineBanner } from './components/OfflineBanner';
import { SkipLink } from './components/SkipLink';
import { RouteAnnouncer } from './components/RouteAnnouncer';
import { Skeleton } from './components/ui';

/** Shown while a lazily loaded page chunk arrives. */
function PageFallback() {
  return (
    <div className="mx-auto max-w-5xl space-y-4" role="status" aria-label="Loading">
      <Skeleton className="h-10 w-1/2" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

/** Dashboard and lesson pages need a signed-in student when cloud accounts are configured. */
function Protected({ children }: { children: JSX.Element }) {
  const { configured, user, loading, recovering } = useAuth();
  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-6">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }
  if (recovering) return <Navigate to="/reset" replace />;
  if (configured && !user) return <Navigate to="/login" replace />;
  return children;
}

/**
 * After a password-reset link, the app may open on a public page (the link's hash route falls through to "/").
 * Whenever a recovery session is active, send the student to /reset, wherever they landed.
 */
function RecoveryRedirect() {
  const { recovering } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (recovering && location.pathname !== '/reset') navigate('/reset', { replace: true });
  }, [recovering, location.pathname, navigate]);
  return null;
}

/**
 * Anonymous first-party visit stats (src/lib/analytics.ts): one row per
 * route change, path only. Waits for auth to settle so signed-in visits are
 * labelled correctly; language/sign-in changes alone never log a view.
 */
function AnalyticsTracker() {
  const location = useLocation();
  const { user, loading } = useAuth();
  const { settings } = useSettings();
  const languageRef = useRef(settings.language);
  languageRef.current = settings.language;
  const signedInRef = useRef(Boolean(user));
  signedInRef.current = Boolean(user);

  useEffect(() => {
    if (loading) return;
    trackPageView({
      pathname: location.pathname,
      language: languageRef.current,
      isSignedIn: signedInRef.current,
    });
  }, [location.pathname, loading]);

  return null;
}

/**
 * Google sign-in returns to the plain site URL (HashRouter-safe). Once the
 * session is exchanged, continue to the dashboard; if Google/Supabase sent
 * an error back, hand it to the login page to show in plain language.
 */
function OAuthRedirect() {
  const { user, loading, recovering } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const oauthError = parseOAuthReturnError(window.location.search, window.location.hash);
    if (oauthError) {
      try {
        localStorage.removeItem(GOOGLE_OAUTH_PENDING_KEY);
        sessionStorage.setItem(OAUTH_ERROR_KEY, oauthError);
      } catch {
        /* ignore */
      }
      if (location.pathname !== '/login') navigate('/login', { replace: true });
      return;
    }
    if (loading || recovering || !user) return;
    let pending = false;
    try {
      pending = localStorage.getItem(GOOGLE_OAUTH_PENDING_KEY) === 'google';
      if (pending) localStorage.removeItem(GOOGLE_OAUTH_PENDING_KEY);
    } catch {
      /* ignore */
    }
    if (pending && location.pathname !== '/dashboard') navigate('/dashboard', { replace: true });
  }, [user, loading, recovering, location.pathname, navigate]);

  return null;
}

export default function App() {
  return (
    <HashRouter>
      <SkipLink />
      <RouteAnnouncer />
      <AnalyticsTracker />
      <ReminderWatcher />
      <ReferralWatcher />
      <RecoveryRedirect />
      <OAuthRedirect />
      <NewUserRedirect />
      <OnboardingTour />
      <PWAUpdatePrompt />
      <OfflineBanner />
      <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/forgot" element={<AuthPage mode="forgot" />} />
        <Route path="/reset" element={<AuthPage mode="reset" />} />
        {/* Theme Customizer: public so guests and signed-in users both get Appearance settings. */}
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/privacy" element={<LegalPage kind="privacy" />} />
        {/* Public share view: certificate links must open without sign-in. */}
        <Route path="/certificate/share" element={<CertificateSharePage />} />
        <Route path="/terms" element={<LegalPage kind="terms" />} />
        <Route
          path="/start"
          element={
            <Protected>
              <StartPage />
            </Protected>
          }
        />

        <Route
          element={
            <Protected>
              <AppLayout />
            </Protected>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/path" element={<LearnPathPage />} />
          <Route path="/lessons" element={<LessonsPage />} />
          <Route path="/learn/:day" element={<LessonEnginePage />} />
          <Route path="/checkpoint/:module" element={<CheckpointPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/lesson/:day" element={<LessonPage />} />
          <Route path="/revision" element={<RevisionPage />} />
          <Route path="/saved" element={<SavedWordsPage />} />
          <Route path="/saved-practice" element={<SavedWordsPracticePage />} />
          <Route path="/mistakes" element={<MistakesPage />} />
          <Route path="/challenge" element={<ChallengePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/donate" element={<DonatePage />} />
          <Route path="/profile/avatar" element={<AvatarPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/final" element={<FinalExamPage />} />
          <Route path="/certificate" element={<CertificatePage />} />
          <Route path="/survival" element={<SurvivalPage />} />
          <Route path="/reading" element={<ReadingLabPage />} />
          <Route path="/typing" element={<TypingPage />} />
          <Route path="/keyboard" element={<KeyboardPage />} />
          <Route path="/listening" element={<ListeningLabPage />} />
          <Route path="/speaking" element={<SpeakingLabPage />} />
          <Route path="/speed" element={<SpeedRoundPage />} />
          <Route path="/dictation" element={<DictationPage />} />
          <Route path="/builder" element={<SentenceBuilderPage />} />
          <Route path="/topik" element={<TopikMockPage />} />
          <Route path="/eps" element={<EpsPage />} />
          <Route path="/drama" element={<DramaPage />} />
          <Route path="/writing" element={<WritingPage />} />
          <Route path="/deck" element={<DeckPage />} />
          <Route path="/stories" element={<StoriesPage />} />
          <Route path="/stories/:id" element={<StoriesPage />} />
          <Route path="/day61" element={<Day61Page />} />
          <Route path="/grammar" element={<GrammarPage />} />
          {/* Owner-only; the admin_stats RPC enforces access server-side. */}
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </HashRouter>
  );
}
