import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AppLayout from './layouts/AppLayout';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import LessonsPage from './pages/LessonsPage';
import LessonPage from './pages/LessonPage';
import RevisionPage from './pages/RevisionPage';
import ProfilePage from './pages/ProfilePage';
import AvatarPage from './pages/AvatarPage';
import AchievementsPage from './pages/AchievementsPage';
import FinalExamPage from './pages/FinalExamPage';
import CertificatePage from './pages/CertificatePage';
import SurvivalPage from './pages/SurvivalPage';
import LearnPathPage from './pages/LearnPathPage';
import LessonEnginePage from './pages/LessonEnginePage';
import CheckpointPage from './pages/CheckpointPage';
import MistakesPage from './pages/MistakesPage';
import ChallengePage from './pages/ChallengePage';
import ReadingLabPage from './pages/ReadingLabPage';
import TypingPage from './pages/TypingPage';
import ListeningLabPage from './pages/ListeningLabPage';
import PracticePage from './pages/PracticePage';
import SavedWordsPage from './pages/SavedWordsPage';
import SavedWordsPracticePage from './pages/SavedWordsPracticePage';
import LegalPage from './pages/LegalPage';
import StartPage from './pages/StartPage';
import SettingsPage from './pages/SettingsPage';
import { ReminderWatcher } from './components/ReminderWatcher';
import { NewUserRedirect } from './components/NewUserRedirect';
import { PWAUpdatePrompt } from './components/PWAUpdatePrompt';
import { SkipLink } from './components/SkipLink';
import { RouteAnnouncer } from './components/RouteAnnouncer';
import { Skeleton } from './components/ui';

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

export default function App() {
  return (
    <HashRouter>
      <SkipLink />
      <RouteAnnouncer />
      <ReminderWatcher />
      <RecoveryRedirect />
      <NewUserRedirect />
      <PWAUpdatePrompt />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/forgot" element={<AuthPage mode="forgot" />} />
        <Route path="/reset" element={<AuthPage mode="reset" />} />
        {/* Theme Customizer: public so guests and signed-in users both get Appearance settings. */}
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/privacy" element={<LegalPage kind="privacy" />} />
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
          <Route path="/profile/avatar" element={<AvatarPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/final" element={<FinalExamPage />} />
          <Route path="/certificate" element={<CertificatePage />} />
          <Route path="/survival" element={<SurvivalPage />} />
          <Route path="/reading" element={<ReadingLabPage />} />
          <Route path="/typing" element={<TypingPage />} />
          <Route path="/listening" element={<ListeningLabPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
