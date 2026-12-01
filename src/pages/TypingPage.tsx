import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock3, Keyboard, Lightbulb } from 'lucide-react';
import { Button, Card, ProgressBar, Tag } from '../components/ui';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { KEYBOARD_ROWS, LESSONS, SENTENCES, SHIFT_KEYS, TIPS, WORDS } from '../data/typing';

type Tab = 'keyboard' | 'lessons' | 'practice' | 'test' | 'tips';
type Drill = { korean: string; bangla: string; keys: string };
const BEST_KEY = 'hangul60:typing:best';
const fingerColor: Record<string,string> = {
  'left pinky':'border-rose-300/30 bg-rose-400/10 text-rose-100','left ring':'border-orange-300/30 bg-orange-400/10 text-orange-100',
  'left middle':'border-amber-300/30 bg-amber-400/10 text-amber-100','left index':'border-lime-300/30 bg-lime-400/10 text-lime-100',
  'right index':'border-cyan-300/30 bg-cyan-400/10 text-cyan-100','right middle':'border-blue-300/30 bg-blue-400/10 text-blue-100',
  'right ring':'border-violet-300/30 bg-violet-400/10 text-violet-100','right pinky':'border-pink-300/30 bg-pink-400/10 text-pink-100',
};
function keyFor(jamo:string) {
  for(const row of KEYBOARD_ROWS) for(const key of row) {
    if(key.jamo===jamo) return key;
    if(key.shiftJamo===jamo) return {...key,key:key.key.toUpperCase(),jamo};
  }
  const shift=SHIFT_KEYS.find(x=>x.jamo===jamo);
  return shift?{key:shift.key,jamo,finger:shift.finger}:null;
}
function bestValue(){try{return Number(localStorage.getItem(BEST_KEY)??0)||0;}catch{return 0;}}
function latinKeyInfo(key:string) {
  if(key===key.toUpperCase()) return SHIFT_KEYS.find(x=>x.key===key)??null;
  return KEYBOARD_ROWS.flat().find(x=>x.key===key.toLowerCase())??null;
}

function VirtualKeyboard({onKey,activeKey}:{onKey:(key:{key:string;jamo:string;finger:string})=>void;activeKey?:string}) {
function VirtualKeyboard({onKey,activeKey}:{onKey:(key:{key:string;jamo:string;finger:string})=>void;activeKey?:string}) {
 const {speak}=useKoreanAudio();
 const tap=(key:{key:string;jamo:string;finger:string})=>{onKey(key);speak(key.jamo);};
 return <div className="max-w-full space-y-2 overflow-x-auto pb-2" aria-label="Korean two-set virtual keyboard">
  <p className="text-xs text-slate-500">Swipe horizontally if the keys feel cramped on your screen.</p>
  <div className="min-w-[436px] space-y-2">
   {KEYBOARD_ROWS.map((row,i)=><div key={i} className="grid grid-cols-10 gap-1">{row.map(key=>{
    const shiftTarget=activeKey===key.key.toUpperCase()&&!!key.shiftJamo;
    const active=activeKey===key.key||shiftTarget;
    const shown=shiftTarget?{key:key.key.toUpperCase(),jamo:key.shiftJamo??key.jamo,finger:key.finger}:key;
    return <button key={key.key} type="button" onClick={()=>tap(shown)} aria-label={key.key+' makes '+key.jamo+(key.shiftJamo?', shift makes '+key.shiftJamo:'')} className={'relative flex h-11 min-w-10 flex-col items-center justify-center rounded-lg border px-0.5 text-xs transition '+fingerColor[key.finger]+' '+(active?'ring-2 ring-white ring-offset-1 ring-offset-ink':'hover:brightness-125')}>
     <span className="absolute left-1 top-0.5 text-[9px] font-bold opacity-70">{key.key}</span><span className="korean text-base font-bold">{key.jamo}</span>{key.shiftJamo&&<span className="korean text-[9px] leading-none opacity-70">⇧ {key.shiftJamo}</span>}
    </button>;
   })}</div>)}
   <div className="grid grid-cols-5 gap-1">{SHIFT_KEYS.map(key=><button key={key.key} type="button" onClick={()=>tap({key:key.key,jamo:key.jamo,finger:key.finger})} aria-label={'Shift '+key.key+' makes '+key.jamo} className={'flex h-11 min-w-10 items-center justify-center gap-1 rounded-lg border text-xs '+fingerColor[key.finger]+' '+(activeKey===key.key?'ring-2 ring-white ring-offset-1 ring-offset-ink':'')}><b>{key.key}</b><span className="korean font-bold">{key.jamo}</span></button>)}</div>
  </div>
 </div>;
}

export default function TypingPage(){
 const [tab,setTab]=useState<Tab>('keyboard'),[lastKey,setLastKey]=useState('');
 const [selectedLesson,setSelectedLesson]=useState<string|null>(null),[lessonIndex,setLessonIndex]=useState(0),[lessonCorrect,setLessonCorrect]=useState(0),[lessonWrong,setLessonWrong]=useState(0),[lessonFinished,setLessonFinished]=useState(false);
 const [practiceType,setPracticeType]=useState<'word'|'sentence'>('word'),[practiceIndex,setPracticeIndex]=useState(0),[practiceInput,setPracticeInput]=useState(''),[hintVisible,setHintVisible]=useState(false);
 const [testActive,setTestActive]=useState(false),[testTime,setTestTime]=useState(60),[testIndex,setTestIndex]=useState(0),[testInput,setTestInput]=useState(''),[testScore,setTestScore]=useState(0),[testTyped,setTestTyped]=useState(0),[testCorrectChars,setTestCorrectChars]=useState(0),[best,setBest]=useState(bestValue);
 const {speak}=useKoreanAudio();
 const lesson=LESSONS.find(x=>x.id===selectedLesson)??null,target=lesson?.targets[lessonIndex]??'',targetKey=keyFor(target);
 const items:Drill[]=practiceType==='word'?WORDS:SENTENCES,practice=items[practiceIndex%items.length],currentTest=WORDS[testIndex%WORDS.length];
 const elapsed=60-testTime,testWpm=elapsed>0?Math.round(testCorrectChars/(elapsed/60)/5):0,testAccuracy=testTyped>0?Math.round(testCorrectChars/testTyped*100):100;
 const practiceAccuracy=practiceInput.length?Math.round(practiceInput.split('').filter((ch,i)=>ch===practice.keys[i]).length/practiceInput.length*100):100;
 const handleLessonKey=useCallback((pressed:string)=>{
   if(!lesson||lessonFinished)return;
   if(pressed===targetKey?.key){setLessonCorrect(v=>v+1);if(lessonIndex+1>=lesson.targets.length)setLessonFinished(true);else setLessonIndex(v=>v+1);}
   else setLessonWrong(v=>v+1);
 },[lesson,lessonFinished,targetKey,lessonIndex]);
 useEffect(()=>{
   if(tab!=='lessons'||!lesson||lessonFinished)return;
   const onDown=(event:KeyboardEvent)=>{if(event.ctrlKey||event.altKey||event.metaKey)return;const key=event.key.length===1?event.key:'';if(key){event.preventDefault();handleLessonKey(key);}};
   window.addEventListener('keydown',onDown);return()=>window.removeEventListener('keydown',onDown);
 },[tab,lesson,lessonFinished,handleLessonKey]);
 useEffect(()=>{if(!testActive||testTime<=0)return;const id=window.setInterval(()=>setTestTime(v=>Math.max(0,v-1)),1000);return()=>window.clearInterval(id);},[testActive,testTime]);
 useEffect(()=>{if(testTime===0)setTestActive(false);},[testTime]);
 const startLesson=(id:string)=>{setSelectedLesson(id);setLessonIndex(0);setLessonCorrect(0);setLessonWrong(0);setLessonFinished(false);};
 const startTest=()=>{setTestActive(true);setTestTime(60);setTestIndex(Math.floor(Math.random()*WORDS.length));setTestInput('');setTestScore(0);setTestTyped(0);setTestCorrectChars(0);};
 const onTestInput=(value:string)=>{
   if(!testActive)return;setTestInput(value);
   const added=value.slice(testInput.length);
   setTestTyped(v=>v+added.length);
   const matches=added.split('').filter((ch,i)=>ch===currentTest.keys[testInput.length+i]).length;
   setTestCorrectChars(v=>v+matches);
   if(value===currentTest.keys){setTestScore(v=>{const n=v+1;if(n>best){setBest(n);try{localStorage.setItem(BEST_KEY,String(n));}catch{/* in-memory best */} }return n;});setTestIndex(v=>v+1);setTestInput('');}
 };
 const onVirtual=(key:{key:string;jamo:string;finger:string})=>{setLastKey(key.key);if(tab==='lessons'&&selectedLesson)handleLessonKey(key.key);if(tab==='practice')setPracticeInput(v=>v+key.key);if(tab==='test'&&testActive)onTestInput(testInput+key.key);};
 const fingerNames=['left pinky','left ring','left middle','left index','right index','right middle','right ring','right pinky'];
 return <div className="space-y-6">
  <header className="reveal"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.22em] text-violet-200/80">HANGUL 60 · Practice Lab</p><h1 className="mt-1 text-3xl font-extrabold tracking-tight text-gradient md:text-4xl">Korean Typing Trainer</h1><p className="mt-2 max-w-2xl text-sm text-slate-400">কোরিয়ান IME ছাড়াই Latin key sequence টাইপ করে 두벌식 keyboard শিখুন।</p></div><Tag tone="success">2-set · QWERTY</Tag></div><div className="mt-4"><Link to="/reading" className="glass-hover inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-violet-200">Reading Lab <ArrowRight size={15}/></Link></div></header>
  <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Typing trainer sections">{([{id:'keyboard',label:'Keyboard'},{id:'lessons',label:'Lessons'},{id:'practice',label:'Practice'},{id:'test',label:'60-second test'},{id:'tips',label:'Tips'}] as const).map(x=><button key={x.id} type="button" role="tab" aria-selected={tab===x.id} onClick={()=>setTab(x.id)} className={'shrink-0 rounded-xl border px-3 py-2.5 text-sm font-semibold transition '+(tab===x.id?'border-violet-300/40 bg-violet-400/15 text-white':'border-white/10 bg-white/[.03] text-slate-400 hover:bg-white/[.07]')}>{x.label}</button>)}</div>

  {tab==='keyboard'&&<Card className="glass-strong space-y-5"><div><div className="flex items-center gap-2"><Keyboard size={19} className="text-violet-200"/><h2 className="text-xl font-bold">두벌식 Korean keyboard</h2></div><p className="mt-1 text-sm text-slate-400">একটি key চাপলে কোন জ্যামো তৈরি হয় শুনুন ও দেখুন। মোবাইলে key-তে tap করুন।</p></div><VirtualKeyboard onKey={key=>setLastKey(key.key)} activeKey={lastKey}/><div className="rounded-xl border border-violet-300/15 bg-violet-400/[.05] p-4"><p className="text-xs uppercase tracking-wider text-violet-200">Selected key</p><p className="korean mt-1 text-3xl font-black">{lastKey?(latinKeyInfo(lastKey)?.jamo??'—'):'Tap any key'}</p><p className="mt-1 text-sm text-slate-400">{lastKey?'Key '+lastKey+' · '+(latinKeyInfo(lastKey)?.finger??''):'Choose a key to hear its sound.'}</p></div><div><h3 className="mb-2 text-sm font-bold">Finger colour guide</h3><div className="flex flex-wrap gap-2">{fingerNames.map(f=><span key={f} className={'rounded-lg border px-2.5 py-1.5 text-xs '+fingerColor[f]}>{f}</span>)}</div></div></Card>}

  {tab==='lessons'&&<section className="space-y-4">{!lesson?<><div><h2 className="text-xl font-bold">Progressive typing lessons</h2><p className="text-sm text-slate-400">প্রথমে key দেখে শিখুন, পরে keyboard না দেখে physical key চাপুন।</p></div><div className="grid gap-3 sm:grid-cols-2">{LESSONS.map((item,i)=><Card key={item.id} hover><div className="flex items-center justify-between"><Tag>Lesson {i+1}</Tag><span className="text-xs text-slate-500">8 targets</span></div><h3 className="mt-3 font-bold">{item.title}</h3><p className="mt-2 text-sm text-slate-400">{item.description}</p><Button className="mt-4 w-full" onClick={()=>startLesson(item.id)}>Start lesson <ArrowRight size={15}/></Button></Card>)}</div></>:<Card className="glass-strong space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><button onClick={()=>setSelectedLesson(null)} className="text-xs text-violet-200 hover:underline">← All lessons</button><h2 className="mt-2 text-xl font-bold">{lesson.title}</h2><p className="text-sm text-slate-400">{lesson.description}</p></div><Tag>Target {Math.min(lessonIndex+1,8)} / 8</Tag></div><ProgressBar value={(lessonFinished?8:lessonIndex)/8*100} label={'Correct '+lessonCorrect+' · Wrong '+lessonWrong}/>{!lessonFinished?<><div className="rounded-2xl border border-violet-300/15 bg-violet-400/[.06] p-6 text-center"><p className="text-xs uppercase tracking-wider text-slate-500">Type this jamo</p><p className="korean mt-2 text-6xl font-black">{target}</p><p className="mt-2 text-sm text-violet-200">{targetKey?.key === targetKey?.key.toUpperCase() ? <>Base <b>{targetKey?.key.toLowerCase()}</b> · Shift + <b>{targetKey?.key}</b></> : <>Press <b className="text-lg">{targetKey?.key}</b></>} · {targetKey?.finger}</p><p className="mt-2 text-sm font-semibold text-violet-200">Tap the highlighted key</p><p className="mt-1 text-xs text-slate-500">You can use the physical keyboard too, or tap the virtual key below.</p></div><VirtualKeyboard onKey={onVirtual} activeKey={targetKey?.key}/></>:<div className="py-8 text-center"><CheckCircle2 size={42} className="mx-auto text-emerald-300"/><h3 className="mt-3 text-2xl font-bold">Lesson complete!</h3><p className="mt-2 text-sm text-slate-400">{lessonCorrect} correct · {lessonWrong} wrong · {Math.round(lessonCorrect/(lessonCorrect+lessonWrong||1)*100)}% accuracy</p><Button className="mt-4" onClick={()=>setSelectedLesson(null)}>Back to lessons</Button></div>}</Card>}</section>}

  {tab==='practice'&&<Card className="glass-strong space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Key-sequence practice</h2><p className="text-sm text-slate-400">Korean দেখে সঠিক Latin key sequence লিখুন। Korean IME প্রয়োজন নেই।</p></div><div className="flex gap-2"><Button variant={practiceType==='word'?'primary':'secondary'} onClick={()=>{setPracticeType('word');setPracticeIndex(0);setPracticeInput('');setHintVisible(false);}}>Word</Button><Button variant={practiceType==='sentence'?'primary':'secondary'} onClick={()=>{setPracticeType('sentence');setPracticeIndex(0);setPracticeInput('');setHintVisible(false);}}>Sentence</Button></div></div><div className="rounded-2xl border border-violet-300/15 bg-violet-400/[.06] p-5"><p className="korean text-3xl font-black">{practice.korean}</p><p className="mt-2 text-sm text-slate-300">{practice.bangla}</p></div><label className="block"><span className="mb-2 block text-sm font-semibold">Type the 2-set keys</span><input value={practiceInput} onChange={e=>setPracticeInput(e.target.value)} placeholder="Type Latin keys here…" autoCapitalize="off" autoCorrect="off" spellCheck={false} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 font-mono text-lg tracking-widest text-white outline-none focus:border-violet-300/40 focus:ring-2 focus:ring-violet-400/20"/></label><div className="flex flex-wrap gap-1.5" aria-label="Per-character progress">{practice.keys.split('').map((ch,i)=><span key={i} className={'grid h-9 min-w-8 place-items-center rounded-md border px-2 font-mono text-sm '+(i<practiceInput.length?(practiceInput[i]===ch?'border-emerald-300/30 bg-emerald-400/10 text-emerald-200':'border-red-300/30 bg-red-400/10 text-red-200'):'border-white/10 bg-white/5 text-slate-500')}>{i<practiceInput.length?practiceInput[i]:'·'}</span>)}</div><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-400">Accuracy {practiceAccuracy}% · {Math.min(practiceInput.length,practice.keys.length)} / {practice.keys.length} keys</p><div className="flex gap-2"><Button variant="secondary" onClick={()=>setHintVisible(true)}><Lightbulb size={15}/> Hint</Button><Button variant="ghost" onClick={()=>{setPracticeInput('');setHintVisible(false);}}>Clear</Button></div></div>{hintVisible&&<Tag tone="accent">Next key: {practice.keys[practiceInput.length]??'All done'} · {latinKeyInfo(practice.keys[practiceInput.length])?.finger??'completed'}</Tag>}{practiceInput===practice.keys&&<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300/20 bg-emerald-400/5 p-3"><span className="text-sm text-emerald-200">Perfect sequence! Well done.</span><Button onClick={()=>{setPracticeIndex(v=>v+1);setPracticeInput('');setHintVisible(false);}}>Next <ArrowRight size={15}/></Button></div>}<VirtualKeyboard onKey={key=>setPracticeInput(v=>v+key.key)}/></Card>}

  {tab==='test'&&<Card className="glass-strong space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><Tag>60-second challenge</Tag><h2 className="mt-2 text-xl font-bold">Type as many words as you can</h2><p className="text-sm text-slate-400">Type each exact 2-set sequence. The next word appears when correct.</p></div><div className="text-right"><p className="flex items-center justify-end gap-2 text-2xl font-black tabular-nums"><Clock3 size={18}/>{testTime}s</p><p className="text-xs text-slate-500">Best {best} words</p></div></div><ProgressBar value={elapsed/60*100} label={'Score '+testScore+' · '+testWpm+' WPM · '+testAccuracy+'% accuracy'}/>{!testActive&&testTime===60?<div className="py-8 text-center"><p className="korean text-5xl font-black text-gradient">타자 연습</p><Button className="mt-5" onClick={startTest}>Start 60-second test</Button></div>:<div className="space-y-4"><div className="rounded-2xl border border-violet-300/15 bg-violet-400/[.06] p-5 text-center"><p className="korean text-4xl font-black">{currentTest.korean}</p><p className="mt-2 text-sm text-slate-300">{currentTest.bangla}</p></div><label className="block"><span className="mb-2 block text-sm font-semibold">Key sequence</span><input autoFocus value={testInput} onChange={e=>onTestInput(e.target.value)} disabled={!testActive} placeholder="Type keys…" autoCapitalize="off" autoCorrect="off" spellCheck={false} className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 font-mono text-base tracking-widest text-white outline-none focus:border-violet-300/40"/><VirtualKeyboard onKey={onVirtual}/></label>{!testActive&&testTime===0&&<div className="space-y-3 text-center"><h3 className="text-2xl font-bold">Time!</h3><p className="text-sm text-slate-300">{testScore} words · {testWpm} WPM · {testAccuracy}% accuracy</p><Button onClick={startTest}>Try again</Button></div>}</div>}</Card>}

  {tab==='tips'&&<Card className="space-y-4"><div className="flex items-center gap-2"><Lightbulb size={19} className="text-violet-200"/><h2 className="text-xl font-bold">Typing tips</h2></div><div className="grid gap-3 sm:grid-cols-2">{TIPS.map((tip,i)=><div key={tip} className="flex gap-3 rounded-xl bg-white/[.035] p-4"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-violet-400/15 text-xs font-bold text-violet-200">{i+1}</span><p className="text-sm leading-relaxed text-slate-300">{tip}</p></div>)}</div></Card>}
 </div>;
}
