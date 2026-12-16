/**
 * Shareable progress card — pure data helpers plus canvas drawing.
 *
 * The card is generated entirely on the device (1200×630 PNG, the size
 * Facebook/WhatsApp previews like). No stats leave the browser unless the
 * learner taps Share/Download themselves. The learner's pet (species,
 * outfit and name) is drawn with canvas primitives mirroring the inline
 * SVG pet avatar, so the exported image shows off their pet.
 */

export const SITE_URL = 'https://hangul60.pages.dev/';
export const SITE_LABEL = 'hangul60.pages.dev';
export const SHARE_CARD_WIDTH = 1200;
export const SHARE_CARD_HEIGHT = 630;

export interface ShareCardData {
  name: string;
  /** Pet shown off on the card. */
  petName: string;
  petSpecies: string;
  petKorean: string;
  outfitId: string | null;
  streak: number;
  xp: number;
  lessonsDone: number;
  totalLessons: number;
  /** 0–100 course completion. */
  percent: number;
  level: number;
  levelLabelEn: string;
  levelLabelBn: string;
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

/**
 * A friendly level from lessons completed. Not an official TOPIK level —
 * the top band simply says the course is finished and TOPIK I is next.
 */
export function levelForLessons(lessonsDone: number): {
  level: number;
  levelLabelEn: string;
  levelLabelBn: string;
} {
  const done = clampInt(lessonsDone, 0, 60);
  if (done >= 60) return { level: 5, levelLabelEn: 'Course graduate · TOPIK I ready', levelLabelBn: 'কোর্স শেষ · TOPIK I-এর জন্য তৈরি' };
  if (done >= 45) return { level: 4, levelLabelEn: 'Confident speaker', levelLabelBn: 'আত্মবিশ্বাসী বক্তা' };
  if (done >= 30) return { level: 3, levelLabelEn: 'Halfway hero', levelLabelBn: 'অর্ধেক পথের নায়ক' };
  if (done >= 15) return { level: 2, levelLabelEn: 'Building sentences', levelLabelBn: 'বাক্য গড়ছেন' };
  if (done >= 1) return { level: 1, levelLabelEn: 'Hangul foundations', levelLabelBn: 'হাঙ্গুলের ভিত্তি' };
  return { level: 1, levelLabelEn: 'Just starting', levelLabelBn: 'সবে শুরু' };
}

export function buildShareCardData(input: {
  name: string;
  streak: number;
  xp: number;
  lessonsDone: number;
  totalLessons?: number;
  petName?: string;
  petSpecies?: string;
  petKorean?: string;
  outfitId?: string | null;
}): ShareCardData {
  const totalLessons = clampInt(input.totalLessons ?? 60, 1, 1000);
  const lessonsDone = clampInt(input.lessonsDone, 0, totalLessons);
  const name = input.name.trim().slice(0, 40) || 'Learner';
  return {
    name,
    petName: (input.petName ?? 'Horangi').trim().slice(0, 24) || 'Horangi',
    petSpecies: input.petSpecies ?? 'tiger',
    petKorean: input.petKorean ?? '호랑이',
    outfitId: input.outfitId ?? null,
    streak: clampInt(input.streak, 0, 100000),
    xp: clampInt(input.xp, 0, 10000000),
    lessonsDone,
    totalLessons,
    percent: Math.round((lessonsDone / totalLessons) * 100),
    ...levelForLessons(lessonsDone),
  };
}

/** Caption that travels with the card (Web Share text / clipboard). */
export function shareCardText(data: ShareCardData, language: 'en' | 'bn'): string {
  if (language === 'bn') {
    return `আমি Hangul 60-তে কোরিয়ান শিখছি! ${data.lessonsDone}/${data.totalLessons} লেসন শেষ, ${data.streak} দিনের স্ট্রিক, ${data.xp} XP — লেভেল ${data.level} (${data.levelLabelBn})। আপনিও শুরু করুন: ${SITE_URL}`;
  }
  return `I'm learning Korean with Hangul 60! ${data.lessonsDone}/${data.totalLessons} lessons done, ${data.streak}-day streak, ${data.xp} XP — Level ${data.level} (${data.levelLabelEn}). Start free: ${SITE_URL}`;
}

/** Facebook sharer link for the public site (no personal data in the URL). */
export function facebookShareUrl(url: string = SITE_URL): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}

export function shareCardFilename(date: Date = new Date()): string {
  return `hangul60-progress-${date.toISOString().slice(0, 10)}.png`;
}

// ---------------------------------------------------------------------------
// Canvas drawing
// ---------------------------------------------------------------------------

type Ctx = CanvasRenderingContext2D;

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx: Ctx, x: number, y: number, r: number, fill: string): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

const PET_CANVAS: Record<string, { face: string; ear: string; inner: string }> = {
  tiger: { face: '#fbbf24', ear: '#f59e0b', inner: '#fde68a' },
  cat: { face: '#cbd5e1', ear: '#94a3b8', inner: '#fda4af' },
  dog: { face: '#d6a05a', ear: '#92400e', inner: '#fde68a' },
  rabbit: { face: '#f1f5f9', ear: '#e2e8f0', inner: '#fda4af' },
  panda: { face: '#f8fafc', ear: '#1f2937', inner: '#374151' },
  fox: { face: '#fb923c', ear: '#ea580c', inner: '#ffedd5' },
};

/**
 * The learner's pet, drawn in a 120×120 box at (x, y) scaled to `size` —
 * species colours/ears and XP-shop outfit mirroring the SVG pet avatar.
 */
export function drawPet(
  ctx: Ctx,
  x: number,
  y: number,
  size: number,
  species = 'tiger',
  outfitId: string | null = null,
): void {
  const c = PET_CANVAS[species] ?? PET_CANVAS.tiger;
  const s = size / 120;
  const px = (v: number) => x + v * s;
  const py = (v: number) => y + v * s;
  const pr = (v: number) => v * s;

  // Ears, per species
  if (species === 'rabbit') {
    for (const ex of [40, 80]) {
      ctx.beginPath();
      ctx.ellipse(px(ex), py(16), pr(9), pr(18), 0, 0, Math.PI * 2);
      ctx.fillStyle = c.ear;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(px(ex), py(18), pr(4), pr(12), 0, 0, Math.PI * 2);
      ctx.fillStyle = c.inner;
      ctx.fill();
    }
  } else if (species === 'dog') {
    for (const ex of [18, 102]) {
      ctx.beginPath();
      ctx.ellipse(px(ex), py(52), pr(11), pr(24), 0, 0, Math.PI * 2);
      ctx.fillStyle = c.ear;
      ctx.fill();
    }
  } else if (species === 'cat' || species === 'fox') {
    for (const [x1, x2, x3] of [[22, 30, 52], [98, 90, 68]] as const) {
      ctx.beginPath();
      ctx.moveTo(px(x1), py(44));
      ctx.lineTo(px(x2), py(12));
      ctx.lineTo(px(x3), py(30));
      ctx.closePath();
      ctx.fillStyle = c.ear;
      ctx.fill();
    }
  } else {
    circle(ctx, px(28), py(26), pr(13), c.ear);
    circle(ctx, px(92), py(26), pr(13), c.ear);
    circle(ctx, px(28), py(26), pr(6), c.inner);
    circle(ctx, px(92), py(26), pr(6), c.inner);
  }
  // Face
  circle(ctx, px(60), py(62), pr(44), c.face);
  if (species === 'tiger') {
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = pr(5);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px(60), py(20));
    ctx.lineTo(px(60), py(32));
    ctx.moveTo(px(42), py(24));
    ctx.lineTo(px(47), py(34));
    ctx.moveTo(px(78), py(24));
    ctx.lineTo(px(73), py(34));
    ctx.stroke();
  }
  if (species === 'panda') {
    for (const ex of [44, 76]) {
      ctx.beginPath();
      ctx.ellipse(px(ex), py(58), pr(10), pr(13), 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1f2937';
      ctx.fill();
    }
  }
  // Muzzle
  ctx.beginPath();
  ctx.ellipse(px(60), py(82), pr(22), pr(15), 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fffbeb';
  ctx.fill();
  // Eyes
  const eye = species === 'panda' ? '#ffffff' : '#1f2937';
  circle(ctx, px(44), py(58), pr(5), eye);
  circle(ctx, px(76), py(58), pr(5), eye);
  if (species !== 'panda') {
    circle(ctx, px(46), py(56), pr(1.8), '#ffffff');
    circle(ctx, px(78), py(56), pr(1.8), '#ffffff');
  }
  // Nose + smile
  ctx.beginPath();
  ctx.moveTo(px(55), py(76));
  ctx.lineTo(px(65), py(76));
  ctx.lineTo(px(60), py(82));
  ctx.closePath();
  ctx.fillStyle = '#e11d48';
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = pr(3);
  ctx.beginPath();
  ctx.moveTo(px(60), py(82));
  ctx.lineTo(px(60), py(86));
  ctx.moveTo(px(60), py(86));
  ctx.bezierCurveTo(px(57), py(90), px(51), py(90), px(48), py(87));
  ctx.moveTo(px(60), py(86));
  ctx.bezierCurveTo(px(63), py(90), px(69), py(90), px(72), py(87));
  ctx.stroke();
  // Cheeks
  ctx.globalAlpha = 0.8;
  circle(ctx, px(32), py(74), pr(6), '#fda4af');
  circle(ctx, px(88), py(74), pr(6), '#fda4af');
  ctx.globalAlpha = 1;
  // Waving paw
  circle(ctx, px(104), py(80), pr(11), c.ear);
  circle(ctx, px(104), py(80), pr(5), c.inner);
  // XP-shop outfit
  if (outfitId === 'outfit-cap') {
    ctx.beginPath();
    ctx.arc(px(60), py(34), pr(34), Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#2563eb';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px(92), py(36), pr(18), pr(6), 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1d4ed8';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${pr(13)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('서울', px(60), py(24));
  } else if (outfitId === 'outfit-crown') {
    ctx.beginPath();
    const crown: [number, number][] = [[34, 30], [42, 12], [54, 24], [60, 4], [66, 24], [78, 12], [86, 30]];
    crown.forEach(([cx, cy], i) => (i === 0 ? ctx.moveTo(px(cx), py(cy)) : ctx.lineTo(px(cx), py(cy))));
    ctx.closePath();
    ctx.fillStyle = '#facc15';
    ctx.fill();
    circle(ctx, px(60), py(22), pr(4), '#e11d48');
  } else if (outfitId === 'outfit-hanbok') {
    ctx.beginPath();
    ctx.moveTo(px(22), py(108));
    ctx.bezierCurveTo(px(28), py(94), px(42), py(88), px(60), py(88));
    ctx.bezierCurveTo(px(78), py(88), px(92), py(94), px(98), py(108));
    ctx.closePath();
    ctx.fillStyle = '#0f766e';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px(60), py(88));
    ctx.lineTo(px(46), py(108));
    ctx.lineTo(px(74), py(108));
    ctx.closePath();
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
  } else {
    // 한 badge
    circle(ctx, px(60), py(104), pr(11), '#7c3aed');
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${pr(12)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('한', px(60), py(105));
  }
}

/**
 * Draw the full 1200×630 progress card. Bilingual (English + Bangla) so it
 * reads well whoever it is shared with; the learner's UI language only
 * changes which line leads.
 */
export function drawShareCard(canvas: HTMLCanvasElement, data: ShareCardData, language: 'en' | 'bn' = 'en'): void {
  canvas.width = SHARE_CARD_WIDTH;
  canvas.height = SHARE_CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = SHARE_CARD_WIDTH;
  const H = SHARE_CARD_HEIGHT;

  // Background: deep ink with a warm gold glow, matching the app theme.
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#17131f');
  bg.addColorStop(0.55, '#0d0d13');
  bg.addColorStop(1, '#131a17');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W - 180, 60, 40, W - 180, 60, 520);
  glow.addColorStop(0, 'rgba(217,184,120,0.28)');
  glow.addColorStop(1, 'rgba(217,184,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const glow2 = ctx.createRadialGradient(80, H, 40, 80, H, 460);
  glow2.addColorStop(0, 'rgba(131,183,163,0.18)');
  glow2.addColorStop(1, 'rgba(131,183,163,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Gold frame
  ctx.strokeStyle = 'rgba(233,206,160,0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.stroke();

  ctx.textBaseline = 'alphabetic';

  // Brand
  ctx.textAlign = 'left';
  ctx.fillStyle = '#efd9a9';
  ctx.font = '700 34px sans-serif';
  ctx.fillText('ㅎ  Hangul 60', 72, 104);
  ctx.fillStyle = '#a89a7c';
  ctx.font = '700 19px sans-serif';
  ctx.fillText('S E O U L   ·   6 0   D A Y S   ·   বাংলা + ENGLISH', 74, 138);

  // Headline (lead language first, the other underneath)
  const headlineEn = 'My Korean progress';
  const headlineBn = 'আমার কোরিয়ান অগ্রগতি';
  ctx.fillStyle = '#f5efe2';
  ctx.font = '800 64px sans-serif';
  ctx.fillText(language === 'bn' ? headlineBn : headlineEn, 72, 226);
  ctx.fillStyle = '#c9c2b4';
  ctx.font = '600 34px sans-serif';
  ctx.fillText(language === 'bn' ? headlineEn : headlineBn, 74, 276);

  // Name + level
  ctx.fillStyle = '#e8cfa2';
  ctx.font = '700 36px sans-serif';
  const nameLine = data.name.length > 26 ? `${data.name.slice(0, 26)}…` : data.name;
  ctx.fillText(nameLine, 74, 336);
  ctx.fillStyle = '#a9a295';
  ctx.font = '600 27px sans-serif';
  ctx.fillText(
    language === 'bn'
      ? `লেভেল ${data.level} · ${data.levelLabelBn}`
      : `Level ${data.level} · ${data.levelLabelEn}`,
    74,
    376,
  );

  // Stat boxes: streak / XP / lessons
  const stats: { value: string; en: string; bn: string }[] = [
    { value: String(data.streak), en: 'day streak', bn: 'দিনের স্ট্রিক' },
    { value: data.xp.toLocaleString('en-US'), en: 'total XP', bn: 'মোট XP' },
    { value: `${data.lessonsDone}/${data.totalLessons}`, en: 'lessons done', bn: 'লেসন শেষ' },
  ];
  const boxW = 218;
  const boxH = 118;
  const boxY = 412;
  stats.forEach((stat, i) => {
    const x = 72 + i * (boxW + 20);
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    roundRect(ctx, x, boxY, boxW, boxH, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(233,206,160,0.22)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, boxY, boxW, boxH, 22);
    ctx.stroke();
    ctx.fillStyle = '#f5efe2';
    ctx.font = '800 46px sans-serif';
    ctx.fillText(stat.value, x + 24, boxY + 58);
    ctx.fillStyle = '#a9a295';
    ctx.font = '600 21px sans-serif';
    ctx.fillText(language === 'bn' ? stat.bn : stat.en, x + 24, boxY + 92);
  });

  // Progress bar
  const barX = 72;
  const barY = 556;
  const barW = 694;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundRect(ctx, barX, barY, barW, 14, 7);
  ctx.fill();
  if (data.percent > 0) {
    const fill = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    fill.addColorStop(0, '#b98f52');
    fill.addColorStop(1, '#f6e8c8');
    ctx.fillStyle = fill;
    roundRect(ctx, barX, barY, Math.max(14, (barW * data.percent) / 100), 14, 7);
    ctx.fill();
  }

  // Pet + speech line on the right
  drawPet(ctx, 856, 150, 280, data.petSpecies, data.outfitId);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5efe2';
  ctx.font = '700 27px sans-serif';
  ctx.fillText(language === 'bn' ? 'দারুণ এগোচ্ছেন!' : 'Keep going!', 996, 478);
  ctx.fillStyle = '#a9a295';
  ctx.font = '600 22px sans-serif';
  ctx.fillText(`— ${data.petName} · ${data.petKorean}`, 996, 510);

  // Footer branding
  ctx.textAlign = 'right';
  ctx.fillStyle = '#efd9a9';
  ctx.font = '800 30px sans-serif';
  ctx.fillText(SITE_LABEL, W - 72, H - 52);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8f897d';
  ctx.font = '600 21px sans-serif';
  ctx.fillText(
    language === 'bn' ? 'বিনামূল্যে কোরিয়ান শিখুন — প্রতিদিন একটি লেসন' : 'Learn Korean free — one lesson a day',
    72,
    H - 52,
  );
}
