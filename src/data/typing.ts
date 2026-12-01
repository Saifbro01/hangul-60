export interface KeyboardKey { key: string; jamo: string; shiftJamo?: string; finger: string; row: number; column: number }
export interface TypingLesson { id: string; title: string; description: string; targets: string[] }
export interface TypingWord { korean: string; romanization: string; bangla: string; keys: string }
export interface TypingSentence { korean: string; bangla: string; keys: string }

export const KEYBOARD_ROWS: KeyboardKey[][] = [
  [
    { key: 'q', jamo: 'ㅂ', shiftJamo: 'ㅃ', finger: 'left pinky', row: 1, column: 1 },
    { key: 'w', jamo: 'ㅈ', shiftJamo: 'ㅉ', finger: 'left ring', row: 1, column: 2 },
    { key: 'e', jamo: 'ㄷ', shiftJamo: 'ㄸ', finger: 'left middle', row: 1, column: 3 },
    { key: 'r', jamo: 'ㄱ', shiftJamo: 'ㄲ', finger: 'left index', row: 1, column: 4 },
    { key: 't', jamo: 'ㅅ', shiftJamo: 'ㅆ', finger: 'left index', row: 1, column: 5 },
    { key: 'y', jamo: 'ㅛ', finger: 'right index', row: 1, column: 6 },
    { key: 'u', jamo: 'ㅕ', finger: 'right index', row: 1, column: 7 },
    { key: 'i', jamo: 'ㅑ', finger: 'right middle', row: 1, column: 8 },
    { key: 'o', jamo: 'ㅐ', finger: 'right ring', row: 1, column: 9 },
    { key: 'p', jamo: 'ㅔ', finger: 'right pinky', row: 1, column: 10 },
  ],
  [
    { key: 'a', jamo: 'ㅁ', finger: 'left pinky', row: 2, column: 1 },
    { key: 's', jamo: 'ㄴ', finger: 'left ring', row: 2, column: 2 },
    { key: 'd', jamo: 'ㅇ', finger: 'left middle', row: 2, column: 3 },
    { key: 'f', jamo: 'ㄹ', finger: 'left index', row: 2, column: 4 },
    { key: 'g', jamo: 'ㅎ', finger: 'left index', row: 2, column: 5 },
    { key: 'h', jamo: 'ㅗ', finger: 'right index', row: 2, column: 6 },
    { key: 'j', jamo: 'ㅓ', finger: 'right index', row: 2, column: 7 },
    { key: 'k', jamo: 'ㅏ', finger: 'right middle', row: 2, column: 8 },
    { key: 'l', jamo: 'ㅣ', finger: 'right ring', row: 2, column: 9 },
  ],
  [
    { key: 'z', jamo: 'ㅋ', finger: 'left pinky', row: 3, column: 1 },
    { key: 'x', jamo: 'ㅌ', finger: 'left ring', row: 3, column: 2 },
    { key: 'c', jamo: 'ㅊ', finger: 'left middle', row: 3, column: 3 },
    { key: 'v', jamo: 'ㅍ', finger: 'left index', row: 3, column: 4 },
    { key: 'b', jamo: 'ㅠ', finger: 'right index', row: 3, column: 5 },
    { key: 'n', jamo: 'ㅜ', finger: 'right index', row: 3, column: 6 },
    { key: 'm', jamo: 'ㅡ', finger: 'right middle', row: 3, column: 7 },
  ],
];

export const SHIFT_KEYS = [
  { key: 'Q', jamo: 'ㅃ', base: 'ㅂ', finger: 'left pinky' },
  { key: 'W', jamo: 'ㅉ', base: 'ㅈ', finger: 'left ring' },
  { key: 'E', jamo: 'ㄸ', base: 'ㄷ', finger: 'left middle' },
  { key: 'R', jamo: 'ㄲ', base: 'ㄱ', finger: 'left index' },
  { key: 'T', jamo: 'ㅆ', base: 'ㅅ', finger: 'left index' },
];

export const LESSONS: TypingLesson[] = [
  { id: 'home', title: 'Home-row consonants', description: 'Start with the middle row and learn where the basic consonants live.', targets: ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ'] },
  { id: 'vowels', title: 'Basic vowels', description: 'Practise the main vowels using both hands.', targets: ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ', 'ㅐ', 'ㅔ'] },
  { id: 'top', title: 'Top-row consonants', description: 'Add the top-row consonants to your typing map.', targets: ['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅋ', 'ㅌ', 'ㅊ'] },
  { id: 'y-vowels', title: 'Y-vowels and ae/e', description: 'Learn the y-vowels and the common ae/e keys.', targets: ['ㅛ', 'ㅕ', 'ㅑ', 'ㅠ', 'ㅐ', 'ㅔ', 'ㅜ', 'ㅡ'] },
  { id: 'tense', title: 'Tense consonants with Shift', description: 'Hold Shift to type the five tense consonants.', targets: ['ㅃ', 'ㅉ', 'ㄸ', 'ㄲ', 'ㅆ', 'ㅂ', 'ㄱ', 'ㅅ'] },
];

const romanization: Record<string, string> = {
  '안녕': 'annyeong', '감사합니다': 'gamsahamnida', '안녕하세요': 'annyeonghaseyo', '사랑': 'sarang', '친구': 'chingu',
  '학교': 'hakgyo', '학생': 'haksaeng', '선생님': 'seonsaengnim', '가족': 'gajok', '한국': 'hanguk',
  '한국어': 'hangugeo', '공부': 'gongbu', '책': 'chaek', '물': 'mul', '밥': 'bap', '커피': 'keopi',
  '사과': 'sagwa', '우유': 'uyu', '학교에': 'hakgyoe', '집에': 'jibe', '오늘': 'oneul', '내일': 'naeil',
  '아침': 'achim', '저녁': 'jeonyeok', '버스': 'beoseu', '지하철': 'jihacheol', '시간': 'sigan', '이름': 'ireum',
  '이것': 'igeot', '주세요': 'juseyo',
};

export const WORDS: TypingWord[] = [
  { korean: '안녕', romanization: 'annyeong', bangla: 'হ্যালো / বিদায়', keys: 'dkssud' },
  { korean: '감사합니다', romanization: 'gamsahamnida', bangla: 'ধন্যবাদ', keys: 'rkqtkgkqslek' },
  { korean: '안녕하세요', romanization: 'annyeonghaseyo', bangla: 'নমস্কার', keys: 'dkssudgktpdy' },
  { korean: '사랑', romanization: 'sarang', bangla: 'ভালোবাসা', keys: 'tkfkd' },
  { korean: '친구', romanization: 'chingu', bangla: 'বন্ধু', keys: 'cljsrn' },
  { korean: '학교', romanization: 'hakgyo', bangla: 'স্কুল', keys: 'gkr ry' .replaceAll(' ', '') },
  { korean: '학생', romanization: 'haksaeng', bangla: 'শিক্ষার্থী', keys: 'gkrtod' },
  { korean: '선생님', romanization: 'seonsaengnim', bangla: 'শিক্ষক', keys: 'tjs todsla' .replaceAll(' ', '') },
  { korean: '가족', romanization: 'gajok', bangla: 'পরিবার', keys: 'rkwh r' .replaceAll(' ', '') },
  { korean: '한국', romanization: 'hanguk', bangla: 'কোরিয়া', keys: 'gksrnr' },
  { korean: '한국어', romanization: 'hangugeo', bangla: 'কোরিয়ান ভাষা', keys: 'gksrnrdj' },
  { korean: '공부', romanization: 'gongbu', bangla: 'পড়াশোনা', keys: 'rhdeqn' },
  { korean: '책', romanization: 'chaek', bangla: 'বই', keys: 'cor' },
  { korean: '물', romanization: 'mul', bangla: 'পানি', keys: 'anf' },
  { korean: '밥', romanization: 'bap', bangla: 'ভাত / খাবার', keys: 'qkq' },
  { korean: '커피', romanization: 'keopi', bangla: 'কফি', keys: 'zjvl' },
  { korean: '사과', romanization: 'sagwa', bangla: 'আপেল', keys: 'tk rhk'.replaceAll(' ', '') },
  { korean: '우유', romanization: 'uyu', bangla: 'দুধ', keys: 'dndb' },
  { korean: '학교에', romanization: 'hakgyoe', bangla: 'স্কুলে', keys: 'gkrrydp' },
  { korean: '집에', romanization: 'jibe', bangla: 'বাড়িতে', keys: 'wlqdp' },
  { korean: '오늘', romanization: 'oneul', bangla: 'আজ', keys: 'dhsmf' },
  { korean: '내일', romanization: 'naeil', bangla: 'আগামীকাল', keys: 'so dlf'.replaceAll(' ', '') },
  { korean: '아침', romanization: 'achim', bangla: 'সকাল', keys: 'dkcl a'.replaceAll(' ', '') },
  { korean: '저녁', romanization: 'jeonyeok', bangla: 'সন্ধ্যা', keys: 'wjsdur' },
  { korean: '버스', romanization: 'beoseu', bangla: 'বাস', keys: 'qjt m'.replaceAll(' ', '') },
  { korean: '지하철', romanization: 'jihacheol', bangla: 'পাতাল রেল', keys: 'wl gk cjf'.replaceAll(' ', '') },
  { korean: '시간', romanization: 'sigan', bangla: 'সময়', keys: 'tlrks' },
  { korean: '이름', romanization: 'ireum', bangla: 'নাম', keys: 'dlfma' },
  { korean: '이것', romanization: 'igeot', bangla: 'এটি', keys: 'djrjt' },
  { korean: '주세요', romanization: 'juseyo', bangla: 'দিন, দয়া করে', keys: 'wn tpd y'.replaceAll(' ', '') },
];

export const SENTENCES: TypingSentence[] = [
  { korean: '안녕하세요.', bangla: 'নমস্কার।', keys: 'dkssudgktpdy.' },
  { korean: '감사합니다.', bangla: 'ধন্যবাদ।', keys: 'rkqtkgkqslek.' },
  { korean: '저는 학생입니다.', bangla: 'আমি একজন শিক্ষার্থী।', keys: 'wjsms gkrtoddlqslek.' },
  { korean: '저는 사이프입니다.', bangla: 'আমি সাইফ।', keys: 'wjsms tkdlvm dlek.' },
  { korean: '한국어를 공부해요.', bangla: 'আমি কোরিয়ান পড়াশোনা করি।', keys: 'gksrnrdmf rhdeogody.' },
  { korean: '물을 주세요.', bangla: 'পানি দিন, দয়া করে।', keys: 'anfdmf wntpdy.' },
  { korean: '학교에 가요.', bangla: 'স্কুলে যাই।', keys: 'gkrrp rkdy.' },
  { korean: '친구를 만나요.', bangla: 'বন্ধুর সঙ্গে দেখা করি।', keys: 'cljsrnfm aksksdy.' },
  { korean: '오늘 날씨가 좋아요.', bangla: 'আজ আবহাওয়া ভালো।', keys: 'dhsmf skfTl rk whdkdy.' .replaceAll(' ', '') },
  { korean: '내일 부산에 가요.', bangla: 'আগামীকাল বুসানে যাব।', keys: 'so dlf qntksdp rkdy.' .replaceAll(' ', '') },
];

export const TIPS = [
  'আঙুলগুলো home row (a, s, d, f এবং j, k, l) থেকে শুরু করুন।',
  'কীবোর্ডের দিকে না তাকিয়ে স্ক্রিনে লেখা দেখার অভ্যাস করুন।',
  'দ্রুত টাইপের চেয়ে স্থির ছন্দ ও সঠিক key sequence বেশি গুরুত্বপূর্ণ।',
  'দুই হাত ব্যবহার করুন এবং প্রতিটি key-এর finger hint অনুসরণ করুন।',
  'ㅃ, ㅉ, ㄸ, ㄲ, ㅆ লিখতে Shift ধরে সংশ্লিষ্ট key চাপুন।',
  'প্রতিদিন ১০ মিনিট অনুশীলন করুন—প্রথমে জ্যামো, পরে শব্দ ও বাক্য।',
];
