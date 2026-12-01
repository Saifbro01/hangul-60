// Supabase Edge Function: Korean speech audio for one short piece of text.
//
// Returns audio/mpeg. The browser cannot always fetch Google's audio directly, so this runs on the server.
// Providers, tried in order:
//   1. Google Cloud Text-to-Speech when the secret GOOGLE_TRANSLATE_API_KEY is set (official; needs the
//      Text-to-Speech API enabled on that key's project).
//   2. Google's public translate_tts endpoint, fetched from the server (no key; not an official API).

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const MAX_CHARS = 200;
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}

function audio(bytes: ArrayBuffer | Uint8Array | ReadableStream<Uint8Array>): Response {
  return new Response(bytes, { headers: { ...CORS, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400' } });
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
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);

  let body: { text?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Send JSON with text.' }, 400);
  }
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (!text) return json({ error: 'Nothing to speak.' }, 400);
  if (text.length > MAX_CHARS) return json({ error: `Keep it under ${MAX_CHARS} characters.` }, 400);

  const failures: string[] = [];
  const key = Deno.env.get('GOOGLE_TRANSLATE_API_KEY');
  if (key) {
    try {
      return audio(await viaGoogleCloudTts(text, key));
    } catch (e) {
      failures.push(`google-cloud-tts: ${e instanceof Error ? e.message : 'unknown error'}`);
    }
  }
  try {
    return audio(await viaPublicTts(text));
  } catch (e) {
    failures.push(`public-tts: ${e instanceof Error ? e.message : 'unknown error'}`);
  }
  return json({ error: `Audio unavailable (${failures.join('; ')})` }, 502);
});
