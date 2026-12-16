import { useState } from 'react';
import { Clapperboard, Volume2 } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { DRAMA_SCENES, dramaXp } from '../lib/drama';
export function DramaPage(){
 const {settings}=useSettings(); const bn=settings.language==='bn';
 const {speak}=useKoreanAudio(); const {recordPracticeXp}=useProgress();
 const [sceneId,setSceneId]=useState(DRAMA_SCENES[0].id);
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [claimed,setClaimed]=useState<Set<string>>(new Set());
 const scene=DRAMA_SCENES.find(s=>s.id===sceneId)!;
 const correct=scene.quiz.filter((q,i)=>answers[`${scene.id}-${i}`]===q.answer).length;
 const allAnswered=scene.quiz.every((_,i)=>answers[`${scene.id}-${i}`]!==undefined);
 function claim(){ if(claimed.has(scene.id))return; recordPracticeXp(dramaXp(correct)); setClaimed(new Set(claimed).add(scene.id)); }
 return <div className="mx-auto max-w-3xl px-4 py-6">
  <h1 className="flex items-center gap-2 text-2xl font-bold"><Clapperboard/> {bn?'কে-ড্রামা সংলাপ':'K-drama Dialogue'}</h1>
  <p className="mt-1 text-sm opacity-80">{bn?'ড্রামা-স্টাইলের ছোট দৃশ্য — লাইনে ট্যাপ করে শোনো, তারপর কুইজ।':'Short drama-style scenes — tap a line to hear it, then take the quiz.'}</p>
  <div className="mt-4 flex flex-wrap gap-2">{DRAMA_SCENES.map(s=><button key={s.id} onClick={()=>setSceneId(s.id)} className={`rounded-full px-3 py-1.5 text-sm ${s.id===sceneId?'bg-accent text-black':'border'}`}>{bn?s.titleBn:s.titleEn}</button>)}</div>
  <div className="mt-5 rounded-2xl border p-5">
   <h2 className="text-lg font-bold">{bn?scene.titleBn:scene.titleEn}</h2>
   <p className="text-xs opacity-70">{bn?scene.placeBn:scene.placeEn}</p>
   <div className="mt-4 space-y-3">{scene.lines.map((l,i)=><button key={i} onClick={()=>speak(l.ko)} className="block w-full rounded-xl border p-3 text-left hover:border-accent/50">
     <span className="text-xs font-bold text-accent">{l.speaker}</span>
     <span className="flex items-center justify-between gap-2"><span className="text-lg font-medium">{l.ko}</span><Volume2 size={16}/></span>
     <span className="block text-sm opacity-80">{bn?l.bn:l.en}</span>
   </button>)}</div>
  </div>
  <div className="mt-5 rounded-2xl border p-5">
   <h3 className="font-bold">{bn?'কুইজ':'Quiz'}</h3>
   {scene.quiz.map((q,i)=><div key={i} className="mt-3"><p>{bn?q.qBn:q.qEn}</p>
    <div className="mt-2 flex flex-wrap gap-2">{(bn?q.optionsBn:q.optionsEn).map((o,j)=>{const picked=answers[`${scene.id}-${i}`];return <button key={j} onClick={()=>setAnswers({...answers,[`${scene.id}-${i}`]:j})} className={`rounded-full border px-3 py-1.5 text-sm ${picked!==undefined&&j===q.answer?'border-green-500 bg-green-500/10':picked===j?'border-red-500 bg-red-500/10':''}`}>{o}</button>})}</div>
   </div>)}
   {allAnswered&&<button disabled={claimed.has(scene.id)} onClick={claim} className="mt-4 rounded-full bg-accent px-4 py-2 text-black disabled:opacity-50">{claimed.has(scene.id)?(bn?'XP নেওয়া হয়েছে':'XP claimed'):`+${dramaXp(correct)} XP`}</button>}
  </div>
 </div>;
}
