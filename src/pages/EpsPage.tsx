import { useMemo, useState } from 'react';
import { Check, Factory, Play, RotateCcw, Volume2, X } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { EPS_QUESTIONS, EPS_WORDS, epsXp } from '../lib/eps';

export function EpsPage() {
  const { settings } = useSettings();
  const bn = settings.language === 'bn';
  const { speak } = useKoreanAudio();
  const { recordPracticeXp } = useProgress();
  const [tab, setTab] = useState<'words'|'mock'>('words');
  const [cat, setCat] = useState('all');
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number|null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const words = useMemo(()=>EPS_WORDS.filter(w=>cat==='all'||w.cat===cat),[cat]);
  const q = EPS_QUESTIONS[idx];
  const cats: [string,string,string][] = [['all','All','সব'],['work','Workplace','কর্মস্থল'],['safety','Safety','নিরাপত্তা'],['tools','Tools','যন্ত্রপাতি'],['signs','Signs','সাইন']];
  function pick(i:number){ if(picked!==null) return; setPicked(i); if(i===q.answer) setScore(s=>s+1); }
  function next(){ if(idx+1>=EPS_QUESTIONS.length){ setDone(true); recordPracticeXp(epsXp(score)); } else { setIdx(idx+1); setPicked(null);} }
  function restart(){ setIdx(0); setPicked(null); setScore(0); setDone(false); }
  return <div className="mx-auto max-w-4xl px-4 py-6">
    <h1 className="flex items-center gap-2 text-2xl font-bold"><Factory/> EPS-TOPIK {bn?'স্পেশাল':'Special'}</h1>
    <p className="mt-1 text-sm opacity-80">{bn?'কোরিয়ায় কাজের জন্য কারখানা, নিরাপত্তা আর সাইনের কোরিয়ান — EPS পরীক্ষার স্টাইলে।':'Factory, safety and sign Korean for working in Korea — in EPS exam style.'}</p>
    <div className="mt-4 flex gap-2">
      <button onClick={()=>setTab('words')} className={`rounded-full px-4 py-2 ${tab==='words'?'bg-accent text-black':'border'}`}>{bn?'শব্দ':'Words'}</button>
      <button onClick={()=>setTab('mock')} className={`rounded-full px-4 py-2 ${tab==='mock'?'bg-accent text-black':'border'}`}>{bn?'মিনি মক টেস্ট':'Mini mock'}</button>
    </div>
    {tab==='words' ? <>
      <div className="mt-4 flex flex-wrap gap-2">{cats.map(([id,en,b])=><button key={id} onClick={()=>setCat(id)} className={`rounded-full px-3 py-1 text-sm ${cat===id?'bg-accent text-black':'border'}`}>{bn?b:en}</button>)}</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{words.map(w=><div key={w.ko} className="flex items-center justify-between rounded-2xl border p-4">
        <div><div className="text-xl font-bold">{w.ko}</div><div className="text-xs opacity-70">{w.rom}</div><div>{bn?w.bn:w.en}</div></div>
        <button aria-label={`Listen ${w.ko}`} onClick={()=>speak(w.ko)} className="rounded-full border p-2"><Volume2 size={18}/></button>
      </div>)}</div>
    </> : done ? <div className="mt-6 rounded-2xl border p-6 text-center">
      <div className="text-3xl font-bold">{score}/{EPS_QUESTIONS.length}</div>
      <p className="mt-2">{bn?`+${epsXp(score)} XP পেয়েছো!`:`You earned +${epsXp(score)} XP!`}</p>
      <button onClick={restart} className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-black"><RotateCcw size={16}/>{bn?'আবার':'Again'}</button>
    </div> : <div className="mt-6 rounded-2xl border p-5">
      <div className="text-xs opacity-70">{idx+1}/{EPS_QUESTIONS.length} · {q.type==='listening'?(bn?'শোনা':'Listening'):(bn?'পড়া':'Reading')}</div>
      {q.type==='listening' ? <button onClick={()=>speak(q.speak!)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-black"><Play size={16}/>{bn?'শোনো':'Listen'}</button>
        : <div className="mt-4 text-2xl font-bold">{q.passage}</div>}
      <p className="mt-4 font-medium">{bn?q.qBn:q.qEn}</p>
      <div className="mt-3 grid gap-2">{(bn?q.optionsBn:q.optionsEn).map((o,i)=>{
        const state = picked===null?'':i===q.answer?'border-green-500 bg-green-500/10':i===picked?'border-red-500 bg-red-500/10':'opacity-60';
        return <button key={i} onClick={()=>pick(i)} className={`flex items-center justify-between rounded-xl border p-3 text-left ${state}`}>{o}{picked!==null&&i===q.answer&&<Check size={16}/>}{picked===i&&i!==q.answer&&<X size={16}/>}</button>})}
      </div>
      {picked!==null&&<button onClick={next} className="mt-4 rounded-full bg-accent px-4 py-2 text-black">{idx+1>=EPS_QUESTIONS.length?(bn?'ফলাফল':'Result'):(bn?'পরেরটা':'Next')}</button>}
    </div>}
  </div>;
}
