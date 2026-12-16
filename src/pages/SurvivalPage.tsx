import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Clock3, Play, Search, Shuffle, Volume2 } from 'lucide-react';
import { Button, Card, EmptyState, Tag, useToast } from '../components/ui';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { BUSAN_EXPRESSIONS, SURVIVAL_SCENARIOS, type SurvivalPhrase, type SurvivalScenario } from '../data/survival';

const STORAGE_KEY = 'hangul60:survival:completed';

function readCompleted(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function PhraseCard({ phrase, onSpeak, onSlow }: { phrase: SurvivalPhrase; onSpeak: () => void; onSlow: () => void }) {
  const { t } = useSettings();
  return (
    <div className="glass-hover rounded-2xl border border-white/10 bg-white/[.025] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="korean text-xl font-bold leading-relaxed text-white">{phrase.korean}</p>
          <p className="mt-1 text-xs text-accent/80">{phrase.romanization}</p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button type="button" onClick={onSpeak} aria-label={t('Play Korean: {text}', { text: phrase.korean })} title={t('Play')} className="tap-target inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><Volume2 size={17} /></button>
          <button type="button" onClick={onSlow} aria-label={t('Play slowly: {text}', { text: phrase.korean })} title={t('Slow replay')} className="tap-target inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">0.6×</button>
        </div>
      </div>
      <p className="mt-3 text-sm font-medium text-slate-100">{phrase.bangla}</p>
      <p className="mt-1 text-xs text-slate-400">{phrase.english}</p>
      {phrase.note && <p className="mt-3 rounded-lg bg-accent/5 px-3 py-2 text-xs leading-relaxed text-[#f1e1bd]/80">💡 {phrase.note}</p>}
    </div>
  );
}

export default function SurvivalPage() {
  const [selectedId, setSelectedId] = useState(SURVIVAL_SCENARIOS[0].id);
  const [completed, setCompleted] = useState<string[]>(readCompleted);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [randomPhrase, setRandomPhrase] = useState<SurvivalPhrase | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [slowText, setSlowText] = useState<string | null>(null);
  const slowPending = useRef(false);
  const { speak, mode, setMode, error } = useKoreanAudio();
  const { show } = useToast();
  const { t } = useSettings();
  const { fullName } = useAuth();
  const firstName = fullName.trim().split(/\s+/)[0] ?? '';

  // The introduction phrases use the example name "Rahim"; show the learner's
  // own first name in the translations. The Korean keeps the example name
  // (its note explains the swap) because transliterating any name into
  // Hangul automatically would often be wrong.
  const personalize = <T extends SurvivalPhrase>(phrase: T): T => {
    if (!firstName || firstName === 'Rahim') return phrase;
    return {
      ...phrase,
      english: phrase.english.replace(/\bRahim\b/g, firstName),
      bangla: phrase.bangla.replace(/রহিম/g, firstName),
      note: phrase.note?.replace(
        'Replace 라힘 with your own name.',
        `Say your own name (${firstName}) in place of 라힘.`,
      ),
    };
  };

  const selected = SURVIVAL_SCENARIOS.find((scenario) => scenario.id === selectedId) ?? SURVIVAL_SCENARIOS[0];
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return [];
    return SURVIVAL_SCENARIOS.flatMap((scenario) => scenario.phrases
      .filter((phrase) => [phrase.korean, phrase.romanization, phrase.bangla, phrase.english].some((value) => value.toLocaleLowerCase().includes(query)))
      .map((phrase) => ({ ...phrase, scenarioId: scenario.id, scenarioTitle: scenario.titleEn })));
  }, [search]);

  useEffect(() => {
    if (slowText && slowPending.current && mode === 'slow') {
      slowPending.current = false;
      speak(slowText);
      setSlowText(null);
      setMode('normal');
    }
  }, [slowText, mode, speak, setMode]);

  useEffect(() => {
    if (!randomPhrase || secondsLeft <= 0) return;
    const timer = window.setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [randomPhrase, secondsLeft]);

  const playSlow = (text: string) => {
    slowPending.current = true;
    setSlowText(text);
    setMode('slow');
  };

  const chooseRandom = () => {
    const all = SURVIVAL_SCENARIOS.flatMap((scenario) => scenario.phrases);
    const phrase = all[Math.floor(Math.random() * all.length)];
    setRandomPhrase(phrase);
    setSecondsLeft(60);
  };

  const selectScenario = (scenario: SurvivalScenario) => {
    setSelectedId(scenario.id);
    setAnswers({});
  };

  const score = selected.quiz.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0);
  const answeredCount = Object.keys(answers).length;
  const finished = answeredCount === selected.quiz.length;

  const answerQuiz = (questionIndex: number, optionIndex: number) => {
    if (answers[questionIndex] !== undefined) return;
    const next = { ...answers, [questionIndex]: optionIndex };
    setAnswers(next);
    if (Object.keys(next).length === selected.quiz.length) {
      const alreadyCompleted = completed.includes(selected.id);
      if (!alreadyCompleted) {
        const updated = [...completed, selected.id];
        setCompleted(updated);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch { /* local progress remains in memory */ }
        show(t('Scenario practiced! {n} / 10 complete 🎉', { n: updated.length }), 'success');
      }
    }
  };

  return (
    <div className="space-y-6">
      <header className="reveal">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.22em] text-accent/80">{t('Real-life Korean · Seoul & Busan')}</p>
            <h1 className="mt-1 text-[2.4rem] font-semibold leading-tight text-ivory md:text-[2.8rem]">{t('Survival Korean')}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">বাস্তব জীবনে কাজে লাগবে এমন কোরিয়ান বাক্য—শুনুন, বলুন, অনুশীলন করুন।</p>
          </div>
          <Tag tone="success">{t('{n} / 10 scenarios practiced', { n: completed.length })}</Tag>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[linear-gradient(90deg,#b98f52,#f6e8c8)] transition-all duration-500" style={{ width: (completed.length / 10 * 100) + '%' }} /></div>
      </header>

      <Card className="glass-strong space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-bold">{t('Choose a situation')}</h2><p className="text-xs text-slate-400">{t('Pick a real-life scene to practise.')}</p></div>
          <Button variant="secondary" onClick={chooseRandom}><Shuffle size={16} /> {t('Random phrase · 60 sec')}</Button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {SURVIVAL_SCENARIOS.map((scenario) => (
            <button key={scenario.id} type="button" onClick={() => selectScenario(scenario)} aria-pressed={selectedId === scenario.id}
              className={'glass-hover min-h-[88px] rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ' + (selectedId === scenario.id ? 'border-accent/40 bg-accent/10' : 'border-white/10 bg-white/[.025]')}>
              <div className="flex items-center justify-between"><span className="text-2xl">{scenario.emoji}</span>{completed.includes(scenario.id) && <CheckCircle2 size={16} className="text-emerald-300" aria-label={t('Practiced')} />}</div>
              <p className="mt-2 break-words text-sm font-bold leading-snug text-white">{scenario.titleKo}</p>
              <p className="break-words text-[11px] leading-snug text-slate-400">{scenario.titleEn}</p>
            </button>
          ))}
        </div>
      </Card>

      {randomPhrase && (
        <Card className="glass-strong border-accent/20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><Tag>{t('60-second practice')}</Tag><p className="mt-2 text-xs text-slate-400">{t('Read it aloud, listen, then repeat from memory.')}</p></div>
            <div className="flex items-center gap-2 text-sm font-bold tabular-nums text-accent"><Clock3 size={16} /> {secondsLeft}s</div>
          </div>
          <PhraseCard phrase={personalize(randomPhrase)} onSpeak={() => speak(randomPhrase.korean)} onSlow={() => playSlow(randomPhrase.korean)} />
          <Button className="mt-3" variant="ghost" onClick={chooseRandom}>{t('Another random phrase')} <Shuffle size={15} /></Button>
        </Card>
      )}

      <Card>
        <label htmlFor="survival-search" className="mb-2 block text-sm font-semibold">{t('Search all survival phrases')}</label>
        <div className="relative">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input id="survival-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('한국어, romanization, বাংলা, English…')} className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-accent/40 focus:ring-2 focus:ring-violet-400/20" />
        </div>
        {search.trim() && (
          <div className="mt-4 space-y-3">
            <p className="text-xs text-slate-400">{t('{n} matching phrases', { n: filtered.length })}</p>
            {filtered.length ? filtered.map((phrase) => (
              <div key={phrase.scenarioId + phrase.korean}>
                <p className="mb-1 text-xs text-accent">{phrase.scenarioTitle}</p>
                <PhraseCard phrase={personalize(phrase)} onSpeak={() => speak(phrase.korean)} onSlow={() => playSlow(phrase.korean)} />
              </div>
            )) : <EmptyState title="কোনো বাক্য পাওয়া যায়নি" text="অন্য Korean শব্দ, বাংলা অর্থ বা English শব্দ দিয়ে খুঁজুন।" />}
          </div>
        )}
      </Card>

      {!search.trim() && (
        <>
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div><p className="text-xs uppercase tracking-wider text-slate-500">{t('Scenario {n} of 10', { n: SURVIVAL_SCENARIOS.findIndex((s) => s.id === selected.id) + 1 })}</p><h2 className="mt-1 text-2xl font-extrabold">{selected.emoji} {selected.titleKo} <span className="text-base font-medium text-slate-400">· {selected.titleEn}</span></h2></div>
              {completed.includes(selected.id) && <Tag tone="success"><Check size={13} className="mr-1 inline" /> {t('Practiced')}</Tag>}
            </div>
            <p className="text-sm text-slate-400">{selected.summary}</p>
            <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
              <Card className="space-y-3">
                <div className="flex items-center justify-between"><h3 className="font-bold">{t('Essential phrases')}</h3><Tag>{t('{n} phrases', { n: selected.phrases.length })}</Tag></div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {selected.phrases.map((phrase) => <PhraseCard key={phrase.korean} phrase={personalize(phrase)} onSpeak={() => speak(phrase.korean)} onSlow={() => playSlow(phrase.korean)} />)}
                </div>
              </Card>
              <Card className="h-fit">
                <h3 className="font-bold">{t('Local tips')}</h3>
                <ul className="mt-3 space-y-3">{selected.tips.map((tip, index) => <li key={tip} className="flex gap-2 text-sm leading-relaxed text-slate-300"><span className="text-accent">{index + 1}.</span>{tip}</li>)}</ul>
              </Card>
            </div>
          </section>

          <Card className="glass-strong">
            <div className="flex items-center justify-between gap-3"><div><h3 className="font-bold">{t('Mini conversation')}</h3><p className="text-xs text-slate-400">{t('Listen to each line and practise both roles.')}</p></div><Tag>{t('Dialogue')}</Tag></div>
            <div className="mt-4 space-y-3">
              {selected.dialogue.map((rawLine, index) => {
                const line = personalize(rawLine);
                return (
                <div key={index} className={'flex ' + (index % 2 ? 'justify-end' : 'justify-start')}>
                  <div className={'max-w-[90%] rounded-2xl border p-3 sm:max-w-[78%] ' + (index % 2 ? 'border-accent/15 bg-accent/10' : 'border-white/10 bg-white/5')}>
                    <div className="mb-1 flex items-center justify-between gap-4"><span className="text-[11px] font-semibold text-slate-400">{line.speaker}</span><button type="button" onClick={() => speak(line.korean)} aria-label={t('Play dialogue line {n}', { n: index + 1 })} className="tap-target inline-flex items-center justify-center rounded-lg p-1.5 text-accent hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><Play size={14} /></button></div>
                    <p className="korean text-lg font-semibold">{line.korean}</p><p className="text-xs text-accent/80">{line.romanization}</p><p className="mt-1 text-sm text-slate-200">{line.bangla}</p><p className="text-xs text-slate-400">{line.english}</p>
                  </div>
                </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold">{t('Quick check')}</h3><p className="text-xs text-slate-400">{t('Answer all three to mark this scenario as practised.')}</p></div><Tag>{t('{n} / 3 answered', { n: answeredCount })}</Tag></div>
            <div className="mt-4 space-y-5">
              {selected.quiz.map((question, questionIndex) => (
                <div key={questionIndex} className="border-b border-white/5 pb-4 last:border-0">
                  <p className="text-sm font-semibold">{questionIndex + 1}. {question.question}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {question.options.map((option, optionIndex) => {
                      const chosen = answers[questionIndex] === optionIndex;
                      const isCorrect = question.answer === optionIndex;
                      return <button key={optionIndex} type="button" disabled={answers[questionIndex] !== undefined} onClick={() => answerQuiz(questionIndex, optionIndex)}
                        className={'min-h-12 rounded-xl border px-3 py-2.5 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default ' + (chosen ? (isCorrect ? 'border-emerald-300/40 bg-emerald-400/10 text-emerald-100' : 'border-rose-300/40 bg-rose-400/10 text-rose-100') : answers[questionIndex] !== undefined && isCorrect ? 'border-emerald-300/30 bg-emerald-400/5 text-emerald-100' : 'border-white/10 bg-white/[.025] text-slate-300 hover:bg-white/[.06]')}>
                        {option}
                      </button>;
                    })}
                  </div>
                  {answers[questionIndex] !== undefined && <p className="mt-2 text-xs leading-relaxed text-slate-400">{answers[questionIndex] === question.answer ? 'ঠিক হয়েছে! ' : 'সঠিক উত্তর: '}{question.explanation}</p>}
                </div>
              ))}
            </div>
            {finished && <div className="mt-3 rounded-xl border border-emerald-300/20 bg-emerald-400/5 p-3"><p className="font-bold text-emerald-200">{t('Your score: {score} / 3', { score })}</p><p className="mt-1 text-xs text-slate-400">{score === 3 ? t('Excellent! You are ready to use these phrases.') : t('Review the phrases and try another scenario.')}</p></div>}
          </Card>
        </>
      )}

      {error && <p role="status" className="text-xs text-amber-300">{error}</p>}

      <Card className="glass-strong space-y-4">
        <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-orange-200/80">{t('Regional Korean')}</p><h2 className="mt-1 text-2xl font-semibold text-ivory">{t('Busan dialect · 부산 사투리')}</h2><p className="mt-1 text-sm text-slate-400">বন্ধুসুলভ কথাবার্তায় শোনা যায় এমন কয়েকটি পরিচিত রূপ। এগুলো বেশিরভাগই অনানুষ্ঠানিক—অপরিচিত বা বয়োজ্যেষ্ঠদের সঙ্গে standard polite Korean ব্যবহার করুন।</p></div>
        <div className="grid gap-3 md:grid-cols-2">
          {BUSAN_EXPRESSIONS.map((item) => (
            <div key={item.expression} className="glass-hover rounded-2xl border border-white/10 bg-white/[.025] p-4">
              <div className="flex items-start justify-between gap-3"><div><p className="korean text-xl font-bold">{item.expression}</p><p className="mt-1 text-xs text-accent">{t('Standard: {text}', { text: item.standard })}</p></div><button type="button" onClick={() => speak(item.expression)} aria-label={t('Play Busan dialect {text}', { text: item.expression })} className="tap-target inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"><Volume2 size={17} /></button></div>
              <p className="mt-2 text-sm text-slate-200">{item.bangla}</p><p className="text-xs text-slate-400">{item.english}</p>
              <div className="mt-3 space-y-2 border-t border-white/5 pt-3">{item.example.map((example, index) => <div key={index}><p className="korean text-sm">{example.korean}</p><p className="text-xs text-slate-400">{example.bangla}</p><p className="text-[11px] text-slate-500">{example.english}</p></div>)}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
