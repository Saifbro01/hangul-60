// Supabase Edge Function: translate text between Korean (ko), Bangla (bn) and English (en).
//
// Uses Google Cloud Translation (official API) when the secret GOOGLE_TRANSLATE_API_KEY is set.
// Without the key it uses Google's public web endpoint, which needs no key but is not an official API
// and may be rate-limited or change. Set the key for a reliable service.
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
  if (!res.ok) throw new Error(data?.error?.message ?? `Google Cloud returned ${res.status}`);
  return data.data.translations[0].translatedText as string;
}

async function viaPublicEndpoint(text: string, from: string, to: string): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`public endpoint returned ${res.status}`);
  const data = (await res.json()) as Array<Array<[string, ...unknown[]]>>;
  return data[0].map((seg) => seg[0]).join('');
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

  try {
    const key = Deno.env.get('GOOGLE_TRANSLATE_API_KEY');
    const translated = key
      ? await viaGoogleCloud(text, from, to, key)
      : await viaPublicEndpoint(text, from, to);
    return json({ translated, provider: key ? 'google-cloud' : 'public-endpoint' });
  } catch (e) {
    const reason = e instanceof Error ? e.message : 'unknown error';
    return json({ error: `Translation failed: ${reason}` }, 502);
  }
});
