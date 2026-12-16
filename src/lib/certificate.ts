import { encode } from 'uqr';

// Certificate reference ID and share-link encoding.
//
// The ID is derived deterministically from what is already printed on the
// certificate (learner name, completion date, final score), so a share link
// can be checked in the browser by recomputing it: if someone edits the name,
// date or score in the link, the ID no longer matches and the shared view
// says so. It is a tamper-evident reference, not a server-verified credential
// — anyone who knows the three values can recompute the same ID — and the UI
// says exactly that.

export interface CertificateFacts {
  name: string;
  /** Completion date as YYYY-MM-DD. */
  date: string;
  /** Final exam score, whole percent. */
  score: number;
}

const ID_PATTERN = /^H60-[0-9A-Z]{6}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

function normalizeScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  return Math.min(100, Math.max(0, Math.round(score)));
}

/** FNV-1a 32-bit hash; `seed` varies the offset basis for a second pass. */
function fnv1a(text: string, seed: number): number {
  let hash = seed >>> 0;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Deterministic reference ID, e.g. "H60-8K2QX4". Same facts always produce
 * the same ID; changing any fact changes it.
 */
export function certificateId(facts: CertificateFacts): string {
  const base = `${normalizeName(facts.name)}|${facts.date}|${normalizeScore(facts.score)}`;
  // Two independent passes give enough spread for six base-36 characters.
  const combined = fnv1a(base, 0x811c9dc5) * 0x100000000 + fnv1a(base, 0x9e3779b1);
  const code = Math.floor(combined % 36 ** 6)
    .toString(36)
    .toUpperCase()
    .padStart(6, '0');
  return `H60-${code}`;
}

export function isCertificateId(value: string): boolean {
  return ID_PATTERN.test(value);
}

/** Query string for the public share view: #/certificate/share?... */
export function encodeShareParams(facts: CertificateFacts): string {
  const params = new URLSearchParams({
    name: facts.name.trim().replace(/\s+/g, ' '),
    date: facts.date,
    score: String(normalizeScore(facts.score)),
    id: certificateId(facts),
  });
  return params.toString();
}

/** Full share URL for the current deployment (HashRouter, so the route lives in the hash). */
export function buildShareUrl(origin: string, pathname: string, facts: CertificateFacts): string {
  return `${origin}${pathname}#/certificate/share?${encodeShareParams(facts)}`;
}

/**
 * QR code for the share URL, as an SVG path of dark modules on a
 * `size` x `size` grid (quiet-zone border included). Generated locally
 * with uqr — no external QR service — so it prints and works offline.
 * Scanning it opens the public share page, which shows the verified
 * state when the reference ID matches.
 */
export function shareQrPath(url: string): { size: number; path: string } {
  const qr = encode(url, { ecc: 'M', border: 2 });
  let path = '';
  qr.data.forEach((row, y) => {
    row.forEach((dark, x) => {
      if (dark) path += `M${x} ${y}h1v1h-1z`;
    });
  });
  return { size: qr.size, path };
}

export type ShareCheck =
  | { status: 'valid'; facts: CertificateFacts; id: string }
  | { status: 'invalid' };

/**
 * Parse and verify share-link params. Valid only when every field is present
 * and well-formed and the ID recomputes from the other three values.
 */
export function decodeShareParams(params: URLSearchParams): ShareCheck {
  const name = params.get('name')?.trim().replace(/\s+/g, ' ') ?? '';
  const date = params.get('date') ?? '';
  const scoreRaw = params.get('score') ?? '';
  const id = (params.get('id') ?? '').toUpperCase();

  if (!name || name.length > 120) return { status: 'invalid' };
  if (!DATE_PATTERN.test(date) || Number.isNaN(Date.parse(date))) return { status: 'invalid' };
  if (!/^\d{1,3}$/.test(scoreRaw)) return { status: 'invalid' };
  const score = Number(scoreRaw);
  if (score < 0 || score > 100) return { status: 'invalid' };
  if (!isCertificateId(id)) return { status: 'invalid' };

  const facts: CertificateFacts = { name, date, score };
  if (certificateId(facts) !== id) return { status: 'invalid' };
  return { status: 'valid', facts, id };
}
