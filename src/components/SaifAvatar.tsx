import type { PetSpecies } from '../types';

/**
 * The learner's pet (tiger Horangi by default; cat, dog, rabbit, panda or
 * fox) with XP-shop outfits. Inline SVG, works offline.
 */
const PALETTE: Record<PetSpecies, { face: string; ear: string; inner: string; muzzle: string }> = {
  tiger: { face: '#fbbf24', ear: '#f59e0b', inner: '#fde68a', muzzle: '#fffbeb' },
  cat: { face: '#cbd5e1', ear: '#94a3b8', inner: '#fda4af', muzzle: '#f8fafc' },
  dog: { face: '#d6a05a', ear: '#92400e', inner: '#fde68a', muzzle: '#fef3c7' },
  rabbit: { face: '#f1f5f9', ear: '#e2e8f0', inner: '#fda4af', muzzle: '#ffffff' },
  panda: { face: '#f8fafc', ear: '#1f2937', inner: '#374151', muzzle: '#ffffff' },
  fox: { face: '#fb923c', ear: '#ea580c', inner: '#ffedd5', muzzle: '#fff7ed' },
};

export function HorangiAvatar({
  outfitId,
  framed = false,
  className = 'h-20 w-20',
  name = 'Horangi',
  mood = 'happy',
  species = 'tiger',
}: {
  outfitId?: string | null;
  framed?: boolean;
  className?: string;
  name?: string;
  mood?: 'happy' | 'okay' | 'sad' | 'new';
  species?: PetSpecies;
}) {
  const c = PALETTE[species];
  return (
    <span
      className={`inline-grid place-items-center rounded-full ${
        framed
          ? 'bg-gradient-to-br from-amber-200 via-yellow-500 to-amber-700 p-1 shadow-[0_0_24px_rgba(245,197,66,.55)]'
          : ''
      }`}
    >
      <svg viewBox="0 0 120 120" role="img" aria-label={name} className={`${className} shrink-0`}>
        {/* Ears, per species */}
        {(species === 'tiger' || species === 'panda') && (
          <>
            <circle cx="28" cy="26" r="13" fill={c.ear} />
            <circle cx="92" cy="26" r="13" fill={c.ear} />
            <circle cx="28" cy="26" r="6" fill={c.inner} />
            <circle cx="92" cy="26" r="6" fill={c.inner} />
          </>
        )}
        {(species === 'cat' || species === 'fox') && (
          <>
            <path d="M22 44 L30 12 L52 30 Z" fill={c.ear} />
            <path d="M98 44 L90 12 L68 30 Z" fill={c.ear} />
            <path d="M29 36 L33 20 L45 29 Z" fill={c.inner} />
            <path d="M91 36 L87 20 L75 29 Z" fill={c.inner} />
          </>
        )}
        {species === 'dog' && (
          <>
            <ellipse cx="18" cy="52" rx="11" ry="24" fill={c.ear} transform="rotate(14 18 52)" />
            <ellipse cx="102" cy="52" rx="11" ry="24" fill={c.ear} transform="rotate(-14 102 52)" />
          </>
        )}
        {species === 'rabbit' && (
          <>
            <ellipse cx="40" cy="16" rx="9" ry="18" fill={c.ear} transform="rotate(-8 40 16)" />
            <ellipse cx="80" cy="16" rx="9" ry="18" fill={c.ear} transform="rotate(8 80 16)" />
            <ellipse cx="40" cy="18" rx="4" ry="12" fill={c.inner} transform="rotate(-8 40 18)" />
            <ellipse cx="80" cy="18" rx="4" ry="12" fill={c.inner} transform="rotate(8 80 18)" />
          </>
        )}
        {/* Face */}
        <circle cx="60" cy="62" r="44" fill={c.face} />
        {species === 'tiger' && (
          <path d="M60 20v12M42 24l5 10M78 24l-5 10" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
        )}
        {species === 'panda' && (
          <>
            <ellipse cx="44" cy="58" rx="10" ry="13" fill="#1f2937" transform="rotate(-18 44 58)" />
            <ellipse cx="76" cy="58" rx="10" ry="13" fill="#1f2937" transform="rotate(18 76 58)" />
          </>
        )}
        {species === 'dog' && <circle cx="82" cy="48" r="13" fill="#b45309" opacity="0.55" />}
        <ellipse cx="60" cy="82" rx="22" ry="15" fill={c.muzzle} />
        <circle cx="44" cy="58" r="5" fill={species === 'panda' ? '#fff' : '#1f2937'} />
        <circle cx="76" cy="58" r="5" fill={species === 'panda' ? '#fff' : '#1f2937'} />
        {species !== 'panda' && (
          <>
            <circle cx="46" cy="56" r="1.8" fill="#fff" />
            <circle cx="78" cy="56" r="1.8" fill="#fff" />
          </>
        )}
        <path d="M55 76h10l-5 6z" fill={species === 'dog' ? '#1f2937' : '#e11d48'} />
        {mood === 'sad' ? (
          <path d="M48 92c4-4 8-5 12-5s8 1 12 5" stroke="#92400e" strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M60 82v4M60 86c-3 4-9 4-12 1M60 86c3 4 9 4 12 1" stroke="#92400e" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
        {mood === 'sad' && species !== 'panda' && (
          <path d="M38 48l10 4M82 48l-10 4" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {(species === 'cat' || species === 'fox') && (
          <path d="M14 76h20M16 84l18-3M106 76H86M104 84l-18-3" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
        )}
        {species === 'rabbit' && <rect x="55" y="88" width="10" height="8" rx="2" fill="#fff" stroke="#cbd5e1" />}
        <circle cx="32" cy="74" r="6" fill="#fda4af" opacity="0.8" />
        <circle cx="88" cy="74" r="6" fill="#fda4af" opacity="0.8" />
        <circle cx="104" cy="80" r="11" fill={c.ear} />
        <circle cx="104" cy="80" r="5" fill={c.inner} />
        {/* XP-shop outfits */}
        {outfitId === 'outfit-cap' && (
          <g>
            <path d="M28 34a34 34 0 0 1 64 0z" fill="#2563eb" />
            <ellipse cx="92" cy="36" rx="18" ry="6" fill="#1d4ed8" />
            <text x="60" y="30" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">서울</text>
          </g>
        )}
        {outfitId === 'outfit-hanbok' && (
          <g>
            <path d="M22 108c6-14 20-20 38-20s32 6 38 20z" fill="#0f766e" />
            <path d="M60 88l-14 20h28z" fill="#f43f5e" />
            <path d="M46 108l14-20 14 20" stroke="#fde68a" strokeWidth="4" fill="none" />
          </g>
        )}
        {outfitId === 'outfit-crown' && (
          <g>
            <path d="M34 30l8-18 12 12 6-20 6 20 12-12 8 18z" fill="#facc15" stroke="#b45309" strokeWidth="2" />
            <circle cx="60" cy="22" r="4" fill="#e11d48" />
            <circle cx="42" cy="26" r="3" fill="#2563eb" />
            <circle cx="78" cy="26" r="3" fill="#059669" />
          </g>
        )}
        {outfitId !== 'outfit-hanbok' && (
          <>
            <circle cx="60" cy="104" r="11" fill="#7c3aed" />
            <text x="60" y="109" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">한</text>
          </>
        )}
      </svg>
    </span>
  );
}
