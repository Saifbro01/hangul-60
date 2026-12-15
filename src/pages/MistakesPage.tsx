import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Brain, CheckCircle2, Download, RotateCcw, Search, Target, TrendingDown, Trophy } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card, EmptyState, ProgressBar, Tag } from '../components/ui';
import { KoreanPlayer } from '../components/AudioControls';
import { ExercisePlayer } from '../components/ExercisePlayer';
import { buildWordSession } from '../engine/curriculum';
import { challengeSeed, mistakeWords, moduleWeakness, weakSkills } from '../engine/revision';
import { localDateKey } from '../lib/localDate';
import {
  bookmarksToAnkiTsv,
  bookmarksToCsv,
  downloadTextFile,
  savedWordsFilename,
} from '../lib/vocabExport';
import type { SessionResult } from '../engine/types';
import type { Vocab } from '../types';

const SKILL_LABELS: Record<string, string> = {
  mcq: 'Multiple choice',
  matching: 'Vocabulary matching',
  translation: 'Translation',
  rearrange: 'Sentence order',
  'fill-blank': 'Fill in the blanks',
  listening: 'Listening',
  typing: 'Typing',
};

export default function MistakesPage() {
  const { state, recordSkills } = useProgress();
  const { t, settings } = useSettings();
  const [query, setQuery] = useState('');
  const [session, setSession] = useState<Vocab[] | null>(null);
  const [result, setResult] = useState<SessionResult | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const mistakes = useMemo(() => mistakeWords(state), [state]);
  const skills = useMemo(() => weakSkills(state, 1), [state]);
  const modules = useMemo(() => moduleWeakness(state), [state]);
  const filtered = mistakes.filter(({ word }) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return word.korean.includes(query.trim()) || word.english.toLowerCase().includes(q) || word.bangla.includes(query.trim());
  });

  const exercises = useMemo(
    () => (session ? buildWordSession(session, challengeSeed(localDateKey())) : []),
    [session],
  );

  const startPractice = (source?: { word: Vocab; count: number }[]) => {
    const pool = source ?? mistakes;
    const words = pool.slice(0, 8).map((entry) => entry.word);
    if (words.length === 0) return;
    setSession(words);
    setResult(null);
    setSessionKey((value) => value + 1);
  };

  const exportWords = mistakes.map((entry) => entry.word);
  const today = localDateKey();

  const exportCsv = () => {
    downloadTextFile(
      savedWordsFilename('mistakes', today),
      `\uFEFF${bookmarksToCsv(exportWords)}`,
      'text/csv',
    );
  };

  const exportAnki = () => {
    downloadTextFile(
      savedWordsFilename('mistakes-anki', today),
      bookmarksToAnkiTsv(exportWords),
      'text/plain',
    );
  };

  const finish = (sessionResult: SessionResult) => {
    setResult(sessionResult);
    recordSkills(sessionResult.results);
  };

  const percent = result && result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;

  return (
    <div className="space-y-5">
      <header className="glass-strong panel-sheen relative overflow-hidden rounded-[2rem] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <Brain size={12} /> {t('Mistake Notebook')}
          </p>
          <h1 className="mt-3 text-[2.5rem] font-semibold leading-[1.02] text-ivory md:text-[3rem]">
            {settings.language === 'bn' ? t('Fix what you miss') : <>Fix what you <span className="italic gold-text">miss</span></>}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            {t('Every wrong answer is collected here. Practice the weakest words, then check the skill and module report to see where to focus next.')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Tag tone={mistakes.length > 0 ? 'accent' : 'muted'}>{mistakes.length === 1 ? t('{n} word to review', { n: mistakes.length }) : t('{n} words to review', { n: mistakes.length })}</Tag>
            {modules[0] && <Tag tone="muted">{t('Weakest: Module {n}', { n: modules[0].module })}</Tag>}
          </div>
        </div>
      </header>

      {session ? (
        <div className="space-y-4">
          {result ? (
            <Card className="space-y-4 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-jade/15 text-jade">
                <Trophy size={26} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-ivory">{t('Weak-word session complete')}</h2>
                <p className="mt-1 text-sm text-slate-400">{t('You scored {score} of {total} ({percent}%).', { score: result.score, total: result.total, percent })}</p>
              </div>
              <ProgressBar value={percent} />
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="secondary" onClick={() => startPractice()}>
                  <RotateCcw size={16} /> {t('Practice again')}
                </Button>
                <Button onClick={() => { setSession(null); setResult(null); }}>{t('Back to notebook')}</Button>
              </div>
            </Card>
          ) : (
            <ExercisePlayer
              key={`mistakes-${sessionKey}`}
              exercises={exercises}
              onComplete={finish}
              completeLabel={t('Finish weak-word practice')}
            />
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            <Card className="space-y-3" >
              <div className="flex items-center gap-2">
                <TrendingDown size={18} className="text-amber-300" />
                <h2 className="font-semibold text-ivory">{t('Weakest skills')}</h2>
              </div>
              {skills.length === 0 ? (
                <p className="text-sm text-slate-400">{t('Finish a practice session to see accuracy by exercise type.')}</p>
              ) : (
                <div className="space-y-3">
                  {skills.slice(0, 5).map((skill) => (
                    <div key={skill.type}>
                      <div className="mb-1 flex justify-between text-xs text-slate-400">
                        <span>{t(SKILL_LABELS[skill.type] ?? skill.type)}</span>
                        <span>{skill.accuracy}% · {skill.correct}/{skill.total}</span>
                      </div>
                      <ProgressBar value={skill.accuracy} />
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-2">
                <Target size={18} className="text-electric" />
                <h2 className="font-semibold text-ivory">{t('Weakest modules')}</h2>
              </div>
              {modules.length === 0 ? (
                <p className="text-sm text-slate-400">{t('Missed words will be grouped by the module that taught them.')}</p>
              ) : (
                <div className="space-y-2">
                  {modules.slice(0, 5).map((entry) => (
                    <div key={entry.module} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-sm">
                      <span className="text-slate-200">{t('Module {n}', { n: entry.module })}</span>
                      <span className="text-xs text-slate-400">{t('{words} {wordUnit} · {wrong} {missUnit}', { words: entry.words, wordUnit: entry.words === 1 ? t('word') : t('words'), wrong: entry.wrong, missUnit: entry.wrong === 1 ? t('miss') : t('misses') })}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-ivory">{t('Mistake words')}</h2>
              {mistakes.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="secondary" onClick={exportCsv}>
                    <Download size={15} /> CSV
                  </Button>
                  <Button variant="secondary" onClick={exportAnki}>
                    <Download size={15} /> Anki
                  </Button>
                  <Button onClick={() => startPractice()}>
                    {t('Practice 8 weakest')} <ArrowRight size={16} />
                  </Button>
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-charcoal px-4 py-2.5">
              <Search size={16} className="text-slate-500" aria-hidden="true" />
              <span className="sr-only">{t('Search mistake words')}</span>
              <input
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
                placeholder={t('Search by Korean, English or Bangla…')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>

            {query.trim() && filtered.length > 0 && (
              <div className="flex justify-end">
                <Button variant="secondary" onClick={() => startPractice(filtered)}>
                  {t('Practice matching words')} <ArrowRight size={15} />
                </Button>
              </div>
            )}

            {mistakes.length === 0 ? (
              <EmptyState title={t('No mistakes recorded')} text={t('Miss a few answers in a lesson quiz and they will appear here automatically.')} />
            ) : filtered.length === 0 ? (
              <p className="text-sm text-slate-400">{t('No words match “{query}”.', { query: query.trim() })}</p>
            ) : (
              <ul className="space-y-2">
                {filtered.slice(0, 60).map(({ word, count }) => (
                  <li key={word.korean} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[.025] p-3">
                    <div className="min-w-0">
                      <p className="korean text-lg font-semibold text-ivory">{word.korean}</p>
                      <p className="text-xs text-accent/80">{word.romanization}</p>
                      <p className="mt-1 text-sm text-slate-300">{settings.language === 'bn' ? word.bangla : word.english}</p>
                      <p className="text-xs text-slate-500">{settings.language === 'bn' ? word.english : word.bangla}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <Tag tone="muted">{t('{count}× missed', { count })}</Tag>
                      <KoreanPlayer text={word.korean} compact />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/revision" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <CheckCircle2 size={16} /> {t('Smart revision')}
            </Link>
            <Link to="/challenge" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              {t('Daily challenge')} <ArrowRight size={16} />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
