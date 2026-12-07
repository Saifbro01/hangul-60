import type { CSSProperties } from 'react';
import { Check } from 'lucide-react';
import { AVATAR_PRESETS, type AvatarPreset } from '../lib/avatar';

interface AvatarProps {
  preset: AvatarPreset | null;
  initials: string;
  hue: number;
  size?: number;
  className?: string;
}

/** Circular avatar: a chosen pre-designed preset, or a stable coloured initials plate. */
export function Avatar({ preset, initials, hue, size = 40, className = '' }: AvatarProps) {
  const style: CSSProperties = {
    width: `${size}px`,
    height: `${size}px`,
    background: preset
      ? `linear-gradient(145deg, ${preset.from}, ${preset.to})`
      : `linear-gradient(145deg, hsl(${hue} 48% 42%), hsl(${(hue + 46) % 360} 52% 23%))`,
  };

  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,.18)] ${className}`}
      style={style}
      aria-hidden="true"
    >
      {preset ? (
        <span style={{ fontSize: Math.round(size * 0.48), lineHeight: 1 }}>{preset.glyph}</span>
      ) : (
        <span
          className="font-display font-semibold leading-none text-white/95"
          style={{ fontSize: Math.max(11, Math.round(size * 0.36)) }}
        >
          {initials}
        </span>
      )}
    </span>
  );
}

interface AvatarPickerProps {
  selectedId: string | null;
  initials: string;
  hue: number;
  signedIn: boolean;
  onSelect: (id: string | null) => void;
}

/** Gallery of pre-designed avatars. No uploads and no external image requests. */
export function AvatarPicker({ selectedId, initials, hue, signedIn, onSelect }: AvatarPickerProps) {
  return (
    <div className="space-y-4">
      <div
        role="radiogroup"
        aria-label="Pre-designed avatars"
        className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6"
      >
        {AVATAR_PRESETS.map((preset) => {
          const selected = preset.id === selectedId;
          return (
            <button
              key={preset.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={preset.label}
              onClick={() => onSelect(preset.id)}
              className={`group relative flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${
                selected
                  ? 'border-accent bg-accent/[.10]'
                  : 'border-white/10 bg-white/[.02] hover:border-white/25 hover:bg-white/[.05]'
              }`}
            >
              <Avatar preset={preset} initials={initials} hue={hue} size={44} />
              <span
                className={`text-[10px] font-semibold uppercase tracking-[.1em] ${
                  selected ? 'text-accent' : 'text-slate-500 group-hover:text-slate-300'
                }`}
              >
                {preset.label}
              </span>
              {selected && (
                <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-accent text-[#191307]">
                  <Check size={11} strokeWidth={3} aria-hidden="true" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button
          type="button"
          onClick={() => onSelect(null)}
          disabled={!selectedId}
          className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/[.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          Use my initials instead
        </button>
        <span className="text-xs text-slate-500">
          {signedIn ? 'Saved to your account.' : 'Saved on this device.'}
        </span>
      </div>
    </div>
  );
}
