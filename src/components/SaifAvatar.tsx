/** Saif the tiger with XP-shop outfits. Inline SVG, works offline. */
export function SaifAvatar({
  outfitId,
  framed = false,
  className = 'h-20 w-20',
}: {
  outfitId?: string | null;
  framed?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-grid place-items-center rounded-full ${
        framed
          ? 'bg-gradient-to-br from-amber-200 via-yellow-500 to-amber-700 p-1 shadow-[0_0_24px_rgba(245,197,66,.55)]'
          : ''
      }`}
    >
      <svg viewBox="0 0 120 120" role="img" aria-label="Saif" className={`${className} shrink-0`}>
        <circle cx="28" cy="26" r="13" fill="#f59e0b" />
        <circle cx="92" cy="26" r="13" fill="#f59e0b" />
        <circle cx="28" cy="26" r="6" fill="#fde68a" />
        <circle cx="92" cy="26" r="6" fill="#fde68a" />
        <circle cx="60" cy="62" r="44" fill="#fbbf24" />
        <path d="M60 20v12M42 24l5 10M78 24l-5 10" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="60" cy="82" rx="22" ry="15" fill="#fffbeb" />
        <circle cx="44" cy="58" r="5" fill="#1f2937" />
        <circle cx="76" cy="58" r="5" fill="#1f2937" />
        <circle cx="46" cy="56" r="1.8" fill="#fff" />
        <circle cx="78" cy="56" r="1.8" fill="#fff" />
        <path d="M55 76h10l-5 6z" fill="#e11d48" />
        <path d="M60 82v4M60 86c-3 4-9 4-12 1M60 86c3 4 9 4 12 1" stroke="#92400e" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="32" cy="74" r="6" fill="#fda4af" opacity="0.8" />
        <circle cx="88" cy="74" r="6" fill="#fda4af" opacity="0.8" />
        <circle cx="104" cy="80" r="11" fill="#f59e0b" />
        <circle cx="104" cy="80" r="5" fill="#fde68a" />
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
