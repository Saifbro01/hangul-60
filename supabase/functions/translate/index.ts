// Supabase Edge Function: translate text between Korean (ko), Bangla (bn) and English (en).
//
// Providers, tried in order:
//   1. Google Cloud Translation, only when the secret GOOGLE_TRANSLATE_API_KEY is set (official, reliable).
//   2. Google's public web endpoint (no key; not an official API, may change or be rate-limited).
//   3. MyMemory (no key; free daily limit; lower quality).
// The key stays on the server; the browser never sees it.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const LANGS = new Set(['ko', 'bn', 'en']);
const MAX_CHARS = 500;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}

async function viaGoogleCloud(text: string, from: string, to: string, key: string): Promise<string> {
  const res = await fetch('https://translation.googleapis.com/language/translate/v2', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
    body: JSON.stringify({ q: text, source: from, target: to, format: 'text' }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message ?? `status ${res.status}`);
  return data.data.translations[0].translatedText as string;
}

async function viaPublicEndpoint(text: string, from: string, to: string): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`status ${res.status}`);
  const data = (await res.json()) as Array<Array<[string | null, ...unknown[]] | null> | null>;
  const segments = data?.[0] ?? [];
  const out = segments.map((seg) => (seg && seg[0]) || '').join('');
  if (!out) throw new Error('empty response');
  return out;
}

async function viaMyMemory(text: string, from: string, to: string): Promise<string> {
  const res = await fetch(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`,
  );
  if (!res.ok) throw new Error(`status ${res.status}`);
  const data = (await res.json()) as {
    responseData?: { translatedText?: string };
    responseStatus?: number | string;
    responseDetails?: string;
  };
  const translated = data.responseData?.translatedText ?? '';
  if (String(data.responseStatus) !== '200' || !translated) {
    throw new Error(data.responseDetails || 'no translation returned');
  }
  return translated;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);

  let body: { text?: unknown; from?: unknown; to?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Send JSON with text, from and to.' }, 400);
  }
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const from = typeof body.from === 'string' ? body.from : '';
  const to = typeof body.to === 'string' ? body.to : '';

  if (!text) return json({ error: 'Nothing to translate.' }, 400);
  if (text.length > MAX_CHARS) return json({ error: `Keep it under ${MAX_CHARS} characters.` }, 400);
  if (!LANGS.has(from) || !LANGS.has(to) || from === to) {
    return json({ error: 'Choose two different languages: ko, bn or en.' }, 400);
  }

  const key = Deno.env.get('GOOGLE_TRANSLATE_API_KEY');
  const providers: Array<[string, () => Promise<string>]> = [];
  if (key) providers.push(['google-cloud', () => viaGoogleCloud(text, from, to, key)]);
  providers.push(['google-public', () => viaPublicEndpoint(text, from, to)]);
  providers.push(['mymemory', () => viaMyMemory(text, from, to)]);

  const failures: string[] = [];
  for (const [name, run] of providers) {
    try {
      const translated = await run();
      return json({ translated, provider: name });
    } catch (e) {
      failures.push(`${name}: ${e instanceof Error ? e.message : 'unknown error'}`);
    }
  }
  return json({ error: `Translation failed (${failures.join('; ')})` }, 502);
});
