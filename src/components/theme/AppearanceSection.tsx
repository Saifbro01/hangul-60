import { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useSettings } from '../../contexts/SettingsContext';
import { contrastRatio, isHexColor, normalizeHex, type CustomTheme, type ThemeId } from '../../lib/theme';
import { Button, Card, Tag } from '../ui';
import { Lock } from 'lucide-react';
import { useProgress } from '../../contexts/ProgressContext';
import { XP_THEME_LOCKS } from '../../lib/rewards';
import { totalXp } from '../../utils/progressState';

const CUSTOM_FIELDS: { key: keyof CustomTheme; label: string; hint: string }[] = [
  { key: 'accent', label: 'Primary accent', hint: 'Buttons, links, highlights' },
  { key: 'accentSecondary', label: 'Secondary accent', hint: 'Glows, tags, Korean accents' },
  { key: 'background', label: 'Background', hint: 'Page background' },
  { key: 'surface', label: 'Card / surface', hint: 'Cards & glass surfaces' },
  { key: 'text', label: 'Text colour', hint: 'Body text' },
];

/** Live mini-preview showing background, surface, accent, secondary, text, muted, border, gradient, glow + success/warning/error. */
function LivePreview() {
  const { tokens } = useTheme();
  const { t } = useSettings();
  return (
    <div className="glass panel-sheen space-y-3 rounded-3xl p-5" style={{ background: tokens.surface, borderColor: tokens.border, color: tokens.text }}>
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow" style={{ color: tokens.accent }}>{t('Live preview')}</p>
        <Tag tone="accent">{tokens.accent}</Tag>
      </div>
      <p className="text-sm" style={{ color: tokens.text }}>The quick brown fox · 빠른 갈색 여우 · দ্রুত বাদামী শিয়াল</p>
      <p className="text-xs" style={{ color: tokens.muted }}>{t('Muted text stays readable on your background.')}</p>
      <div className="flex flex-wrap gap-2">
        <span className="inline-flex min-h-9 items-center rounded-xl px-3 py-1.5 text-xs font-bold" style={{ background: `linear-gradient(135deg, ${tokens.gradientStart}, ${tokens.gradientEnd})`, color: tokens.background }}>{t('Accent')}</span>
        <span className="inline-flex min-h-9 items-center rounded-xl border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: tokens.border, color: tokens.accentSecondary }}>{t('Secondary')}</span>
        <span className="inline-flex min-h-9 items-center rounded-xl px-3 py-1.5 text-xs font-semibold" style={{ background: tokens.accent, color: tokens.background, boxShadow: `0 0 18px ${tokens.glow}` }}>{t('Primary')}</span>
      </div>
      <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
        <span style={{ color: tokens.success }}>● {t('Success')}</span>
        <span style={{ color: tokens.warning }}>● {t('Warning')}</span>
        <span style={{ color: tokens.error }}>● {t('Error')}</span>
      </div>
    </div>
  );
}

export function AppearanceSection() {
  const { t } = useSettings();
  const { preset, custom, presets, tokens, isDefault, setPreset, setCustom, clearCustom, resetToDefault, apply } = useTheme();
  const { state } = useProgress();
  const xp = totalXp(state);
  const [hexDraft, setHexDraft] = useState<Partial<Record<keyof CustomTheme, string>>>({});
  const [savedNote, setSavedNote] = useState<string | null>(null);

  const contrastTextBg = contrastRatio(tokens.text, tokens.background);
  const contrastAccentBg = contrastRatio(tokens.accent, tokens.background);
  const contrastOk = contrastTextBg >= 4.5;

  return (
    <section aria-labelledby="appearance-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">{t('Appearance')}</p>
          <h2 id="appearance-heading" className="mt-1 text-2xl font-semibold text-ivory">{t('Theme & colours')}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            {t('Customize colours only. Layout, glassmorphism, animations, spacing and typography stay exactly the same. Your pick applies instantly, shows live before saving, and is saved on this device.')}
          </p>
        </div>
        {isDefault ? <Tag tone="muted">{t('Default theme')}</Tag> : <Tag tone="accent">{t('Customized')}</Tag>}
      </div>

      {/* Preset cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {presets.map((p) => {
          const selected = preset === p.id;
          const xpNeeded = XP_THEME_LOCKS[p.id];
          const locked = xpNeeded !== undefined && xp < xpNeeded && !selected;
          return (
            <button
              key={p.id}
              type="button"
              disabled={locked}
              onClick={() => { setPreset(p.id as ThemeId); setSavedNote(null); }}
              aria-pressed={selected}
              className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                selected ? 'border-accent/60 bg-accent/[.08]' : 'border-white/10 bg-white/[.025] hover:border-accent/30 hover:bg-white/[.05]'
              }`}
            >
              {selected && <span className="absolute right-3 top-3 rounded-full border border-accent/40 bg-accent/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-accent">{t('Selected')}</span>}
              {locked && <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-slate-300"><Lock size={10} /> {xpNeeded} XP</span>}
              <div className="flex items-center gap-1.5">
                {p.swatches.map((c) => (
                  <span key={c} className="h-7 w-7 rounded-lg border border-white/10" style={{ background: c }} aria-hidden="true" />
                ))}
              </div>
              <p className="mt-3 text-sm font-semibold text-ivory">{t(p.name)}</p>
              <p className="mt-0.5 text-xs text-slate-400">{t(p.description)}</p>
              {locked && <p className="mt-1 text-[11px] font-semibold text-accent">{t('Unlock in the Rewards Shop at {n} XP', { n: xpNeeded })}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden="true">
                {[p.background, p.surface, p.accent, p.accentSecondary, p.text, p.muted, p.success, p.warning, p.error].map((c, i) => (
                  <span key={i} className="h-3 w-3 rounded-full border border-white/10" style={{ background: c }} />
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom colour controls */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-ivory">{t('Custom colours')}</h3>
            <p className="text-xs text-slate-400">{t('Adjust the five core colours. A proper colour picker + HEX input. Changes apply live.')}</p>
          </div>
          {custom && <Button variant="ghost" onClick={() => { clearCustom(); setSavedNote(null); }}>{t('Reset custom to preset')}</Button>}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTOM_FIELDS.map(({ key, label, hint }) => {
            const current =
              custom?.[key] ??
              (key === 'accent'
                ? tokens.accent
                : key === 'accentSecondary'
                  ? tokens.accentSecondary
                  : key === 'background'
                    ? tokens.background
                    : key === 'surface'
                      ? tokens.surface
                      : tokens.text);
            const value = normalizeHex(current);
            const draft = hexDraft[key] ?? value;
            const valid = isHexColor(draft);
            return (
              <div key={key} className="rounded-xl border border-white/10 bg-white/[.025] p-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={`color-${key}`} className="text-xs font-semibold text-ivory">{t(label)}</label>
                  <span className="text-[10px] text-slate-500">{t(hint)}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    id={`color-${key}`}
                    type="color"
                    value={value}
                    onChange={(e) => { setCustom(key, e.target.value); setHexDraft((d) => ({ ...d, [key]: e.target.value })); setSavedNote(null); }}
                    className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-white/10 bg-transparent p-0.5"
                    aria-label={t('{label} colour picker', { label: t(label) })}
                  />
                  <input
                    type="text"
                    inputMode="text"
                    spellCheck={false}
                    value={draft}
                    placeholder="#a1b2c3"
                    onChange={(e) => {
                      const v = e.target.value;
                      setHexDraft((d) => ({ ...d, [key]: v }));
                      if (isHexColor(v)) { setCustom(key, v); setSavedNote(null); }
                    }}
                    onBlur={(e) => { if (isHexColor(e.target.value)) { setCustom(key, e.target.value); setHexDraft((d) => ({ ...d, [key]: normalizeHex(e.target.value) })); } }}
                    className={`min-h-10 w-full rounded-lg border bg-ink px-3 py-2 font-mono text-sm text-ivory outline-none focus:border-accent ${valid ? 'border-white/10' : 'border-red-400/60'}`}
                    aria-label={t('{label} HEX value', { label: t(label) })}
                    aria-invalid={!valid}
                  />
                </div>
                {!valid && <p className="mt-1 text-[11px] text-red-300">{t('Use a valid HEX colour, e.g. #a1b2c3.')}</p>}
              </div>
            );
          })}
        </div>

        {/* contrast / accessibility readout */}
        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className={`rounded-lg border px-2 py-1 font-semibold ${contrastOk ? 'border-emerald-300/30 text-emerald-200' : 'border-amber-300/30 text-amber-200'}`}>
            {contrastOk ? t('Text/Background contrast {n}:1 ✓ AA', { n: contrastTextBg.toFixed(2) }) : t('Text/Background contrast {n}:1 ⚠ low', { n: contrastTextBg.toFixed(2) })}
          </span>
          <span className="rounded-lg border border-white/10 px-2 py-1 text-slate-400">{t('Accent/Background {n}:1', { n: contrastAccentBg.toFixed(2) })}</span>
        </div>
      </Card>

      {/* Live preview */}
      <LivePreview />

      {/* Apply / Save + Reset */}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => { apply(); setSavedNote(t('Theme applied & saved.')); }}>{t('Apply / Save')}</Button>
        <Button variant="secondary" onClick={() => { resetToDefault(); setHexDraft({}); setSavedNote(t('Reset to default theme.')); }}>{t('Reset to Default')}</Button>
        {savedNote && <span role="status" className="text-xs font-medium text-jade">{savedNote}</span>}
      </div>

      <p className="text-[11px] leading-relaxed text-slate-500">
        {t('Saved in')} <code className="text-slate-400">localStorage</code> (<code className="text-slate-400">hangul60:theme</code>); {t('works for guests and signed-in users; restores after reload. Your learning progress is never touched. Reduced-motion and accessible focus are preserved.')}
      </p>
    </section>
  );
}

export default AppearanceSection;
