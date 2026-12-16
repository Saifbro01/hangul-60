export type WritingLevel='jamo'|'syllable'|'word';
export interface WritingItem{text:string;roman:string;en:string;bn:string}
export const WRITING_ITEMS:Record<WritingLevel,WritingItem[]>={
jamo:[['ㄱ','g/k','giyeok','গিয়ক'],['ㄴ','n','nieun','নিউন'],['ㄷ','d/t','digeut','দিগুত'],['ㄹ','r/l','rieul','রিউল'],['ㅁ','m','mieum','মিউম'],['ㅂ','b/p','bieup','বিউপ'],['ㅅ','s','siot','সিওত'],['ㅇ','ng/silent','ieung','ইউং'],['ㅈ','j','jieut','জিউত'],['ㅎ','h','hieut','হিউত'],['ㅏ','a','a vowel','আ স্বর'],['ㅓ','eo','eo vowel','অ স্বর'],['ㅗ','o','o vowel','ও স্বর'],['ㅜ','u','u vowel','উ স্বর'],['ㅡ','eu','eu vowel','উ স্বর (ইউ)'],['ㅣ','i','i vowel','ই স্বর']].map(([text,roman,en,bn])=>({text,roman,en,bn})),
syllable:[['가','ga','ga','গা'],['나','na','na','না'],['다','da','da','দা'],['라','ra','ra','রা'],['마','ma','ma','মা'],['바','ba','ba','বা'],['사','sa','sa','সা'],['아','a','a','আ'],['한','han','han','হান'],['국','guk','guk','গুক'],['말','mal','mal','মাল'],['글','geul','geul','গুল']].map(([text,roman,en,bn])=>({text,roman,en,bn})),
word:[['한국','hanguk','Korea','কোরিয়া'],['사랑','sarang','love','ভালোবাসা'],['친구','chingu','friend','বন্ধু'],['학교','hakgyo','school','স্কুল'],['물','mul','water','পানি'],['밥','bap','rice/meal','ভাত'],['집','jip','home','বাসা'],['책','chaek','book','বই'],['감사','gamsa','thanks','ধন্যবাদ'],['안녕','annyeong','hello','হ্যালো']].map(([text,roman,en,bn])=>({text,roman,en,bn})),
};
export function writingScore(coverage:number,precision:number){const c=Math.min(1,Math.max(0,coverage)),p=Math.min(1,Math.max(0,precision));return Math.round(100*(0.7*c+0.3*p));}
export function writingXp(score:number){return score>=85?10:score>=65?7:score>=45?4:score>=25?2:0;}
