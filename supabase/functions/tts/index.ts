// Supabase Edge Function: Korean speech audio for one short piece of text.
//
// Returns audio/mpeg. The browser cannot always fetch Google's audio directly, so this runs on the server.
// Providers, tried in order:
//   1. Google Cloud Text-to-Speech when the secret GOOGLE_TRANSLATE_API_KEY is set (official; needs the
//      Text-to-Speech API enabled on that key's project).
//   2. Google's public translate_tts endpoint, fetched from the server (no key; not an official API).
//
// Access is restricted to signed-in students: the caller's Supabase access token is verified
// against the Auth API, the public anon key alone is not enough, and each user is rate limited.
// Guests fall back to the browser's own audio paths in the app instead of this endpoint.

const ALLOWED_ORIGINS = new Set([
  'https://hangul60.pages.dev',
  'https://saifbro01.github.io',
]);

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('Origin') ?? '';
  const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) || local ? origin : 'https://hangul60.pages.dev',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

const MAX_CHARS = 200;
const RATE_LIMIT = 180;
const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

/** Returns the caller's user id when the access token is a valid signed-in session, else null. */
async function requireUser(req: Request): Promise<string | null> {
  const header = req.headers.get('Authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  if (!token || !supabaseUrl || !anonKey || token === anonKey) return null;
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string };
    return user.id ?? null;
  } catch {
    return null;
  }
}

/** Sliding-window cap per user, so one account cannot burn the shared audio quota. */
function rateLimited(userId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(userId, recent);
  return recent.length > RATE_LIMIT;
}
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

function json(body: unknown, status = 200, req?: Request): Response {
  const headers = req ? corsHeaders(req) : { 'Access-Control-Allow-Origin': 'https://hangul60.pages.dev' };
  return new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
}

function audio(bytes: ArrayBuffer | Uint8Array | ReadableStream<Uint8Array>, req: Request): Response {
  return new Response(bytes, { headers: { ...corsHeaders(req), 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400' } });
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function viaGoogleCloudTts(text: string, key: string): Promise<Uint8Array> {
  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: 'ko-KR', name: 'ko-KR-Standard-A' },
      audioConfig: { audioEncoding: 'MP3' },
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.audioContent) throw new Error(data?.error?.message ?? `status ${res.status}`);
  return base64ToBytes(data.audioContent as string);
}

async function viaPublicTts(text: string): Promise<ReadableStream<Uint8Array>> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ko&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, { headers: { 'User-Agent': BROWSER_UA, Referer: 'https://translate.google.com/' } });
  const type = res.headers.get('content-type') ?? '';
  if (!res.ok || !type.startsWith('audio') || !res.body) {
    throw new Error(`status ${res.status}, type ${type || 'none'}`);
  }
  return res.body;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405, req);

  const userId = await requireUser(req);
  if (!userId) return json({ error: 'Sign in required.' }, 401, req);
  if (rateLimited(userId)) return json({ error: 'Too many requests. Please wait a moment.' }, 429, req);

  let body: { text?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Send JSON with text.' }, 400, req);
  }
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (!text) return json({ error: 'Nothing to speak.' }, 400, req);
  if (text.length > MAX_CHARS) return json({ error: `Keep it under ${MAX_CHARS} characters.` }, 400, req);

  const failures: string[] = [];
  const key = Deno.env.get('GOOGLE_TRANSLATE_API_KEY');
  if (key) {
    try {
      return audio(await viaGoogleCloudTts(text, key), req);
    } catch (e) {
      failures.push(`google-cloud-tts: ${e instanceof Error ? e.message : 'unknown error'}`);
    }
  }
  try {
    return audio(await viaPublicTts(text), req);
  } catch (e) {
    failures.push(`public-tts: ${e instanceof Error ? e.message : 'unknown error'}`);
  }
  return json({ error: `Audio unavailable (${failures.join('; ')})` }, 502, req);
});
