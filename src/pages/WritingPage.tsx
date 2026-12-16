import {useEffect,useRef,useState} from 'react';
import {PenLine,Volume2,Undo2,Trash2,Check,ChevronRight} from 'lucide-react';
import {useProgress} from '../contexts/ProgressContext';
import {useSettings} from '../contexts/SettingsContext';
import {useKoreanAudio} from '../hooks/useKoreanAudio';
import {WRITING_ITEMS,writingScore,writingXp,type WritingLevel} from '../lib/writing';
type Pt={x:number;y:number}; type Stroke=Pt[];
const SIZE=640;
export function WritingPage(){
 const {settings}=useSettings(); const bn=settings.language==='bn';
 const {speak}=useKoreanAudio(); const {recordPracticeXp}=useProgress();
 const [level,setLevel]=useState<WritingLevel>('jamo'); const [idx,setIdx]=useState(0);
 const [strokes,setStrokes]=useState<Stroke[]>([]); const [score,setScore]=useState<number|null>(null);
 const [claimed,setClaimed]=useState<Set<string>>(new Set()); const [xpTotal,setXpTotal]=useState(0);
 const canvasRef=useRef<HTMLCanvasElement>(null); const drawing=useRef<Stroke|null>(null);
 const items=WRITING_ITEMS[level]; const item=items[idx%items.length];
 const fontSize=item.text.length>1?300:420;
 function drawGuide(ctx:CanvasRenderingContext2D,alpha:number){ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#888';ctx.font=`700 ${fontSize}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(item.text,SIZE/2,SIZE/2+10);ctx.restore();}
 useEffect(()=>{const c=canvasRef.current;if(!c)return;const ctx=c.getContext('2d')!;ctx.clearRect(0,0,SIZE,SIZE);
  ctx.strokeStyle='rgba(128,128,128,.25)';ctx.setLineDash([8,8]);ctx.strokeRect(40,40,SIZE-80,SIZE-80);ctx.beginPath();ctx.moveTo(SIZE/2,40);ctx.lineTo(SIZE/2,SIZE-40);ctx.moveTo(40,SIZE/2);ctx.lineTo(SIZE-40,SIZE/2);ctx.stroke();ctx.setLineDash([]);
  drawGuide(ctx,0.18);
  ctx.strokeStyle='#f5c518';ctx.lineWidth=18;ctx.lineCap='round';ctx.lineJoin='round';
  for(const s of strokes){if(s.length<2){if(s[0]){ctx.beginPath();ctx.arc(s[0].x,s[0].y,9,0,7);ctx.fillStyle='#f5c518';ctx.fill();}continue;}ctx.beginPath();ctx.moveTo(s[0].x,s[0].y);for(const p of s.slice(1))ctx.lineTo(p.x,p.y);ctx.stroke();}
 },[strokes,item]);
 function pos(e:React.PointerEvent):Pt{const r=canvasRef.current!.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*SIZE,y:(e.clientY-r.top)/r.height*SIZE};}
 function check(){
  const guide=document.createElement('canvas');guide.width=SIZE;guide.height=SIZE;const g=guide.getContext('2d')!;g.fillStyle='#000';g.font=`700 ${fontSize}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(item.text,SIZE/2,SIZE/2+10);
  const ink=document.createElement('canvas');ink.width=SIZE;ink.height=SIZE;const ic=ink.getContext('2d')!;ic.strokeStyle='#000';ic.lineWidth=34;ic.lineCap='round';ic.lineJoin='round';
  for(const s of strokes){if(!s.length)continue;ic.beginPath();ic.moveTo(s[0].x,s[0].y);for(const p of s.slice(1))ic.lineTo(p.x,p.y);ic.stroke();}
  const gd=g.getImageData(0,0,SIZE,SIZE).data, id=ic.getImageData(0,0,SIZE,SIZE).data;
  let guidePx=0,covered=0,inkPx=0,inkOn=0;
  // dilate guide check by sampling ink with thick strokes already
  for(let i=3;i<gd.length;i+=16){const isG=gd[i]>40,isI=id[i]>40;if(isG){guidePx++;if(isI)covered++;}if(isI){inkPx++;if(isG)inkOn++;}}
  const coverage=guidePx?covered/guidePx:0; const precision=inkPx?Math.min(1,(inkOn/Math.max(1,inkPx))*2.2):0;
  const sc=strokes.length?writingScore(coverage,precision):0; setScore(sc);
  const key=`${level}-${item.text}`; const xp=Math.min(writingXp(sc),30-xpTotal);
  if(xp>0&&!claimed.has(key)){recordPracticeXp(xp);setXpTotal(xpTotal+xp);setClaimed(new Set(claimed).add(key));}
 }
 function next(){setIdx(idx+1);setStrokes([]);setScore(null);}
 const levels:[WritingLevel,string,string][]=[['jamo','Letters','অক্ষর'],['syllable','Syllables','সিলেবল'],['word','Words','শব্দ']];
 return <div className="mx-auto max-w-3xl px-4 py-6">
  <h1 className="flex items-center gap-2 text-2xl font-bold"><PenLine/> {bn?'হাতে লেখা অনুশীলন':'Handwriting practice'}</h1>
  <p className="mt-1 text-sm opacity-80">{bn?'আঙুল দিয়ে হালকা অক্ষরটার উপর লেখো, তারপর চেক করো।':'Trace over the faint character with your finger, then check.'}</p>
  <div className="mt-4 flex gap-2">{levels.map(([l,en,b])=><button key={l} onClick={()=>{setLevel(l);setIdx(0);setStrokes([]);setScore(null);}} className={`rounded-full px-3 py-1.5 text-sm ${l===level?'bg-accent text-black':'border'}`}>{bn?b:en}</button>)}</div>
  <div className="mt-4 flex items-center justify-between rounded-2xl border p-4">
   <div><div className="text-3xl font-bold">{item.text} <span className="text-base opacity-70">{item.roman}</span></div><div className="text-sm opacity-80">{bn?item.bn:item.en}</div></div>
   <button onClick={()=>speak(item.text)} className="rounded-full border p-3" aria-label="Listen"><Volume2/></button>
  </div>
  <canvas ref={canvasRef} width={SIZE} height={SIZE} className="mt-4 aspect-square w-full touch-none rounded-2xl border bg-white/[.03]"
   onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drawing.current=[pos(e)];setStrokes([...strokes,drawing.current]);setScore(null);}}
   onPointerMove={e=>{if(!drawing.current)return;drawing.current.push(pos(e));setStrokes([...strokes.slice(0,-1),[...drawing.current]]);}}
   onPointerUp={()=>{drawing.current=null;}} onPointerCancel={()=>{drawing.current=null;}}/>
  <div className="mt-4 flex flex-wrap gap-2">
   <button onClick={()=>{setStrokes(strokes.slice(0,-1));setScore(null);}} className="flex items-center gap-1 rounded-full border px-4 py-2"><Undo2 size={16}/>{bn?'ফেরত':'Undo'}</button>
   <button onClick={()=>{setStrokes([]);setScore(null);}} className="flex items-center gap-1 rounded-full border px-4 py-2"><Trash2 size={16}/>{bn?'মুছো':'Clear'}</button>
   <button onClick={check} className="flex items-center gap-1 rounded-full bg-accent px-4 py-2 font-semibold text-black"><Check size={16}/>{bn?'চেক করো':'Check'}</button>
   <button onClick={next} className="flex items-center gap-1 rounded-full border px-4 py-2">{bn?'পরেরটা':'Next'}<ChevronRight size={16}/></button>
  </div>
  {score!==null&&<div className="mt-4 rounded-2xl border p-4 text-center"><div className="text-3xl font-bold">{score}%</div>
   <p className="text-sm opacity-80">{score>=85?(bn?'দারুণ লিখেছো!':'Beautiful writing!'):score>=55?(bn?'ভালো হচ্ছে, আরেকবার চেষ্টা করো।':'Good — try once more to get closer.'):score>0?(bn?'অক্ষরটার উপর ধীরে ধীরে লেখো।':'Trace slowly right over the character.'):(bn?'আগে কিছু লেখো।':'Draw something first.')}</p>
   <p className="mt-1 text-xs opacity-60">{bn?'এটা মোটামুটি হিসাব — আসল হাতের লেখা শিক্ষকই ভালো বুঝবেন।':'Rough guide only — a teacher judges real handwriting best.'} · XP {xpTotal}/30</p></div>}
 </div>;
}
