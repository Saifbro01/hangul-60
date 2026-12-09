import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { hasOnboarded } from '../lib/onboarding';
import { completedDays } from '../utils/progressState';

/**
 * Sends a signed-in student who has never seen the welcome guide to /start the
 * first time they open the dashboard. Existing progress or an explicit skip
 * makes the guide one-time only.
 */
export function NewUserRedirect() {
  const { configured, user, loading } = useAuth();
  const { state, sync } = useProgress();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!configured || !user || loading) return;
    if (pathname !== '/dashboard' || sync !== 'synced') return;
    if (hasOnboarded(user.id)) return;
    if (completedDays(state).length > 0) return;
    navigate('/start', { replace: true });
  }, [configured, user, loading, pathname, sync, state, navigate]);

  return null;
}
