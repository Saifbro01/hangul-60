import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AppLayout from './layouts/AppLayout';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import LessonsPage from './pages/LessonsPage';
import LessonPage from './pages/LessonPage';
import RevisionPage from './pages/RevisionPage';
import ProfilePage from './pages/ProfilePage';
import FinalExamPage from './pages/FinalExamPage';
import CertificatePage from './pages/CertificatePage';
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

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/forgot" element={<AuthPage mode="forgot" />} />
        <Route path="/reset" element={<AuthPage mode="reset" />} />

        <Route
          element={
            <Protected>
              <AppLayout />
            </Protected>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/lessons" element={<LessonsPage />} />
          <Route path="/lesson/:day" element={<LessonPage />} />
          <Route path="/revision" element={<RevisionPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/final" element={<FinalExamPage />} />
          <Route path="/certificate" element={<CertificatePage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
