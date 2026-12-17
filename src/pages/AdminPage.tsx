import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Eye, GraduationCap, Heart, RefreshCw, ShieldAlert, Users } from 'lucide-react';
import { fetchAdminDonations, type AdminDonation } from '../lib/donation';
import { Card } from '../components/ui';
import { useSettings } from '../contexts/SettingsContext';
import {
  barPercent,
  countryLabel,
  fetchAdminStats,
  formatStat,
  type AdminStats,
  type AdminStatsResult,
  type LabelCount,
} from '../lib/adminStats';

/**
 * Owner-only admin dashboard. The page itself is not the security boundary —
 * the admin_stats() RPC (migration 0015) refuses non-owner accounts
 * server-side, and this page just renders what it returns (aggregate counts
 * only, never learner emails or names).
 */
export default function AdminPage() {
  const { t, settings } = useSettings();
  const [result, setResult] = useState<AdminStatsResult | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'stats'|'donations'>('stats');
  const [donations, setDonations] = useState<AdminDonation[]|null>(null);
  const [donationMsg, setDonationMsg] = useState('');

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      setResult(await fetchAdminStats());
      const d = await fetchAdminDonations(); if(d.status==='ok'){setDonations(d.rows);setDonationMsg('');} else {setDonations([]);setDonationMsg(d.status==='not-set-up'?'Run migration 0017_donation_claims.sql in Supabase, then refresh.':d.message);}
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <BarChart3 size={12} /> {t('Admin dashboard')}
          </p>
          <h1 className="mt-1 text-[2.2rem] font-semibold leading-tight text-ivory md:text-[2.4rem]">
            {t('Admin dashboard')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            {t('Site numbers at a glance. Only the owner account can see this page.')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={refreshing}
          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[.04] px-3 py-2 text-sm font-semibold text-ivory transition hover:bg-white/[.08] disabled:opacity-50"
        >
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          {t('Refresh')}
        </button>
      </div>

      <div className="flex gap-2">
        <button onClick={()=>setTab('stats')} className={`rounded-xl px-4 py-2 font-bold ${tab==='stats'?'bg-accent/20 text-accent':'border border-white/10'}`}>{t('Stats')}</button>
        <button onClick={()=>setTab('donations')} className={`flex items-center gap-2 rounded-xl px-4 py-2 font-bold ${tab==='donations'?'bg-accent/20 text-accent':'border border-white/10'}`}><Heart size={16}/>{t('Donations')}</button>
      </div>
      {tab==='donations' && (
        <section aria-label={t('Donations')}>
          <SectionTitle icon={<Heart size={15}/>} title={t('Last 20 donations')} />
          {donationMsg && <Card><p className="text-sm text-slate-400">{donationMsg}</p></Card>}
          {!donationMsg && donations?.length===0 && <Card><p className="text-sm text-slate-400">{t('No donation verification submitted yet.')}</p></Card>}
          <div className="space-y-2">{donations?.map(d=>(
            <Card key={d.id} className="p-4">
              <div className="flex flex-wrap justify-between gap-2"><span className="font-bold break-all">{d.email}</span><span className="text-sm text-slate-400">{new Date(d.created_at).toLocaleString()}</span></div>
              <p className="mt-1 text-sm text-slate-300">{d.method==='crypto'?'Crypto / Binance':'MFS / Bangla QR'}{d.amount?` · ${d.amount}`:''} · Txn: <span className="break-all">{d.transaction_id}</span></p>
            </Card>))}
          </div>
        </section>
      )}
      {tab==='stats' && <>
      {result === null && <p className="text-sm text-slate-400">{t('Loading…')}</p>}

      {result?.status === 'not-authorized' && (
        <Card className="flex items-start gap-3">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-accent" />
          <div>
            <p className="text-sm font-semibold text-ivory">{t('Not authorized')}</p>
            <p className="mt-1 text-sm text-slate-400">
              {t('This dashboard is only for the site owner account.')}
            </p>
          </div>
        </Card>
      )}

      {result?.status === 'not-set-up' && (
        <Card className="flex items-start gap-3">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-accent" />
          <div>
            <p className="text-sm font-semibold text-ivory">{t('Admin stats are not switched on yet')}</p>
            <p className="mt-1 text-sm text-slate-400">
              {t('Run migration 0015_admin_stats.sql in Supabase, then refresh this page.')}
            </p>
          </div>
        </Card>
      )}

      {result?.status === 'error' && (
        <Card>
          <p className="text-sm font-semibold text-ivory">{t('Could not load stats')}</p>
          <p className="mt-1 break-words text-sm text-slate-400">{result.message}</p>
        </Card>
      )}

      {result?.status === 'ok' && <StatsView stats={result.stats} language={settings.language} />}
      </>}
    </div>
  );
}

function StatsView({ stats, language }: { stats: AdminStats; language: string }) {
  const { t } = useSettings();
  const { users, activity, learning, visits } = stats;

  return (
    <div className="space-y-6">
      <section aria-label={t('Learners')}>
        <SectionTitle icon={<Users size={15} />} title={t('Learners')} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard label={t('Total users')} value={users.total} />
          <StatCard label={t('New users (7 days)')} value={users.new7d} />
          <StatCard label={t('New users (30 days)')} value={users.new30d} />
          <StatCard label={t('Active today')} value={activity.activeToday} />
          <StatCard label={t('Active (7 days)')} value={activity.active7d} />
          <StatCard label={t('Active (30 days)')} value={activity.active30d} />
          <StatCard label={t('Total XP earned')} value={activity.xpTotal} />
          <StatCard label={t('Minutes studied')} value={activity.minutesTotal} />
        </div>
        {users.signupsByDay.length > 0 && (
          <Card className="mt-3">
            <p className="mb-3 text-sm font-semibold text-ivory">{t('Sign-ups by day (30 days)')}</p>
            <BarList
              rows={users.signupsByDay.map((row) => ({ label: row.date, count: row.count }))}
            />
          </Card>
        )}
      </section>

      <section aria-label={t('Learning')}>
        <SectionTitle icon={<GraduationCap size={15} />} title={t('Learning')} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard label={t('Lessons completed')} value={learning.lessonsCompleted} />
          <StatCard label={t('Average lessons per learner')} value={learning.avgLessonsPerUser} />
          <StatCard label={t('Most lessons by one learner')} value={learning.maxLessonsPerUser} />
          <StatCard label={t('Learners with progress')} value={learning.usersWithProgress} />
          <StatCard label={t('Quiz attempts')} value={learning.quizAttempts} />
          <StatCard label={t('Speaking attempts')} value={learning.speakingAttempts} />
          <StatCard label={t('Saved words')} value={learning.bookmarks} />
          <StatCard label={t('Day 61+ sessions')} value={learning.day61Sessions} />
          <StatCard label={t('Push subscribers')} value={learning.pushSubscriptions} />
          <StatCard label={t('Achievements unlocked')} value={learning.achievements} />
        </div>
      </section>

      <section aria-label={t('Visits')}>
        <SectionTitle icon={<Eye size={15} />} title={t('Visits')} />
        {visits === null ? (
          <Card>
            <p className="text-sm text-slate-400">
              {t('Analytics is still collecting. Visit numbers will appear here once the site_visits table exists and people browse the site.')}
            </p>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <StatCard label={t('Views today')} value={visits.viewsToday} />
              <StatCard label={t('Views (7 days)')} value={visits.views7d} />
              <StatCard label={t('Views (30 days)')} value={visits.views30d} />
              <StatCard label={t('Visitors (30 days)')} value={visits.uniqueSessions30d} />
              <StatCard label={t('Signed-in views (30 days)')} value={visits.signedInViews30d} />
              <StatCard label={t('Guest views (30 days)')} value={visits.guestViews30d} />
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <ListCard
                title={t('Top countries (30 days)')}
                rows={visits.topCountries.map((row) => ({
                  label: countryLabel(row.label, language),
                  count: row.count,
                }))}
              />
              <ListCard title={t('Top pages (30 days)')} rows={visits.topPages} />
              <ListCard
                title={t('Where visitors come from (30 days)')}
                rows={visits.topReferrers.map((row) => ({
                  label: row.label === 'direct' ? t('Direct visit') : row.label,
                  count: row.count,
                }))}
              />
              <ListCard
                title={t('Devices (30 days)')}
                rows={visits.devices.map((row) => ({
                  label:
                    row.label === 'mobile'
                      ? t('Mobile')
                      : row.label === 'tablet'
                        ? t('Tablet')
                        : t('Desktop'),
                  count: row.count,
                }))}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-ivory">
      <span className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-white/[.04] text-accent">
        {icon}
      </span>
      {title}
    </h2>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-4">
      <p className="text-2xl font-semibold text-ivory">{formatStat(value)}</p>
      <p className="mt-1 text-xs leading-snug text-slate-400">{label}</p>
    </Card>
  );
}

function ListCard({ title, rows }: { title: string; rows: LabelCount[] }) {
  const { t } = useSettings();
  return (
    <Card>
      <p className="mb-3 text-sm font-semibold text-ivory">{title}</p>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-400">{t('No data yet')}</p>
      ) : (
        <BarList rows={rows} />
      )}
    </Card>
  );
}

function BarList({ rows }: { rows: LabelCount[] }) {
  const max = rows.reduce((top, row) => Math.max(top, row.count), 0);
  return (
    <ul className="space-y-2">
      {rows.map((row) => (
        <li key={row.label} className="text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-slate-300">{row.label}</span>
            <span className="shrink-0 font-semibold text-ivory">{formatStat(row.count)}</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[.06]">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${barPercent(row.count, max)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
