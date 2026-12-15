import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Lock } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card } from '../components/ui';
import { PASS_PERCENT, buildFinalExam } from '../data/lessons';
import { TOTAL_LESSONS, completedDays, courseComplete, passedFinal } from '../utils/progressState';

interface Result {
  score: number;
  total: number;
}

export default function FinalExamPage() {
  const { state, recordFinal } = useProgress();
  const { t } = useSettings();
  const questions = useMemo(() => buildFinalExam(), []);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Result | null>(null);

  const done = completedDays(state).length;
  const unlocked = courseComplete(state);
  const passed = passedFinal(state);
  const answeredAll = questions.every((q) => picked[q.id] !== undefined);

  if (!unlocked) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold">{t('Final exam')}</h1>
        <Card className="flex items-start gap-4">
          <Lock className="mt-1 shrink-0 text-slate-400" />
          <div className="space-y-2">
            <p className="font-bold">{t('The final exam is locked.')}</p>
            <p className="text-slate-300">
              {t('Complete all {total} lessons first. You have finished {done} of {total}.', { total: TOTAL_LESSONS, done })}
            </p>
            <Link to="/lessons" className="text-sm font-semibold text-accent hover:underline">{t('Go to lessons')}</Link>
          </div>
        </Card>
      </div>
    );
  }

  const submit = () => {
    const wrong: string[] = [];
    let score = 0;
    for (const q of questions) {
      if (picked[q.id] === q.answer) score += 1;
      else wrong.push(q.wordKorean);
    }
    recordFinal(score, questions.length, wrong);
    setResult({ score, total: questions.length });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const retry = () => {
    setPicked({});
    setResult(null);
  };

  const percent = result ? Math.round((result.score / result.total) * 100) : 0;
  const didPass = result !== null && percent >= PASS_PERCENT;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">{t('Final exam')}</h1>
        <p className="text-slate-400">
          {t('{count} questions from all {total} lessons. Pass mark: {pass}%.', { count: questions.length, total: TOTAL_LESSONS, pass: PASS_PERCENT })}
        </p>
      </div>

      {passed && !result && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-accent/40">
          <p className="flex items-center gap-2 font-semibold"><Award size={18} /> {t('You have already passed the final exam.')}</p>
          <Link to="/certificate" className="text-sm font-semibold text-accent hover:underline">{t('View certificate')}</Link>
        </Card>
      )}

      {result && (
        <Card className={`space-y-3 ${didPass ? 'border-accent/40' : 'border-red-500/40'}`}>
          <p className="text-2xl font-extrabold">
            {result.score} / {result.total} ({percent}%)
          </p>
          <p className="text-slate-300">
            {didPass
              ? t('Congratulations, you passed the final exam. Your certificate is ready.')
              : t('You need {pass}% to pass. Review the lessons and try again.', { pass: PASS_PERCENT })}
          </p>
          <div className="flex flex-wrap gap-3">
            {didPass && (
              <Link to="/certificate">
                <Button>{t('View certificate')}</Button>
              </Link>
            )}
            <Button variant="secondary" onClick={retry}>{t('Try again')}</Button>
          </div>
        </Card>
      )}

      {!result && (
        <>
          <div className="space-y-4">
            {questions.map((q, idx) => (
              <Card key={q.id} className="space-y-3">
                <p className="text-xs text-slate-500">{t('Question {n}', { n: idx + 1 })}</p>
                <p className="font-semibold">
                  {q.prompt.includes('"') ? (
                    <>
                      {q.prompt.split('"')[0]}
                      <span className="korean text-xl">{q.wordKorean}</span>
                      {q.prompt.split('"')[2]}
                    </>
                  ) : (
                    q.prompt
                  )}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const selected = picked[q.id] === oi;
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => setPicked((p) => ({ ...p, [q.id]: oi }))}
                        className={`rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                          selected ? 'border-accent bg-accent/15 text-[#f3e3bd]' : 'border-white/10 text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>

          <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-xs text-slate-500">
              {t('{done} of {total} answered. You can submit once every question has an answer.', { done: Object.keys(picked).length, total: questions.length })}
            </p>
            <Button onClick={submit} disabled={!answeredAll}>{t('Submit final exam')}</Button>
          </div>
        </>
      )}
    </div>
  );
}
