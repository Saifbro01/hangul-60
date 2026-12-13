// Minimal-pair listening sets for the Listening lab.
//
// Each set holds sounds that learners commonly mix up. The drill plays one
// option and the learner picks what they heard. Nothing here is written to
// progress; the lab is a standalone ear-training exercise.

export interface ListeningOption {
  korean: string;
  romanization: string;
  bangla: string;
  english: string;
}

export interface ListeningSet {
  id: string;
  label: string;
  labelBn: string;
  hint: string;
  hintBn: string;
  options: ListeningOption[];
}

export const LISTENING_SETS: ListeningSet[] = [
  {
    id: 'eo-o',
    label: 'ㅓ vs ㅗ',
    labelBn: 'ㅓ বনাম ㅗ',
    hint: 'ㅓ is said with relaxed, unrounded lips. ㅗ needs rounded lips.',
    hintBn: 'ㅓ ঠোঁট গোল না করে, ㅗ ঠোঁট গোল করে উচ্চারণ হয়।',
    options: [
      { korean: '검', romanization: 'geom', bangla: 'তলোয়ার', english: 'sword' },
      { korean: '곰', romanization: 'gom', bangla: 'ভাল্লুক', english: 'bear' },
      { korean: '점', romanization: 'jeom', bangla: 'বিন্দু / পয়েন্ট', english: 'point' },
      { korean: '좀', romanization: 'jom', bangla: 'একটু', english: 'a little' },
    ],
  },
  {
    id: 'eu-u',
    label: 'ㅡ vs ㅜ',
    labelBn: 'ㅡ বনাম ㅜ',
    hint: 'ㅡ is flat with unrounded lips. ㅜ is round.',
    hintBn: 'ㅡ ঠোঁট গোল না করে, ㅜ ঠোঁট গোল করে।',
    options: [
      { korean: '그', romanization: 'geu', bangla: 'ওই, সেই', english: 'that' },
      { korean: '구', romanization: 'gu', bangla: 'নয় (৯)', english: 'nine' },
      { korean: '등', romanization: 'deung', bangla: 'পিঠ', english: 'back' },
      { korean: '둥', romanization: 'dung', bangla: 'গোল', english: 'round' },
    ],
  },
  {
    id: 'ae-e',
    label: 'ㅐ vs ㅔ',
    labelBn: 'ㅐ বনাম ㅔ',
    hint: 'Many modern speakers say these the same. Listen for the word, not just the vowel.',
    hintBn: 'আধুনিক উচ্চারণে অনেকে দুটোকে একই বলেন। শব্দটা শুনে মিলিয়ে নিন।',
    options: [
      { korean: '개', romanization: 'gae', bangla: 'কুকুর', english: 'dog' },
      { korean: '게', romanization: 'ge', bangla: 'কাঁকড়া', english: 'crab' },
    ],
  },
  {
    id: 'eo-u',
    label: 'ㅓ vs ㅜ',
    labelBn: 'ㅓ বনাম ㅜ',
    hint: 'Keep ㅓ open; ㅜ is rounded and shorter.',
    hintBn: 'ㅓ খোলা রাখুন; ㅜ গোল ঠোঁটে, একটু ছোট।',
    options: [
      { korean: '걸', romanization: 'geol', bangla: 'হাঁটা (মূলধাতু)', english: 'walk (stem)' },
      { korean: '굴', romanization: 'gul', bangla: 'ঝিনুক', english: 'oyster' },
    ],
  },
  {
    id: 'g-kk-k',
    label: 'ㄱ vs ㄲ vs ㅋ',
    labelBn: 'ㄱ বনাম ㄲ বনাম ㅋ',
    hint: 'ㄱ is soft, ㄲ is tense, ㅋ comes with a puff of air.',
    hintBn: 'ㄱ নরম, ㄲ টান টান, ㅋ হাওয়া ছেড়ে।',
    options: [
      { korean: '가', romanization: 'ga', bangla: 'যাওয়া', english: 'go' },
      { korean: '까', romanization: 'kka', bangla: 'ছোলা', english: 'peel' },
      { korean: '카', romanization: 'ka', bangla: 'গাড়ি (car)', english: 'car' },
    ],
  },
  {
    id: 'd-tt-t',
    label: 'ㄷ vs ㄸ vs ㅌ',
    labelBn: 'ㄷ বনাম ㄸ বনাম ㅌ',
    hint: 'ㄷ is soft, ㄸ is tense, ㅌ is aspirated.',
    hintBn: 'ㄷ নরম, ㄸ টান টান, ㅌ হাওয়া ছেড়ে।',
    options: [
      { korean: '다', romanization: 'da', bangla: 'সব', english: 'all' },
      { korean: '따', romanization: 'tta', bangla: 'তোলা', english: 'pick' },
      { korean: '타', romanization: 'ta', bangla: 'চড়া', english: 'ride' },
    ],
  },
  {
    id: 'b-pp-p',
    label: 'ㅂ vs ㅃ vs ㅍ',
    labelBn: 'ㅂ বনাম ㅃ বনাম ㅍ',
    hint: 'ㅂ is soft, ㅃ is tense, ㅍ is aspirated.',
    hintBn: 'ㅂ নরম, ㅃ টান টান, ㅍ হাওয়া ছেড়ে।',
    options: [
      { korean: '불', romanization: 'bul', bangla: 'আগুন', english: 'fire' },
      { korean: '뿔', romanization: 'ppul', bangla: 'শিং', english: 'horn' },
      { korean: '풀', romanization: 'pul', bangla: 'ঘাস', english: 'grass' },
    ],
  },
  {
    id: 'j-jj-ch',
    label: 'ㅈ vs ㅉ vs ㅊ',
    labelBn: 'ㅈ বনাম ㅉ বনাম ㅊ',
    hint: 'ㅈ is soft, ㅉ is tense, ㅊ has a puff of air.',
    hintBn: 'ㅈ নরম, ㅉ টান টান, ㅊ হাওয়া ছেড়ে।',
    options: [
      { korean: '자', romanization: 'ja', bangla: 'ঘুমানো', english: 'sleep (stem)' },
      { korean: '짜', romanization: 'jja', bangla: 'লবণাক্ত', english: 'salty' },
      { korean: '차', romanization: 'cha', bangla: 'চা', english: 'tea' },
    ],
  },
  {
    id: 's-ss',
    label: 'ㅅ vs ㅆ',
    labelBn: 'ㅅ বনাম ㅆ',
    hint: 'ㅅ is soft and light; ㅆ is tense and sharper.',
    hintBn: 'ㅅ নরম ও হালকা; ㅆ টান টান ও ধারালো।',
    options: [
      { korean: '살', romanization: 'sal', bangla: 'মাংস', english: 'flesh' },
      { korean: '쌀', romanization: 'ssal', bangla: 'চাল', english: 'rice' },
    ],
  },
  {
    id: 'd-t',
    label: 'ㄷ vs ㅌ',
    labelBn: 'ㄷ বনাম ㅌ',
    hint: 'ㄷ has no air; ㅌ comes with a clear puff.',
    hintBn: 'ㄷ-এ হাওয়া নেই; ㅌ-এ স্পষ্ট হাওয়া।',
    options: [
      { korean: '달', romanization: 'dal', bangla: 'চাঁদ', english: 'moon' },
      { korean: '탈', romanization: 'tal', bangla: 'মুখোশ', english: 'mask' },
    ],
  },
  {
    id: 'j-ch',
    label: 'ㅈ vs ㅊ',
    labelBn: 'ㅈ বনাম ㅊ',
    hint: 'ㅈ is soft; ㅊ is aspirated.',
    hintBn: 'ㅈ নরম; ㅊ-এ হাওয়া ছাড়ুন।',
    options: [
      { korean: '잠', romanization: 'jam', bangla: 'ঘুম', english: 'sleep' },
      { korean: '참', romanization: 'cham', bangla: 'সত্যিই', english: 'really' },
    ],
  },
  {
    id: 's-ss-2',
    label: 'ㅅ vs ㅆ',
    labelBn: 'ㅅ বনাম ㅆ',
    hint: 'Same pair, new words. ㅆ is the tense one.',
    hintBn: 'একই জোড়া, নতুন শব্দ। ㅆ হলো টান টান।',
    options: [
      { korean: '사', romanization: 'sa', bangla: 'কেনা', english: 'buy' },
      { korean: '싸', romanization: 'ssa', bangla: 'সস্তা', english: 'cheap' },
    ],
  },
];
