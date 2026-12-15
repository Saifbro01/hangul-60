import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, CheckCircle2, Clock3, RotateCcw, Volume2 } from 'lucide-react';
import { Button, Card, ProgressBar, Tag, useToast } from '../components/ui';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { useSettings } from '../contexts/SettingsContext';
import { PASSAGES, READING_TIPS, SYLLABLE_DRILLS, WORD_DRILLS, type ReadingPassage } from '../data/readingLab';

type Tab = 'syllables' | 'words' | 'passages';
const BEST_SYLLABLE = 'hangul60:reading:sprint';
const BEST_WORDS = 'hangul60:reading:words';
const COMPLETED = 'hangul60:reading:passages';
function readNumber(key: string) { try { return Number(localStorage.getItem(key) ?? 0) || 0; } catch { return 0; } }
function readIds() { try { const v: unknown = JSON.parse(localStorage.getItem(COMPLETED) ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { return []; } }
function shuffle<T>(items: T[]) { return [...items].sort(() => Math.random() - 0.5); }

export default function ReadingLabPage() {
  const { t } = useSettings();
  const [tab, setTab] = useState<Tab>('syllables');
  const [sprintActive, setSprintActive] = useState(false);
  const [sprintTime, setSprintTime] = useState(60);
  const [sprintScore, setSprintScore] = useState(0);
  const [sprintStreak, setSprintStreak] = useState(0);
  const [sprintBest, setSprintBest] = useState(() => readNumber(BEST_SYLLABLE));
  const [sprintIndex, setSprintIndex] = useState(0);
  const [sprintOptions, setSprintOptions] = useState<string[]>([]);
  const [sprintAnswer, setSprintAnswer] = useState<number | null>(null);
  const [wordActive, setWordActive] = useState(false);
  const [wordTime, setWordTime] = useState(60);
  const [wordScore, setWordScore] = useState(0);
  const [wordBest, setWordBest] = useState(() => readNumber(BEST_WORDS));
  const [wordIndex, setWordIndex] = useState(0);
  const [wordOptions, setWordOptions] = useState<string[]>([]);
  const [wordAnswer, setWordAnswer] = useState<number | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [completed, setCompleted] = useState<string[]>(readIds);
  const [passageAnswers, setPassageAnswers] = useState<Record<string, Record<number, number>>>({});
  const [revealed, setRevealed] = useState<string[]>([]);
  const { speak } = useKoreanAudio();
  const { show } = useToast();

  const syllable = SYLLABLE_DRILLS[sprintIndex % SYLLABLE_DRILLS.length];
  const word = WORD_DRILLS[wordIndex % WORD_DRILLS.length];
  const passage = PASSAGES.find((p) => p.id === opened) ?? null;
  const passageWords = passage ? passage.body.trim().split(/\s+/).length : 0;
  const wpm = seconds > 0 ? Math.round(passageWords / (seconds / 60)) : 0;
  const answeredPassage = passage ? passageAnswers[passage.id] ?? {} : {};
  const passageDone = passage ? Object.keys(answeredPassage).length === passage.questions.length : false;

  const makeSyllableOptions = (index: number) => {
    const correct = SYLLABLE_DRILLS[index % SYLLABLE_DRILLS.length].romanization;
    const distractors = shuffle(SYLLABLE_DRILLS.filter((x) => x.romanization !== correct).map((x) => x.romanization)).slice(0, 3);
    setSprintOptions(shuffle([correct, ...distractors]));
    setSprintAnswer(null);
  };
  const makeWordOptions = (index: number) => {
    const correct = WORD_DRILLS[index % WORD_DRILLS.length].bangla;
    const distractors = shuffle(WORD_DRILLS.filter((x) => x.bangla !== correct).map((x) => x.bangla)).slice(0, 3);
    setWordOptions(shuffle([correct, ...distractors]));
    setWordAnswer(null);
  };

  useEffect(() => { makeSyllableOptions(sprintIndex); }, [sprintIndex]);
  useEffect(() => { makeWordOptions(wordIndex); }, [wordIndex]);
  useEffect(() => {
    if (!sprintActive || sprintTime <= 0) return;
    const id = window.setInterval(() => setSprintTime((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(id);
  }, [sprintActive, sprintTime]);
  useEffect(() => { if (sprintTime === 0) setSprintActive(false); }, [sprintTime]);
  useEffect(() => {
    if (!wordActive || wordTime <= 0) return;
    const id = window.setInterval(() => setWordTime((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(id);
  }, [wordActive, wordTime]);
  useEffect(() => { if (wordTime === 0) setWordActive(false); }, [wordTime]);
  useEffect(() => {
    if (!opened) return;
    const id = window.setInterval(() => setSeconds((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [opened]);

  const startSyllables = () => { setSprintScore(0); setSprintStreak(0); setSprintTime(60); setSprintIndex(Math.floor(Math.random() * SYLLABLE_DRILLS.length)); setSprintActive(true); };
  const startWords = () => { setWordScore(0); setWordTime(60); setWordIndex(Math.floor(Math.random() * WORD_DRILLS.length)); setWordActive(true); };
  const answerSyllable = (option: number) => {
    if (sprintAnswer !== null || !sprintActive) return;
    const correct = sprintOptions[option] === syllable.romanization;
    setSprintAnswer(option);
    if (correct) {
      setSprintScore((v) => v + 1); setSprintStreak((v) => v + 1);
      const next = sprintScore + 1;
      if (next > sprintBest) { setSprintBest(next); try { localStorage.setItem(BEST_SYLLABLE, String(next)); } catch { /* best remains in memory */ } }
    } else setSprintStreak(0);
    speak(syllable.syllable);
  };
  const answerWord = (option: number) => {
    if (wordAnswer !== null || !wordActive) return;
    const correct = wordOptions[option] === word.bangla;
    setWordAnswer(option);
    if (correct) {
      setWordScore((v) => v + 1);
      const next = wordScore + 1;
      if (next > wordBest) { setWordBest(next); try { localStorage.setItem(BEST_WORDS, String(next)); } catch { /* best remains in memory */ } }
    }
    speak(word.korean);
  };
  const nextSyllable = () => setSprintIndex((v) => v + 1);
  const nextWord = () => setWordIndex((v) => v + 1);
  const openPassage = (p: ReadingPassage) => { setOpened(p.id); setSeconds(0); };
  const answerQuestion = (questionIndex: number, option: number) => {
    if (!passage || answeredPassage[questionIndex] !== undefined) return;
    const next = { ...answeredPassage, [questionIndex]: option };
    setPassageAnswers((prev) => ({ ...prev, [passage.id]: next }));
    if (Object.keys(next).length === passage.questions.length && !completed.includes(passage.id)) {
      const ids = [...completed, passage.id]; setCompleted(ids);
      try { localStorage.setItem(COMPLETED, JSON.stringify(ids)); } catch { /* completion remains in memory */ }
      show('Passage completed! ' + ids.length + ' / 6 finished.', 'success');
    }
  };
  const toggleVocab = (korean: string) => setRevealed((prev) => prev.includes(korean) ? prev.filter((x) => x !== korean) : [...prev, korean]);

  return (
    <div className="space-y-6">
      <header className="reveal">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-xs font-semibold uppercase tracking-[.22em] text-accent/80">{t('HANGUL 60 · Practice Lab')}</p><h1 className="mt-1 text-[2.4rem] font-semibold leading-tight text-ivory md:text-[2.8rem]">{t('Reading Lab')}</h1><p className="mt-2 max-w-2xl text-sm text-slate-400">সিলেবল, পরিচিত শব্দ ও ছোট passage পড়ে Korean reading speed এবং comprehension বাড়ান।</p></div>
          <Tag tone="success">{completed.length} / 6 passages read</Tag>
        </div>
        <div className="mt-4 flex flex-wrap gap-2"><Link to="/typing" className="glass-hover inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-accent">{t('Typing Trainer')} <ArrowRight size={15} /></Link></div>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Reading practice')}>
        {([{id:'syllables',label:'Syllable Sprint'},{id:'words',label:'Word Reading'},{id:'passages',label:'Passages'}] as const).map((item) => <button key={item.id} type="button" role="tab" aria-selected={tab===item.id} onClick={() => setTab(item.id)} className={'rounded-xl border px-4 py-2.5 text-sm font-semibold transition motion-reduce:transition-none '+(tab===item.id?'border-accent/40 bg-accent/15 text-[#f3e3bd]':'border-white/10 bg-white/[.03] text-slate-400 hover:bg-white/[.07]')}>{t(item.label)}</button>)}
      </div>

      {tab === 'syllables' && <Card className="glass-strong space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><Tag>{t('60-second round')}</Tag><h2 className="mt-2 text-xl font-bold">{t('Read the syllable')}</h2><p className="text-sm text-slate-400">{t('Choose the matching romanization. Audio plays only after your answer.')}</p></div><div className="text-right"><p className="text-2xl font-black tabular-nums">{sprintTime}s</p><p className="text-xs text-slate-500">{t('Best {n}', { n: sprintBest })}</p></div></div>
        <ProgressBar value={(60-sprintTime)/60*100} label={t('Score {score} · Streak {streak}', { score: sprintScore, streak: sprintStreak })} />
        {!sprintActive && sprintTime===60 ? <div className="py-8 text-center"><div className="korean korean-display text-6xl text-accent sm:text-7xl">가나다</div><Button className="mt-5" onClick={startSyllables}>{t('Start sprint')} <ArrowRight size={16}/></Button></div> :
          <div className="space-y-5 text-center"><div className="rounded-3xl border border-accent/15 bg-accent/[.06] py-8"><p className="text-xs uppercase tracking-widest text-slate-500">{t('Read this')}</p><p className="korean mt-2 text-6xl font-black sm:text-7xl">{syllable.syllable}</p></div>
            <div className="grid grid-cols-2 gap-3">{sprintOptions.map((option,i)=><button key={option} disabled={sprintAnswer!==null||!sprintActive} onClick={()=>answerSyllable(i)} className={'min-h-12 rounded-xl border p-4 text-lg font-bold transition motion-reduce:transition-none '+(sprintAnswer===i?(option===syllable.romanization?'border-emerald-300/50 bg-emerald-400/10 text-emerald-200':'border-red-300/40 bg-red-400/10 text-red-200'):'border-white/10 bg-white/[.035] hover:bg-white/[.08]')}>{option}</button>)}</div>
            {sprintAnswer!==null && <div className="flex flex-wrap items-center justify-center gap-3"><Tag tone={sprintOptions[sprintAnswer]===syllable.romanization?'success':'muted'}>{sprintOptions[sprintAnswer]===syllable.romanization?t('Correct!'):t('Correct answer: {answer}', { answer: syllable.romanization })}</Tag><Button onClick={nextSyllable}>{t('Next')} <ArrowRight size={15}/></Button></div>}
            {!sprintActive && sprintTime===0 && <Button onClick={startSyllables}><RotateCcw size={15}/> {t('Try again')}</Button>}
          </div>}
        {sprintTime===0 && <p className="text-center text-sm text-slate-300">{t('Round finished · {score} correct answers · Best {best}', { score: sprintScore, best: sprintBest })}</p>}
      </Card>}

      {tab === 'words' && <Card className="glass-strong space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><Tag>{t('60-second round')}</Tag><h2 className="mt-2 text-xl font-bold">{t('Read the word')}</h2><p className="text-sm text-slate-400">{t('Choose the Bangla meaning. The speaker unlocks after answering.')}</p></div><div className="text-right"><p className="text-2xl font-black tabular-nums">{wordTime}s</p><p className="text-xs text-slate-500">{t('Best {n}', { n: wordBest })}</p></div></div>
        <ProgressBar value={(60-wordTime)/60*100} label={t('Correct {n}', { n: wordScore })} />
        {!wordActive && wordTime===60 ? <div className="py-8 text-center"><div className="korean korean-display text-5xl text-accent">한국어</div><Button className="mt-5" onClick={startWords}>{t('Start word round')} <ArrowRight size={16}/></Button></div> :
          <div className="space-y-5 text-center"><div className="rounded-3xl border border-accent/15 bg-accent/[.06] py-8"><p className="korean text-5xl font-black">{word.korean}</p><p className="mt-2 text-sm text-accent">{word.romanization}</p></div>
            <div className="grid grid-cols-2 gap-3">{wordOptions.map((option,i)=><button key={option} disabled={wordAnswer!==null||!wordActive} onClick={()=>answerWord(i)} className={'min-h-12 rounded-xl border p-4 text-sm font-semibold transition '+(wordAnswer===i?(option===word.bangla?'border-emerald-300/50 bg-emerald-400/10 text-emerald-200':'border-red-300/40 bg-red-400/10 text-red-200'):'border-white/10 bg-white/[.035] hover:bg-white/[.08]')}>{option}</button>)}</div>
            {wordAnswer!==null && <div className="flex flex-wrap items-center justify-center gap-3"><Tag tone={wordOptions[wordAnswer]===word.bangla?'success':'muted'}>{wordOptions[wordAnswer]===word.bangla?t('Correct!'):t('Meaning: {meaning}', { meaning: word.bangla })}</Tag><button type="button" onClick={()=>speak(word.korean)} aria-label={'Play Korean word '+word.korean} className="tap-target inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200"><Volume2 size={18}/></button><Button onClick={nextWord}>{t('Next')} <ArrowRight size={15}/></Button></div>}
            {!wordActive && wordTime===0 && <Button onClick={startWords}><RotateCcw size={15}/> {t('Try again')}</Button>}
          </div>}
        {wordTime===0 && <p className="text-center text-sm text-slate-300">{t('Round finished · {score} correct answers · Best {best}', { score: wordScore, best: wordBest })}</p>}
      </Card>}

      {tab === 'passages' && <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{t('Beginner reading passages')}</h2><p className="text-sm text-slate-400">পড়ুন, শব্দের অর্থ দেখুন, তারপর comprehension প্রশ্নের উত্তর দিন।</p></div><Tag tone="success">{t('{n} / 6 complete', { n: completed.length })}</Tag></div>
        <ProgressBar value={completed.length/6*100} label={t('Passage progress')}/>
        {!passage ? <div className="grid gap-3 sm:grid-cols-2">{PASSAGES.map((p,i)=><button key={p.id} onClick={()=>openPassage(p)} className="glass-hover rounded-2xl border border-white/10 bg-white/[.035] p-5 text-left transition motion-reduce:transition-none"><div className="flex items-center justify-between"><span className="text-xs text-accent">Passage {i+1}</span>{completed.includes(p.id)&&<CheckCircle2 size={18} className="text-emerald-300"/>}</div><p className="korean mt-3 text-2xl font-bold">{p.title}</p><p className="mt-2 text-sm text-slate-400 line-clamp-2">{p.banglaSummary}</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent">{t('Open passage')} <ArrowRight size={15}/></span></button>)}</div> :
          <Card className="glass-strong space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><button onClick={()=>setOpened(null)} className="text-xs text-accent hover:underline">← {t('All passages')}</button><h2 className="korean mt-2 text-2xl font-extrabold">{passage.title}</h2></div><div className="flex items-center gap-3"><Tag><Clock3 size={13} className="mr-1 inline"/> {seconds}s</Tag><Tag>{wpm} WPM</Tag></div></div>
            <p className="korean whitespace-pre-line px-1 text-base leading-[2.15] text-slate-100 md:text-lg">{passage.body}</p>
            <div className="flex flex-wrap items-center justify-between gap-3"><Button variant="secondary" onClick={()=>speak(passage.body)}><Volume2 size={16}/> {t('Listen to passage')}</Button><span className="text-xs text-slate-500">{t('{n} Korean word blocks · timer runs while open', { n: passageWords })}</span></div>
            <div className="rounded-xl border border-accent/15 bg-accent/[.05] p-4"><p className="text-xs font-semibold uppercase tracking-wider text-accent">বাংলা সারাংশ</p><p className="mt-2 text-sm leading-relaxed text-slate-200">{passage.banglaSummary}</p></div>
            <div><h3 className="mb-3 font-bold">Vocabulary · tap to reveal</h3><div className="flex flex-wrap gap-2">{passage.vocab.map((v)=><button key={v.korean} onClick={()=>toggleVocab(v.korean)} aria-expanded={revealed.includes(v.korean)} className="min-h-11 max-w-full rounded-xl border border-white/10 bg-white/[.04] px-3 py-2 text-left transition hover:bg-white/[.08]"><span className="korean font-bold">{v.korean}</span>{revealed.includes(v.korean)&&<span className="ml-2 inline-block max-w-full break-words text-xs text-accent">{v.romanization} · {v.bangla}</span>}</button>)}</div></div>
            <div className="space-y-4"><div className="flex items-center justify-between"><h3 className="font-bold">{t('Comprehension check')}</h3><Tag tone={passageDone?'success':'muted'}>{t('{n} / 3 answered', { n: Object.keys(answeredPassage).length })}</Tag></div>{passage.questions.map((q,i)=><div key={i} className="rounded-xl border border-white/10 bg-white/[.025] p-4"><p className="text-sm font-semibold text-slate-100">{i+1}. {q.question}</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{q.options.map((opt,j)=><button key={opt} disabled={answeredPassage[i]!==undefined} onClick={()=>answerQuestion(i,j)} className={'min-h-12 rounded-lg border px-3 py-2.5 text-left text-sm transition '+(answeredPassage[i]===j?(j===q.answer?'border-emerald-300/40 bg-emerald-400/10 text-emerald-200':'border-red-300/40 bg-red-400/10 text-red-200'):'border-white/10 bg-white/[.025] text-slate-300 hover:bg-white/[.07]')}>{opt}</button>)}</div>{answeredPassage[i]!==undefined&&<p className="mt-3 text-xs leading-relaxed text-slate-400">{answeredPassage[i]===q.answer?'✓ ঠিক উত্তর। ':'সঠিক উত্তর: '+q.options[q.answer]+'. '}{q.explanation}</p>}</div>)}</div>
            {passageDone&&<div className="flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-emerald-400/5 p-3 text-sm text-emerald-200"><CheckCircle2 size={18}/> Passage complete! {completed.length} / 6 finished.</div>}
          </Card>}
      </section>}

      <Card className="space-y-3">
        <div className="flex items-center gap-2"><BookOpenCheck size={19} className="text-accent"/><h2 className="font-bold">{t('Reading tips')}</h2></div>
        <div className="grid gap-2 sm:grid-cols-2">{READING_TIPS.map((tip,i)=><div key={tip} className="flex gap-3 rounded-xl bg-white/[.035] p-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 text-xs font-bold text-accent">{i+1}</span><p className="text-sm leading-relaxed text-slate-300">{tip}</p></div>)}</div>
      </Card>
    </div>
  );
}
