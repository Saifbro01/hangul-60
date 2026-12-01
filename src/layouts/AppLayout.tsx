import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Bookmark, Home, Languages, LogOut, Sparkles, User, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useToast } from '../components/ui';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/lessons', label: 'Lessons', icon: BookOpen },
  { to: '/revision', label: 'Revision', icon: Bookmark },
  { to: '/translate', label: 'Translate', icon: Languages },
  { to: '/profile', label: 'Profile', icon: User },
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
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${cls}`} aria-live="polite">
      <Icon size={14} className={sync === 'syncing' ? 'animate-spin' : ''} /> {text}
    </span>
  );
}

export default function AppLayout() {
  const { user, configured, signOut, fullName } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { show } = useToast();

  const handleSignOut = async () => {
    await signOut();
    show('You have been signed out.', 'info');
    navigate('/');
  };

  const displayName = fullName || user?.email?.split('@')[0] || 'Guest';

  return (
    <div className="min-h-dvh bg-ink">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-white/10 bg-navy/80 p-5 backdrop-blur md:flex">
        <NavLink to="/" className="mb-8 flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-electric">
            <Sparkles size={18} />
          </span>
          <span className="text-lg font-extrabold tracking-tight">HANGUL 60</span>
        </NavLink>
        <nav className="flex flex-col gap-1" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-accent/20 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <SyncBadge />
          <p className="truncate text-sm text-slate-300">{displayName}</p>
          {configured && user && (
            <button onClick={handleSignOut} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white">
              <LogOut size={16} /> Sign out
            </button>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="pb-24 md:ml-64 md:pb-10">
        <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
          <div className="mb-4 flex items-center justify-between md:hidden">
            <NavLink to="/" className="text-base font-extrabold">HANGUL 60</NavLink>
            <SyncBadge />
          </div>
          <div key={location.pathname} className="page-in">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-white/10 bg-navy/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden"
      >
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] font-medium ${
                isActive ? 'text-white' : 'text-slate-500'
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
