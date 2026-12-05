import { Link } from 'react-router-dom';
import { ArrowLeft, Palette } from 'lucide-react';
import { Card } from '../components/ui';
import { AppearanceSection } from '../components/theme/AppearanceSection';

/**
 * Settings page. Hosts the Appearance (theme/colour) section.
 * Additive only. Public route so guests and signed-in users both get theme control.
 * No learning progress or user data is touched.
 */
export default function SettingsPage() {
  return (
    <div className="grain relative min-h-dvh bg-ink">
      <div className="aurora-bg" aria-hidden="true" />
      <div className="rule-grid" aria-hidden="true" />
      <main className="relative z-10 mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-11">
        <div className="space-y-6">
          <div>
            <Link to="/profile" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white">
              <ArrowLeft size={16} /> Back
            </Link>
            <p className="eyebrow mt-3 flex items-center gap-2"><Palette size={12} /> Settings</p>
            <h1 className="mt-1 text-[2.2rem] font-semibold leading-tight text-ivory md:text-[2.4rem]">Settings</h1>
            <p className="mt-2 text-sm text-slate-400">Personalize appearance. Nothing else is changed.</p>
          </div>

          <Card className="p-6 md:p-7">
            <AppearanceSection />
          </Card>

          <div className="flex flex-wrap gap-3 text-sm">
            <Link to="/dashboard" className="text-accent hover:underline">Go to dashboard</Link>
            <Link to="/" className="text-accent hover:underline">Home</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
