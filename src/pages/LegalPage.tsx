import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { Card } from '../components/ui';

type Section = { heading: string; body: string[] };

const PRIVACY: Section[] = [
  {
    heading: 'What we collect',
    body: [
      'If you create an account: your email address, display name, optional avatar choice, and language preference.',
      'Learning data: lesson progress, quiz scores, XP, streaks, bookmarks, revision cards and study minutes. This is what makes the dashboard, revision and certificates work.',
      'Device settings: theme, audio voice and speed, reminder time, and advertising consent are stored in your browser (localStorage).',
      'Anonymous visit statistics: which page was viewed (path only, never the full link), the hostname you arrived from, interface language, coarse device type (phone, tablet or desktop), country code, whether you were signed in, and a random session id that disappears when the tab closes. No IP address, no cookies, no user id and no third-party analytics tracker are involved, and browsers sending Do Not Track are not counted.',
    ],
  },
  {
    heading: 'Where it is stored',
    body: [
      'Signed-in accounts are stored in Supabase (authentication and database). Row-level security limits every row to its owner.',
      'If you use the app without signing in, progress stays in your browser only.',
      'Anonymous visit statistics are stored in our own Supabase database so we can see how many people use the site and where they come from. They cannot be read through the public app, and we do not sell personal data.',
    ],
  },
  {
    heading: 'Advertising',
    body: [
      'The app is ad-free by default. Optional Google AdSense placements render only when the site owner configures them and you accept the advertising prompt.',
      'If ads are enabled, Google and its partners may use cookies or device identifiers to serve and measure ads. You can reject ads and keep every learning feature.',
      'You can change your choice later by clearing the site data for hangul60.pages.dev (the consent is stored under hangul60:adsConsent).',
    ],
  },
  {
    heading: 'Your choices',
    body: [
      'You can export your progress as JSON, import it on another device, or delete all learning data from Profile.',
      'To remove the account email itself, send a request through the project issue tracker (link below). We will confirm when it is removed.',
      'You can ask what data is stored about you and request a copy or correction through the same channel.',
    ],
  },
  {
    heading: 'Children and retention',
    body: [
      'The course is not directed at children under 13. Do not create an account for a child under 13.',
      'Learning data stays while your account exists. Deleting it in Profile removes progress, quiz attempts, bookmarks and study history.',
    ],
  },
  {
    heading: 'Changes and contact',
    body: [
      'If this policy changes, the effective date below changes with it. Continued use after an update means you accept the new version.',
      'Questions or requests: open an issue at github.com/Saifbro01/hangul-60.',
    ],
  },
];

const TERMS: Section[] = [
  {
    heading: 'The service',
    body: [
      'HANGUL 60 is a self-study Korean course: 60 guided days, reading, listening, speaking and short tests.',
      'The course is educational material, not a certified examination. We do not guarantee fluency, TOPIK scores, visas or employment outcomes.',
    ],
  },
  {
    heading: 'Your account',
    body: [
      'Keep your password private. You are responsible for activity under your account.',
      'Use a real email you control so password resets and verification work.',
      'You may delete your learning data at any time from Profile.',
    ],
  },
  {
    heading: 'Acceptable use',
    body: [
      'Do not abuse, overload or attempt to break the service, scrape it at scale, or resell the course content.',
      'Do not upload unlawful content or use the app to harass other people.',
      'We may suspend accounts that attack the service or infringe content rights.',
    ],
  },
  {
    heading: 'Content and ownership',
    body: [
      'Lesson text, audio guidance, design and code belong to their respective owners. Personal study use is allowed; republishing the course as your own is not.',
      'Korean example sentences are provided for learning. Native-speaker variation exists; polite Seoul speech is the reference.',
    ],
  },
  {
    heading: 'Availability and liability',
    body: [
      'The app is provided as is, without warranties. Features may change, break or be removed.',
      'To the extent permitted by law, the operator is not liable for indirect loss, lost progress, missed exams or lost income.',
      'Cloud sync depends on Supabase availability and your connection; the app keeps a local copy when sync fails.',
    ],
  },
  {
    heading: 'Third parties and changes',
    body: [
      'The app may link to third-party sites or show optional ads. Their terms and privacy policies apply to them.',
      'We may update these terms; the effective date below shows the current version. Continued use means acceptance.',
    ],
  },
  {
    heading: 'Contact',
    body: ['Questions about these terms: open an issue at github.com/Saifbro01/hangul-60.'],
  },
];

const BN_SUMMARY: Record<'privacy' | 'terms', string> = {
  privacy:
    'সারসংক্ষেপ: অ্যাকাউন্ট থাকলে ইমেইল, নাম, অ্যাভাটার ও শেখার অগ্রগতি Supabase-এ সংরক্ষিত হয়। অ্যাকাউন্ট না থাকলে সব শুধু আপনার ব্রাউজারে থাকে। সাইটে কতজন আসছেন ও কোথা থেকে আসছেন বোঝার জন্য নাম-পরিচয় ছাড়া বেনামি ভিজিট পরিসংখ্যান (পেজ, দেশ, ডিভাইসের ধরন) রাখা হয় — কোনো IP ঠিকানা বা কুকি রাখা হয় না। কোনো ডেটা বিক্রি করা হয় না। বিজ্ঞাপন ঐচ্ছিক এবং সম্মতি ছাড়া চালু হয় না। Profile থেকে যেকোনো সময় শেখার ডেটা মুছে ফেলা যায়।',
  terms:
    'সারসংক্ষেপ: HANGUL 60 একটি স্ব-শিক্ষার কোর্স; ফ্লুয়েন্সি বা পরীক্ষার ফলাফলের নিশ্চয়তা নেই। পাসওয়ার্ড গোপন রাখুন, কোর্সের কনটেন্ট নিজের নামে প্রকাশ করবেন না, এবং সেবার ক্ষতি করার চেষ্টা করবেন না। সেবা "যেমন আছে" তেমনই দেওয়া হয়।',
};

export default function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const isPrivacy = kind === 'privacy';
  const sections = isPrivacy ? PRIVACY : TERMS;

  return (
    <div className="grain relative min-h-dvh bg-ink">
      <div className="aurora-bg" aria-hidden="true" />
      <div className="rule-grid" aria-hidden="true" />
      <main id="main-content" tabIndex={-1} className="relative z-10 mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-12">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="mt-6 flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
            {isPrivacy ? <ShieldCheck size={20} /> : <FileText size={20} />}
          </span>
          <div>
            <p className="eyebrow">{isPrivacy ? 'Privacy' : 'Terms'}</p>
            <h1 className="mt-1 text-[2rem] font-semibold leading-tight text-ivory md:text-[2.4rem]">
              {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
            </h1>
            <p className="mt-2 text-sm text-slate-400">Effective 16 December 2026 · HANGUL 60</p>
          </div>
        </div>

        <Card className="mt-7 border-accent/20 bg-accent/[.04] p-5">
          <p className="text-sm leading-relaxed text-[#d8cfbd]">{BN_SUMMARY[kind]}</p>
          <p className="mt-2 text-[11px] text-[#8f897d]">
            This summary is for convenience. The English text below is the full version.
          </p>
        </Card>

        <div className="mt-7 space-y-6">
          {sections.map((section, index) => (
            <section key={section.heading}>
              <h2 className="text-lg font-semibold text-ivory">
                {index + 1}. {section.heading}
              </h2>
              <div className="mt-2 space-y-2">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed text-[#a9a295]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap gap-4 border-t border-white/[.07] pt-5 text-sm">
          <Link to={isPrivacy ? '/terms' : '/privacy'} className="font-semibold text-accent hover:underline">
            {isPrivacy ? 'Read the Terms of Use' : 'Read the Privacy Policy'}
          </Link>
          <a
            href="https://github.com/Saifbro01/hangul-60/issues"
            target="_blank"
            rel="noreferrer"
            className="text-slate-400 hover:text-white"
          >
            Contact the project
          </a>
          <Link to="/dashboard" className="text-slate-400 hover:text-white">
            Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
