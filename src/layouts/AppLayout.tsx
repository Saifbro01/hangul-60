import { type CSSProperties, Suspense, lazy, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  BookOpenCheck,
  Bookmark,
  Blocks,
  BookmarkCheck,
  Compass,
  Ear,
  Flame,
  GraduationCap,
  Headphones,
  Home,
  Keyboard,
  Layers,
  LogOut,
  Mic,
  PenLine,
  RefreshCw,
  Route,
  ScrollText,
  Search,
  Settings as SettingsIcon,
  ShoppingBag,
  Sparkles,
  Target,
  User,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Avatar } from '../components/Avatar';
import { AdConsentBanner } from '../components/AdConsentBanner';

// The palette (and its lesson search index) loads only when first opened,
// so it stays out of the initial bundle.
const CommandPalette = lazy(() =>
  import('../components/CommandPalette').then((m) => ({ default: m.CommandPalette })),
);
import { useToast } from '../components/ui';
import { studyStreak } from '../utils/progressState';
import { useAvatar } from '../hooks/useAvatar';
import '../styles/mobile-nav.css';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/dashboard', label: 'Home', icon: Home }],
  },
  {
    label: 'The course',
    items: [
      { to: '/path', label: 'Learning path', icon: Route },
      { to: '/lessons', label: 'All lessons', icon: BookOpen },
      { to: '/final', label: 'Final exam', icon: GraduationCap },
    ],
  },
  {
    label: 'Practice',
    items: [
      { to: '/day61', label: 'Day 61+', icon: Sparkles },
      { to: '/practice', label: 'Practice Lab', icon: Target },
      { to: '/reading', label: 'Reading lab', icon: BookOpenCheck },
      { to: '/listening', label: 'Listening lab', icon: Headphones },
      { to: '/speaking', label: 'Speaking lab', icon: Mic },
      { to: '/speed', label: 'Flashcard Speed Round', icon: Zap },
      { to: '/dictation', label: 'Listening Dictation', icon: Ear },
      { to: '/builder', label: 'Sentence Builder', icon: Blocks },
      { to: '/topik', label: 'TOPIK Mock Timer', icon: GraduationCap },
      { to: '/eps', label: 'EPS-TOPIK Special', icon: GraduationCap },
      { to: '/grammar', label: 'Grammar reference', icon: ScrollText },
      { to: '/typing', label: 'Typing trainer', icon: Keyboard },
      { to: '/keyboard', label: 'Korean keyboard practice', icon: Keyboard },
      { to: '/survival', label: 'Survival Korean', icon: Compass },
      { to: '/revision', label: 'Smart revision', icon: Bookmark },
      { to: '/deck', label: 'Vocabulary deck', icon: Layers },
      { to: '/stories', label: 'Story mode', icon: BookOpen },
      { to: '/drama', label: 'K-drama Dialogue', icon: BookOpen },
      { to: '/writing', label: 'Handwriting practice', icon: PenLine },
      { to: '/challenge', label: 'Daily challenge', icon: Flame },
      { to: '/saved', label: 'Saved words', icon: BookmarkCheck },
    ],
  },
  {
    label: 'You',
    items: [
      { to: '/profile', label: 'Profile', icon: User },
      { to: '/achievements', label: 'Achievements', icon: Award },
      { to: '/shop', label: 'Rewards Shop', icon: ShoppingBag },
      { to: '/settings', label: 'Settings', icon: SettingsIcon },
    ],
  },
];

/** Five primary mobile tabs. Extra practice routes stay reachable through /practice and in-page links. */
const MOBILE_NAV = [
  { to: '/dashboard', label: 'Home', icon: Home, match: ['/dashboard'] },
  { to: '/lessons', label: 'Learn', icon: BookOpen, match: ['/lessons', '/lesson', '/learn', '/path'] },
  { to: '/practice', label: 'Practice', icon: Target, match: ['/practice', '/survival', '/reading', '/typing', '/keyboard', '/listening', '/speaking', '/day61', '/grammar', '/speed', '/dictation', '/builder', '/topik', '/eps', '/deck', '/challenge', '/stories', '/drama', '/writing'] },
  { to: '/revision', label: 'Revision', icon: Bookmark, match: ['/revision'] },
  { to: '/profile', label: 'Profile', icon: User, match: ['/profile', '/shop', '/achievements'] },
];

function SyncBadge({ compact = false }: { compact?: boolean }) {
  const { sync } = useProgress();
  const { t } = useSettings();
  const map = {
    local: { icon: WifiOff, text: 'Saved on device', cls: 'text-[#8f897d]' },
    syncing: { icon: RefreshCw, text: 'Syncing', cls: 'text-accent' },
    synced: { icon: Wifi, text: 'Synced', cls: 'text-jade' },
    offline: { icon: WifiOff, text: 'Offline', cls: 'text-amber-300' },
    error: { icon: WifiOff, text: 'Sync error', cls: 'text-red-400' },
  } as const;
  const { icon: Icon, text, cls } = map[sync];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide ${cls}`} aria-live="polite">
      <Icon size={13} className={sync === 'syncing' ? 'animate-spin' : ''} />
      {!compact && t(text)}
    </span>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  const { t } = useSettings();
  return (
    // Inside the signed-in app the brand is a Home button: it always
    // returns to the dashboard, never to the public landing page.
    <Link
      to="/dashboard"
      aria-label={t('Home')}
      className="group flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-accent/35 bg-[radial-gradient(circle_at_30%_20%,rgba(217,184,120,.22),rgba(255,255,255,.02))] shadow-[inset_0_1px_0_rgba(255,255,255,.18)]">
        <span className="korean-display text-xl leading-none text-[#efd9a9]">ㅎ</span>
        <span className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/[.06]" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className={`block font-display font-semibold tracking-[-.02em] text-ivory ${compact ? 'text-base' : 'text-lg'}`}>
          Hangul <span className="text-accent">60</span>
        </span>
        {!compact && (
          <span className="mt-0.5 block text-[8px] font-bold uppercase tracking-[.42em] text-[#a89a7c]">
            Seoul · Atelier
          </span>
        )}
      </span>
    </Link>
  );
}

export default function AppLayout() {
  const { user, configured, signOut, fullName } = useAuth();
  const { state } = useProgress();
  const { t } = useSettings();
  const streak = studyStreak(state);
  const navigate = useNavigate();
  const location = useLocation();
  const { show } = useToast();
  const [searchOpen, setSearchOpen] = useState(false);
  // Ctrl+K works everywhere; only show ⌘ on Apple platforms.
  const searchShortcut =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)
      ? '⌘K'
      : 'Ctrl K';

  // Ctrl/Cmd + K opens quick search from anywhere in the app.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((value) => !value);
      } else if (event.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // A navigation should always leave the palette closed.
  useEffect(() => {
    setSearchOpen(false);
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    show(t('You have been signed out.'), 'info');
    navigate('/');
  };

  const displayName = fullName || user?.email?.split('@')[0] || 'Guest';
  const avatar = useAvatar(displayName);

  const path = location.pathname;
  const mobileActive = MOBILE_NAV.findIndex(({ match }) => match.some((base) => path === base || path.startsWith(base + '/')));
  const dockStyle = {
    '--dock-index': mobileActive < 0 ? 0 : mobileActive,
    '--dock-opacity': mobileActive < 0 ? 0 : 1,
  } as CSSProperties;

  return (
    <div className="grain relative min-h-dvh bg-ink">
      <div className="aurora-bg" aria-hidden="true" />
      <div className="rule-grid" aria-hidden="true" />

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[272px] flex-col border-r border-[rgba(233,206,160,.09)] bg-[linear-gradient(180deg,rgba(14,14,19,.94),rgba(6,6,9,.97))] p-6 md:flex">
        <Brand />

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="mt-6 flex min-h-10 w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2 text-left text-xs font-semibold text-[#8f897d] transition hover:border-accent/35 hover:text-[#d9d2c3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Search size={15} className="shrink-0 text-accent" aria-hidden="true" />
          <span className="flex-1">{t('Search')}</span>
          <kbd className="rounded border border-white/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#7c766a]">{searchShortcut}</kbd>
        </button>

        <nav className="mt-9 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pb-6" aria-label={t('Main')}>
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="eyebrow mb-2 px-3 text-[9px] tracking-[.32em] text-[#8b7f66]">{t(group.label)}</p>
              <div className="space-y-0.5">
                {group.items.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      `group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-[linear-gradient(90deg,rgba(217,184,120,.18),rgba(217,184,120,.03))] font-bold text-[#f3e3bd] ring-1 ring-inset ring-accent/30'
                          : 'text-[#918b7e] hover:bg-white/[.04] hover:text-[#e9e2d5]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-accent transition-opacity ${
                            isActive ? 'opacity-100' : 'opacity-0'
                          }`}
                          aria-hidden="true"
                        />
                        <Icon size={17} strokeWidth={1.8} className={isActive ? 'text-accent' : 'text-[#7e796e] group-hover:text-[#c9c2b4]'} />
                        {t(label)}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-3">
          <NavLink
            to="/dashboard"
            aria-label={t('{n} day study streak. Open Home', { n: streak })}
            className="block rounded-2xl border border-[rgba(233,206,160,.14)] bg-[radial-gradient(circle_at_85%_0%,rgba(217,184,120,.13),transparent_60%)] p-4 transition hover:border-[rgba(233,206,160,.3)]"
          >
            <p className="eyebrow text-[9px] text-[#a89a7c]">{t('Current streak')}</p>
            <div className="mt-1.5 flex items-end justify-between">
              <span className="stat-number text-[2rem] leading-none text-ivory">{streak}</span>
              <Flame size={19} className="text-accent" />
            </div>
            <p className="mt-1 text-[11px] text-[#8f897d]">{streak === 1 ? t('day of showing up') : t('days of showing up')}</p>
          </NavLink>

          <div className="flex items-center justify-between px-1">
            <SyncBadge />
            <span className="text-[10px] uppercase tracking-[.2em] text-[#6f6a60]">60 days</span>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl border border-white/[.07] bg-white/[.025] p-2.5">
            <Avatar preset={avatar.preset} initials={avatar.initials} hue={avatar.hue} size={32} />
            <p className="min-w-0 flex-1 truncate text-xs font-semibold text-[#ddd6c8]">{displayName}</p>
            {configured && user && (
              <button
                onClick={handleSignOut}
                aria-label={t('Sign out')}
                className="grid h-8 w-8 place-items-center rounded-full text-[#8f897d] transition hover:bg-white/[.06] hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        </div>
      </aside>

      <main id="main-content" tabIndex={-1} className="relative z-10 pb-[calc(env(safe-area-inset-bottom)+7.5rem)] print:ml-0 print:pb-0 md:ml-[272px] md:pb-12">
        <div className="mx-auto max-w-6xl px-4 py-5 md:px-10 md:py-11">
          <div className="mb-5 flex items-center justify-between md:hidden">
            <Brand compact />
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t('Search lessons, words and pages')}
                className="grid h-9 w-9 place-items-center rounded-full border border-[rgba(233,206,160,.16)] bg-white/[.03] text-[#efd9a9] transition hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Search size={16} aria-hidden="true" />
              </button>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(233,206,160,.16)] bg-white/[.03] px-2.5 py-1.5 text-[11px] font-bold text-[#efd9a9]">
                <Flame size={13} /> {streak}
              </span>
              <SyncBadge compact />
            </div>
          </div>
          <div key={location.pathname} className="page-in">
            <Outlet />
          </div>
        </div>
      </main>

      <AdConsentBanner />

      <nav className="mobile-dock md:hidden" aria-label={t('Primary')}>
        <div className="mobile-dock__inner">
          <span className="mobile-dock__pill" style={dockStyle} aria-hidden="true" />
          {MOBILE_NAV.map(({ to, label, icon: Icon }, i) => (
            <Link key={to} to={to} className="mobile-dock__link" aria-label={t(label)} aria-current={mobileActive === i ? 'page' : undefined}>
              <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
              <span className="truncate">{t(label)}</span>
            </Link>
          ))}
        </div>
      </nav>

      {searchOpen && (
        <Suspense fallback={null}>
          <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
