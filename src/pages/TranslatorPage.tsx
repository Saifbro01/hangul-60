import { useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { Button, Card, useToast } from '../components/ui';
import { KoreanPlayer } from '../components/AudioControls';
import { supabase } from '../lib/supabase';

type Lang = 'ko' | 'bn' | 'en';

const LANG_NAME: Record<Lang, string> = { ko: 'Korean', bn: 'Bangla', en: 'English' };
// Six directions. Pairs are listed so that index ^ 1 is the reverse direction.
const PAIRS: Array<[Lang, Lang]> = [
  ['ko', 'bn'],
  ['bn', 'ko'],
  ['ko', 'en'],
  ['en', 'ko'],
  ['bn', 'en'],
  ['en', 'bn'],
];
const MAX_BYTES = 500;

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
      if (!supabase) throw new Error('the translator needs the cloud connection, which is not set up on this site');
      const { data, error: fnError } = await supabase.functions.invoke<{ translated?: string; error?: string }>(
        'translate',
        { body: { text: q, from, to } },
      );
      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);
      if (!data?.translated) throw new Error('no translation was returned');
      setOutput(data.translated);
    } catch (e) {
      const reason = e instanceof Error ? e.message : 'unknown error';
      setError(`Translation failed: ${reason}. Check your internet connection and try again.`);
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

      <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Translation direction">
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
            className={`min-w-0 whitespace-normal rounded-xl border px-2 py-2.5 text-xs font-semibold leading-snug transition sm:px-3 sm:text-sm ${
              pair === i ? 'border-accent bg-accent/20 text-white' : 'border-white/10 text-slate-400 hover:bg-white/5'
            }`}
          >
            {LANG_NAME[a]} → {LANG_NAME[b]}
          </button>
        ))}
      </div>

      <Card className="min-w-0 space-y-4">
        <label className="block">
          <span className="text-sm text-slate-300">{LANG_NAME[from]}</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder={from === 'ko' ? '여기에 입력하세요' : `Type in ${LANG_NAME[from]}`}
            className={`mt-1.5 w-full min-w-0 resize-y rounded-xl border bg-ink px-4 py-3 text-base text-slate-100 outline-none focus:ring-2 focus:ring-accent/40 ${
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
