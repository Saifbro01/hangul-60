import { useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { Button, Card, useToast } from '../components/ui';
import { KoreanPlayer } from '../components/AudioControls';

type Lang = 'ko' | 'bn' | 'en';

const LANG_NAME: Record<Lang, string> = { ko: 'Korean', bn: 'Bangla', en: 'English' };
// Pairs are listed so that index ^ 1 is the reverse direction.
const PAIRS: Array<[Lang, Lang]> = [
  ['ko', 'bn'],
  ['bn', 'ko'],
  ['ko', 'en'],
  ['en', 'ko'],
];
const MAX_BYTES = 500;
const ENDPOINT = 'https://api.mymemory.translated.net/get';

export default function TranslatorPage() {
  const { show } = useToast();
  const [pair, setPair] = useState(0);
  const [text, setText] = useState('');
  const [output, setOutput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [from, to] = PAIRS[pair];
  const bytes = new TextEncoder().encode(text).length;
  const tooLong = bytes > MAX_BYTES;

  const translate = async () => {
    const q = text.trim();
    if (!q) return;
    if (tooLong) {
      setError(`Please keep it under ${MAX_BYTES} bytes (about 150 Korean characters).`);
      return;
    }
    setBusy(true);
    setError(null);
    setOutput('');
    setCopied(false);
    try {
      const url = `${ENDPOINT}?q=${encodeURIComponent(q)}&langpair=${from}|${to}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`server returned ${res.status}`);
      const data = (await res.json()) as {
        responseData?: { translatedText?: string };
        responseStatus?: number | string;
        responseDetails?: string;
      };
      const translated = data.responseData?.translatedText ?? '';
      if (String(data.responseStatus) !== '200' || !translated) {
        throw new Error(data.responseDetails || 'no translation was returned');
      }
      setOutput(translated);
    } catch (e) {
      const reason = e instanceof Error ? e.message : 'unknown error';
      setError(`Translation failed: ${reason}. Check your connection. The free service has a daily limit, so try again later if you hit it.`);
    } finally {
      setBusy(false);
    }
  };

  const swap = () => {
    setPair((p) => p ^ 1);
    setText(output);
    setOutput('');
    setError(null);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      show('Copied.', 'success');
      setTimeout(() => setCopied(false), 1500);
    } catch {
      show('Could not copy. Select the text and copy it instead.', 'error');
    }
  };

  return (
    <div className="page-in mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Translator</h1>
        <p className="mt-1 text-slate-400">Translate between Korean, Bangla and English. Free machine translation.</p>
      </div>

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Translation direction">
        {PAIRS.map(([a, b], i) => (
          <button
            key={`${a}-${b}`}
            type="button"
            role="radio"
            aria-checked={pair === i}
            onClick={() => {
              setPair(i);
              setOutput('');
              setError(null);
            }}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              pair === i ? 'border-accent bg-accent/20 text-white' : 'border-white/10 text-slate-400 hover:bg-white/5'
            }`}
          >
            {LANG_NAME[a]} → {LANG_NAME[b]}
          </button>
        ))}
      </div>

      <Card className="space-y-4">
        <label className="block">
          <span className="text-sm text-slate-300">{LANG_NAME[from]}</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder={from === 'ko' ? '여기에 입력하세요' : `Type in ${LANG_NAME[from]}`}
            className={`mt-1.5 w-full resize-y rounded-xl border bg-ink px-4 py-3 text-lg text-slate-100 outline-none focus:ring-2 focus:ring-accent/40 ${
              from === 'ko' ? 'korean' : ''
            } ${tooLong ? 'border-red-500/60' : 'border-white/10 focus:border-accent'}`}
          />
          <span className={`mt-1 block text-right text-xs ${tooLong ? 'text-red-300' : 'text-slate-500'}`}>
            {bytes} / {MAX_BYTES} bytes
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={translate} disabled={busy || !text.trim() || tooLong}>
            {busy ? 'Translating…' : 'Translate'}
          </Button>
          <Button variant="secondary" onClick={swap} disabled={busy}>
            <ArrowLeftRight size={16} /> Swap
          </Button>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
      </Card>

      {output && (
        <Card className="space-y-4 border-accent/30">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-300">{LANG_NAME[to]}</span>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className={`whitespace-pre-wrap text-xl leading-relaxed ${to === 'ko' ? 'korean' : ''}`}>{output}</p>
          {to === 'ko' && <KoreanPlayer text={output} compact />}
        </Card>
      )}

      <p className="text-xs text-slate-500">
        This uses a free machine-translation service. Results can be wrong, especially for Bangla and Korean. For learning,
        check the lessons, and ask a teacher when in doubt.
      </p>
    </div>
  );
}
