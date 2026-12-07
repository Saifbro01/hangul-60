import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, CheckCircle2, ChevronLeft, Circle, Lightbulb } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { getLesson, buildQuiz, PASS_PERCENT, LESSONS } from '../data/lessons';
import { AudioPanel, KoreanPlayer } from '../components/AudioControls';
import { SpeechChallenge } from '../components/SpeakingPanel';
import { Button, Card, EmptyState, ProgressBar, Tag, useToast } from '../components/ui';
import { lessonOf } from '../utils/progressState';
import { normalizeKorean } from '../utils/speechFeedback';
import {
  lessonChallenge,
  lessonDescription,
  lessonDialogueLines,
  lessonExplain,
  lessonHomework,
  lessonListeningQuestions,
  lessonObjectives,
  lessonRealLife,
  lessonRoleplay,
  lessonTitle,
  lessonWriting,
  quizInstruction,
  quizPrompt,
} from '../lib/lessonText';
import type { Language } from '../lib/i18n';
import type { LessonData, QuizQuestion, WritingExercise } from '../types';

type Tab = 'reading' | 'listening' | 'speaking' | 'test' | 'homework';
const TABS: { id: Tab; label: string }[] = [
  { id: 'reading', label: 'Reading' },
  { id: 'listening', label: 'Listening' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'test', label: 'Daily test' },
  { id: 'homework', label: 'Homework & writing' },
];

export default function LessonPage() {
  const { day } = useParams();
  const dayNum = Number(day);
  const lesson = getLesson(dayNum);
  const { state, setFlag, recordQuiz, toggleBookmark, addStudyMinute, setLastLesson } = useProgress();
  const { settings } = useSettings();
  const language = settings.language;
  const { show } = useToast();
  const [tab, setTab] = useState<Tab>('reading');

  const lp = lessonOf(state, dayNum);

  // Track study time: one minute per minute while the page is visible.
  const addRef = useRef(addStudyMinute);
  addRef.current = addStudyMinute;
  useEffect(() => {
    if (!lesson) return;
    setLastLesson(dayNum);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') addRef.current();
    }, 60_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayNum, lesson]);

  if (!lesson) {
    return (
      <EmptyState
        title="This lesson is not available yet"
        text="Only published lessons can be opened. The rest of the course is being prepared."
      />
    );
  }

  const idx = LESSONS.findIndex((l) => l.day === dayNum);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  const steps = [lp.reading, lp.listening, lp.speaking, (lp.quizBest ?? 0) >= PASS_PERCENT];
  const percent = (steps.filter(Boolean).length / steps.length) * 100;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/lessons" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
          <ChevronLeft size={16} /> All lessons
        </Link>
        <p className="eyebrow mt-3">
          Day {lesson.day} · Module {lesson.module}
        </p>
        <h1 className="mt-2 text-[2.3rem] font-semibold leading-tight text-ivory">{lessonTitle(lesson, language)}</h1>
        <p className="mt-2 text-slate-400">{lessonDescription(lesson, language)}</p>
      </div>

      <Card className="space-y-4">
        <ProgressBar value={percent} label={lp.completed ? 'Lesson complete' : 'Lesson progress'} />
        <div className="flex flex-wrap gap-2 text-xs">
          <StepChip done={lp.reading} label="Reading" />
          <StepChip done={lp.listening} label="Listening" />
          <StepChip done={lp.speaking} label="Speaking" />
          <StepChip done={(lp.quizBest ?? 0) >= PASS_PERCENT} label={`Test ≥ ${PASS_PERCENT}%`} />
        </div>
      </Card>

      {/* Tabs */}
      <div role="tablist" className="flex min-w-0 max-w-full gap-1 overflow-x-auto rounded-xl border border-white/10 bg-charcoal/60 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.id ? 'bg-accent/20 font-semibold text-[#f3e3bd] shadow-[inset_0_1px_0_rgba(255,255,255,.08)]' : 'text-slate-400 hover:text-ivory'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'reading' && (
        <ReadingTab
          lesson={lesson}
          language={language}
          done={lp.reading}
          onDone={() => setFlag(dayNum, 'reading')}
          bookmarks={state.bookmarks}
          toggleBookmark={toggleBookmark}
        />
      )}
      {tab === 'listening' && <ListeningTab lesson={lesson} language={language} done={lp.listening} onDone={() => setFlag(dayNum, 'listening')} />}
      {tab === 'speaking' && (
        <SpeakingTab lesson={lesson} language={language} done={lp.speaking} onDone={() => setFlag(dayNum, 'speaking')} />
      )}
      {tab === 'test' && (
        <TestTab
          lesson={lesson}
          language={language}
          bestPercent={lp.quizBest}
          onSubmit={(score, total, wrong) => {
            recordQuiz(dayNum, score, total, wrong);
            const pct = Math.round((score / total) * 100);
            show(
              pct >= PASS_PERCENT ? `Test passed: ${pct}%` : `Score ${pct}%. Review and try again.`,
              pct >= PASS_PERCENT ? 'success' : 'info',
            );
          }}
        />
      )}
      {tab === 'homework' && <HomeworkTab lesson={lesson} language={language} />}

      <div className="flex flex-wrap justify-between gap-3 pt-4">
        {prev ? (
          <Link to={`/lesson/${prev.day}`}>
            <Button variant="secondary">← Day {prev.day}</Button>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/lesson/${next.day}`}>
            <Button variant="secondary">Day {next.day} →</Button>
          </Link>
        ) : <span />}
      </div>
    </div>
  );
}

function StepChip({ done, label }: { done: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${done ? 'border-success/40 bg-success/10 text-jade' : 'border-white/10 text-slate-400'}`}>
      {done ? <CheckCircle2 size={14} /> : <Circle size={14} />} {label}
    </span>
  );
}

/* ---------- Reading ---------- */
function ReadingTab({
  lesson,
  language,
  done,
  onDone,
  bookmarks,
  toggleBookmark,
}: {
  lesson: LessonData;
  language: Language;
  done: boolean;
  onDone: () => void;
  bookmarks: { korean: string }[];
  toggleBookmark: (v: LessonData['vocabulary'][number]) => void;
}) {
  return (
    <div className="space-y-5">
      <Card className="space-y-3">
        <h2 className="font-bold">Grammar explanation</h2>
        <p className="text-slate-200">{lessonExplain(lesson, language)}</p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-400">
          {lessonObjectives(lesson, language).map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </Card>

      {lesson.examples && lesson.examples.length > 0 && (
        <Card className="space-y-3">
          <h2 className="font-bold">Example sentences</h2>
          {lesson.examples.map((ex) => (
            <div key={ex.korean} className="rounded-xl bg-ink/60 p-4">
              <p className="korean text-xl font-semibold text-ivory">{ex.korean}</p>
              <p className="mt-1 text-sm text-slate-300">{language === 'bn' ? ex.bangla : ex.english}</p>
              {language === 'bn' && ex.english && <p className="text-sm text-slate-400">{ex.english}</p>}
              <div className="mt-2">
                <KoreanPlayer text={ex.korean} compact />
              </div>
            </div>
          ))}
        </Card>
      )}

      {lessonRealLife(lesson, language).length > 0 && (
        <Card className="space-y-2">
          <h2 className="font-bold">Real-life usage</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
            {lessonRealLife(lesson, language).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Card>
      )}

      <div>
        <h2 className="mb-3 font-bold">Vocabulary (listen, then tap the bookmark for difficult words)</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {lesson.vocabulary.map((v) => {
            const saved = bookmarks.some((b) => b.korean === v.korean);
            return (
              <Card key={v.korean} className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="korean text-4xl font-semibold text-ivory">{v.korean}</p>
                  <p className="mt-1 text-sm text-electric">{v.romanization}</p>
                  <p className="text-sm text-slate-300">{language === 'bn' ? v.bangla : v.english}</p>
                  <p className="text-sm text-slate-400">{language === 'bn' ? v.english : v.bangla}</p>
                  <div className="mt-3">
                    <KoreanPlayer text={v.korean} compact />
                  </div>
                </div>
                <button
                  onClick={() => toggleBookmark(v)}
                  aria-label={saved ? 'Remove bookmark' : 'Bookmark this word'}
                  className="tap-target inline-flex items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  {saved ? <BookmarkCheck size={20} className="text-accent" /> : <Bookmark size={20} />}
                </button>
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-slate-300">Finished the reading? Mark it complete to earn XP.</p>
        <Button onClick={onDone} disabled={done}>
          {done ? '✓ Reading complete' : 'Mark reading complete'}
        </Button>
      </Card>
    </div>
  );
}

/* ---------- Listening ---------- */
function ListeningTab({ lesson, language, done, onDone }: { lesson: LessonData; language: Language; done: boolean; onDone: () => void }) {
  const [heard, setHeard] = useState(false);
  return (
    <div className="space-y-5">
      <Card className="space-y-4">
        <h2 className="font-bold">Listen to the dialogue</h2>
        <p className="text-sm text-slate-400">Use slow practice first, then normal speed. Repeat each line out loud.</p>
        <AudioPanel text={lesson.dialogue[0]?.korean ?? ''} />
      </Card>

      <Card className="space-y-4">
        {lesson.dialogue.map((line, i) => (
          <div key={i} className="rounded-xl bg-ink/60 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500">{line.speaker}</p>
            <p className="korean mt-1 text-2xl font-semibold text-ivory">{line.korean}</p>
            <p className="mt-1 text-sm text-slate-400">{language === 'bn' ? line.bangla ?? line.english : line.english}</p>
            {language === 'bn'
              ? line.bangla && <p className="mt-1 text-xs text-slate-500">{line.english}</p>
              : line.bangla && <p className="mt-1 text-xs text-slate-500">{line.bangla}</p>}
            <div className="mt-3">
              <KoreanPlayer text={line.korean} compact onPlay={() => setHeard(true)} />
            </div>
          </div>
        ))}
      </Card>

      {lesson.listeningQuestions && lesson.listeningQuestions.length > 0 && (
        <ListeningQuestions questions={lesson.listeningQuestions} language={language} />
      )}

      <Card className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-slate-300">
          {heard || done ? 'Good. Mark listening complete when you are done.' : 'Play at least one line to unlock this step.'}
        </p>
        <Button onClick={onDone} disabled={done || !heard}>
          {done ? '✓ Listening complete' : 'Mark listening complete'}
        </Button>
      </Card>
    </div>
  );
}

/** Listening comprehension questions: play a line, choose the answer, get instant feedback. Not stored. */
function ListeningQuestions({
  questions,
  language,
}: {
  questions: NonNullable<LessonData['listeningQuestions']>;
  language: Language;
}) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  return (
    <Card className="space-y-5">
      <div>
        <h2 className="font-bold">Listening comprehension</h2>
        <p className="text-xs text-slate-400">Play the audio, then choose the answer.</p>
      </div>
      {questions.map((q, qi) => {
        const choice = picked[qi];
        const question = language === 'bn' ? q.questionBn ?? q.question : q.question;
        const instruction = language === 'bn' ? q.instructionBn ?? q.instruction ?? q.question : q.instruction ?? '';
        return (
          <div key={qi} className="space-y-3 rounded-xl bg-ink/60 p-4">
            <p className="font-semibold">
              {qi + 1}. {question}
            </p>
            {instruction && <p className="text-xs text-slate-400">{instruction}</p>}
            {q.speak && <KoreanPlayer text={q.speak} compact />}
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((opt, oi) => {
                const answered = choice !== undefined;
                const isRight = oi === q.answer;
                return (
                  <button
                    key={oi}
                    disabled={answered}
                    onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                    className={`min-h-12 rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                      answered && isRight
                        ? 'border-success bg-jade/15 text-green-200'
                        : answered && choice === oi
                          ? 'border-red-500 bg-red-500/10 text-red-200'
                          : 'border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {choice !== undefined && (
              <p className={`text-sm ${choice === q.answer ? 'text-jade' : 'text-amber-300'}`}>
                {choice === q.answer ? 'Correct.' : `Not quite. The answer is: ${q.options[q.answer]}`}
              </p>
            )}
          </div>
        );
      })}
    </Card>
  );
}

/* ---------- Speaking ---------- */
function SpeakingTab({ lesson, language, done, onDone }: { lesson: LessonData; language: Language; done: boolean; onDone: () => void }) {
  const [attempted, setAttempted] = useState(false);
  const [practised, setPractised] = useState(false);
  const drills = useMemo(() => lesson.vocabulary.slice(0, 6), [lesson]);

  return (
    <div className="space-y-5">
      <Card className="space-y-4">
        <h2 className="font-bold">Repeat after the model</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {drills.map((v) => (
            <div key={v.korean} className="rounded-xl bg-ink/60 p-4">
              <p className="korean text-2xl font-bold">{v.korean}</p>
              <p className="text-xs text-slate-400">{v.romanization} · {language === 'bn' ? v.bangla : v.english}</p>
              <div className="mt-2">
                <KoreanPlayer text={v.korean} compact />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-2">
        <p className="text-xs uppercase tracking-wider text-slate-400">
          Roleplay · {lessonRoleplay(lesson, language).scenario}
        </p>
        <p className="text-slate-200">{lessonRoleplay(lesson, language).prompt}</p>
      </Card>

      <SpeechChallenge
        target={lesson.challengeBn?.target ?? lesson.challenge.target}
        prompt={lessonChallenge(lesson, language).prompt}
        onAttempt={() => setAttempted(true)}
      />

      <Card className="flex flex-col gap-4">
        <label className="flex items-start gap-2 text-sm text-slate-300">
          <input type="checkbox" className="mt-1" checked={practised} onChange={(e) => setPractised(e.target.checked)} />
          I practised every drill and the challenge out loud. (Use this if speech recognition is not available.)
        </label>
        <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-slate-500">
            The speech check only compares text. It does not score your pronunciation.
          </p>
          <Button onClick={onDone} disabled={done || !(attempted || practised)}>
            {done ? '✓ Speaking complete' : 'Mark speaking complete'}
          </Button>
        </div>
      </Card>
    </div>
  );
}

/* ---------- Daily test ---------- */
function TestTab({
  lesson,
  language,
  bestPercent,
  onSubmit,
}: {
  lesson: LessonData;
  language: Language;
  bestPercent: number | null;
  onSubmit: (score: number, total: number, wrong: string[]) => void;
}) {
  const questions: QuizQuestion[] = useMemo(() => buildQuiz(lesson), [lesson]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ score: number; total: number; wrong: string[] } | null>(null);

  const answeredAll = questions.every((q) => answers[q.id] !== undefined);

  const submit = () => {
    const wrong = questions.filter((q) => answers[q.id] !== q.answer).map((q) => q.wordKorean);
    const score = questions.length - wrong.length;
    setResult({ score, total: questions.length, wrong });
    onSubmit(score, questions.length, wrong);
  };

  const retry = () => {
    setAnswers({});
    setResult(null);
  };

  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">Daily test</h2>
          <p className="text-sm text-slate-400">
            10 questions + 5 listening questions. Pass mark: {PASS_PERCENT}%. Speaking challenge is in the Speaking tab.
          </p>
        </div>
        {bestPercent !== null && <Tag tone={bestPercent >= PASS_PERCENT ? 'success' : 'muted'}>Best: {bestPercent}%</Tag>}
      </Card>

      {questions.map((q, i) => {
        const chosen = answers[q.id];
        const isCorrect = result && chosen === q.answer;
        return (
          <Card key={q.id} className="space-y-3">
            <p className="text-xs text-slate-500">Question {i + 1} · {q.kind === 'listening' ? 'Listening' : 'Multiple choice'}</p>
            <p className="font-semibold">{quizPrompt(q, language)}</p>
            {quizInstruction(q, language) && <p className="text-xs text-slate-400">{quizInstruction(q, language)}</p>}
            {q.kind === 'listening' && q.speak && <KoreanPlayer text={q.speak} compact />}
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((opt, oi) => {
                const selected = chosen === oi;
                const showCorrect = !!result && oi === q.answer;
                const showWrong = !!result && selected && oi !== q.answer;
                return (
                  <button
                    key={oi}
                    disabled={!!result}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                    className={`korean min-h-12 rounded-xl border px-4 py-3 text-left text-sm transition ${
                      showCorrect
                        ? 'border-success bg-jade/15 text-green-200'
                        : showWrong
                          ? 'border-red-500 bg-red-500/10 text-red-200'
                          : selected
                            ? 'border-accent bg-accent/15 text-[#f3e3bd]'
                            : 'border-white/10 bg-ink/40 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {result && (
              <p className={`text-sm ${isCorrect ? 'text-jade' : 'text-amber-300'}`}>
                {isCorrect ? 'Correct.' : `Answer: ${q.options[q.answer]}`}
              </p>
            )}
          </Card>
        );
      })}

      {!result ? (
        <Button className="w-full py-3" onClick={submit} disabled={!answeredAll}>
          {answeredAll ? 'Submit test' : `Answer all questions (${Object.keys(answers).length}/${questions.length})`}
        </Button>
      ) : (
        <Card className="space-y-3 text-center">
          <p className="text-4xl font-black">
            {Math.round((result.score / result.total) * 100)}%
          </p>
          <p className="text-slate-300">
            {result.score} of {result.total} correct.{' '}
            {result.score / result.total >= PASS_PERCENT / 100
              ? 'Passed. Your score is saved.'
              : 'Not passed yet. Wrong words go into your revision list.'}
          </p>
          <Button variant="secondary" onClick={retry}>Try again</Button>
        </Card>
      )}
    </div>
  );
}

/* ---------- Homework and writing ---------- */
function HomeworkTab({ lesson, language }: { lesson: LessonData; language: Language }) {
  const homework = lessonHomework(lesson, language);
  const writing = lessonWriting(lesson, language);
  const items = [
    { title: 'Vocabulary revision', text: homework.vocabulary },
    { title: 'Reading assignment', text: homework.reading },
    { title: 'Listening assignment', text: homework.listening },
    { title: 'Speaking assignment', text: homework.speaking },
  ];
  return (
    <div className="space-y-5">
      {writing && <WritingPractice exercise={writing} language={language} />}
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((h) => (
          <Card key={h.title}>
            <h2 className="font-bold">{h.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{h.text}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

/** Korean typing practice. Spaces and punctuation are ignored when checking. Nothing is saved. */
function WritingPractice({ exercise, language }: { exercise: WritingExercise; language: string }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);

  const check = () => {
    const given = normalizeKorean(text);
    const ok = exercise.answers.some((a) => normalizeKorean(a) === given);
    setStatus(ok ? 'right' : 'wrong');
  };

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-bold">Writing practice</h2>
        <p className="mt-1 text-slate-200">{language === 'bn' && exercise.promptBn ? exercise.promptBn : exercise.prompt}</p>
      </div>
      <label className="block text-sm">
        <span className="sr-only">Your Korean answer</span>
        <input
          className="korean w-full rounded-xl border border-white/10 bg-ink px-4 py-3 text-lg outline-none focus:border-accent"
          placeholder="Type in Korean (Hangul)…"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setStatus('idle');
          }}
          lang="ko"
          autoComplete="off"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button onClick={check} disabled={text.trim().length === 0}>Check answer</Button>
        {exercise.hint && (
          <Button variant="ghost" onClick={() => setShowHint((s) => !s)}>
            <Lightbulb size={16} /> {showHint ? 'Hide hint' : 'Hint'}
          </Button>
        )}
      </div>
      {showHint && (language === 'bn' && exercise.hintBn ? exercise.hintBn : exercise.hint) && (
        <p className="text-sm text-slate-400">{language === 'bn' && exercise.hintBn ? exercise.hintBn : exercise.hint}</p>
      )}
      {status === 'right' && <p className="text-sm text-jade">Correct. Well done.</p>}
      {status === 'wrong' && (
        <p className="text-sm text-amber-300">
          Not quite. Check the word order and the endings, then try again. Example answer: {exercise.answers[0]}
        </p>
      )}
    </Card>
  );
}
