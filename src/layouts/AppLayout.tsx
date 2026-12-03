import { type CSSProperties } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, BookOpenCheck, Bookmark, Compass, Flame, Home, Keyboard, Languages, LogOut, RefreshCw, Sparkles, Target, User, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useToast } from '../components/ui';
import { loginStreak } from '../utils/progressState';
import '../styles/mobile-nav.css';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/lessons', label: 'Lessons', icon: BookOpen },
  { to: '/survival', label: 'Survival', icon: Compass },
  { to: '/revision', label: 'Revision', icon: Bookmark },
  { to: '/translate', label: 'Translate', icon: Languages },
  { to: '/profile', label: 'Profile', icon: User },
];
const DESKTOP_NAV = [...NAV.slice(0, 2), { to: '/reading', label: 'Reading', icon: BookOpenCheck }, { to: '/typing', label: 'Typing', icon: Keyboard }, ...NAV.slice(2)];

/** Five primary mobile tabs. Extra practice routes stay reachable through /practice and in-page links. */
const MOBILE_NAV = [
  { to: '/dashboard', label: 'Home', icon: Home, match: ['/dashboard'] },
  { to: '/lessons', label: 'Learn', icon: BookOpen, match: ['/lessons', '/lesson'] },
  { to: '/practice', label: 'Practice', icon: Target, match: ['/practice', '/survival', '/reading', '/typing', '/revision'] },
  { to: '/translate', label: 'Translate', icon: Languages, match: ['/translate'] },
  { to: '/profile', label: 'Profile', icon: User, match: ['/profile'] },
];

function SyncBadge() {
  const { sync } = useProgress();
  const map = {
    local: { icon: WifiOff, text: 'Saved on this device', cls: 'text-slate-400' },
    syncing: { icon: RefreshCw, text: 'Syncing…', cls: 'text-electric' },
    synced: { icon: Wifi, text: 'Synced', cls: 'text-success' },
    offline: { icon: WifiOff, text: 'Offline', cls: 'text-amber-300' },
    error: { icon: WifiOff, text: 'Sync error', cls: 'text-red-400' },
  } as const;
  const { icon: Icon, text, cls } = map[sync];
  return <span className={`inline-flex items-center gap-1.5 text-xs ${cls}`} aria-live="polite"><Icon size={14} className={sync === 'syncing' ? 'animate-spin' : ''} /> {text}</span>;
}

function StreakChip({ count, mobile = false }: { count: number; mobile?: boolean }) {
  return (
    <NavLink
      to="/dashboard"
      aria-label={count + ' day login streak. Open dashboard'}
      className={mobile ? 'glass flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-orange-200' : 'glass-hover flex items-center gap-2 rounded-xl border border-orange-300/15 bg-orange-400/10 px-3 py-2 text-sm font-semibold text-orange-200'}
    >
      <Flame size={mobile ? 15 : 17} /> {count}{mobile ? '' : ' day streak'}
    </NavLink>
  );
}

export default function AppLayout() {
  const { user, configured, signOut, fullName } = useAuth();
  const { state } = useProgress();
  const streak = loginStreak(state);
  const navigate = useNavigate();
  const location = useLocation();
  const { show } = useToast();

  const handleSignOut = async () => {
    await signOut();
    show('You have been signed out.', 'info');
    navigate('/');
  };

  const displayName = fullName || user?.email?.split('@')[0] || 'Guest';

  const path = location.pathname;
  const mobileActive = MOBILE_NAV.findIndex(({ match }) => match.some((base) => path === base || path.startsWith(base + '/')));
  const dockStyle = {
    '--dock-index': mobileActive < 0 ? 0 : mobileActive,
    '--dock-opacity': mobileActive < 0 ? 0 : 1,
  } as CSSProperties;

  return (
    <div className="grain relative min-h-dvh bg-ink">
      <div className="aurora-bg" aria-hidden="true" />
      <aside className="glass-strong fixed inset-y-0 left-0 z-20 hidden w-64 flex-col rounded-none border-y-0 border-l-0 p-5 md:flex">
        <NavLink to="/" className="mb-8 flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-electric"><Sparkles size={18} /></span>
          <span className="text-lg font-extrabold tracking-tight">HANGUL 60</span>
        </NavLink>
        <nav className="flex flex-col gap-1" aria-label="Main">
          {DESKTOP_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${isActive ? 'bg-accent/20 text-white shadow-inner shadow-accent/10 before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-violet-300' : 'text-slate-400 hover:translate-x-0.5 hover:bg-white/5 hover:text-slate-100'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <StreakChip count={streak} />
          <SyncBadge />
          <p className="truncate text-sm text-slate-300">{displayName}</p>
          {configured && user && <button onClick={handleSignOut} className="flex items-center gap-2 rounded-lg py-1 text-sm text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><LogOut size={16} /> Sign out</button>}
        </div>
      </aside>

      <main className="relative z-10 pb-[calc(env(safe-area-inset-bottom)+7.5rem)] md:ml-64 md:pb-10">
        <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
          <div className="mb-4 flex items-center justify-between md:hidden">
            <NavLink to="/" className="text-base font-extrabold">HANGUL 60</NavLink>
            <div className="flex items-center gap-3"><StreakChip count={streak} mobile /><SyncBadge /></div>
          </div>
          <div key={location.pathname} className="page-in"><Outlet /></div>
        </div>
      </main>

      <nav className="mobile-dock md:hidden" aria-label="Primary">
        <div className="mobile-dock__inner">
          <span className="mobile-dock__pill" style={dockStyle} aria-hidden="true" />
          {MOBILE_NAV.map(({ to, label, icon: Icon }, i) => (
            <Link
              key={to}
              to={to}
              className="mobile-dock__link"
              aria-label={label}
              aria-current={mobileActive === i ? 'page' : undefined}
            >
              <Icon size={21} strokeWidth={2} aria-hidden="true" />
              <span className="truncate">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
