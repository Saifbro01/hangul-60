import type { LessonData } from '../../types';

// Module 1 — Hangul Fundamentals (Days 1–10).
// Every Korean string here is standard, polite, natural Korean.
// Bangla pronunciation is an approximate guide to help a Bangla speaker start.

const hw = (vocab: string, reading: string, listening: string, speaking: string) => ({
  vocabulary: vocab,
  reading,
  listening,
  speaking,
});

export const MODULE1: LessonData[] = [
  {
    day: 1,
    module: 1,
    title: 'Vowels: the first 10 letters',
    titleBn: 'স্বর: প্রথম ১০টি অক্ষর',
    description: 'Learn the 10 basic vowel letters and their sounds.',
    descriptionBn: '১০টি মৌলিক স্বর অক্ষর এবং তাদের উচ্চারণ শিখুন।',
    objectives: [
      'Recognise the vowels ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ ㅑ ㅕ ㅛ ㅠ',
      'Pronounce each vowel slowly and clearly',
    ],
    objectivesBn: [
      '১০টি স্বর অক্ষর চিনতে শিখুন',
      'প্রতিটি স্বর ধীরে ও স্পষ্টভাবে উচ্চারণ করুন',
    ],
    explainEn:
      'Hangul has 24 basic letters: 14 consonants and 10 vowels. Vowels such as ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ are short lines. ㅑ ㅕ ㅛ ㅠ add a "y" sound. A syllable always needs a consonant, so the silent ㅇ is used before a vowel when there is no consonant.',
    explainBn:
      'হাঙুলে মোট ২৪টি মৌলিক অক্ষর আছে: ১৪টি ব্যঞ্জন এবং ১০টি স্বর। ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ সরল স্বর, আর ㅑ ㅕ ㅛ ㅠ-তে "ইয়" শব্দ যোগ হয়। প্রতিটি সিলেবলে একটি ব্যঞ্জন থাকা দরকার, তাই ব্যঞ্জন না থাকলে নীরব ㅇ বসে।',
    vocabulary: [
      { korean: 'ㅏ', romanization: 'a', bangla: 'আ', english: 'sound "a" (as in father)' },
      { korean: 'ㅓ', romanization: 'eo', bangla: 'অ', english: 'sound "eo" (open mouth, like "aw")' },
      { korean: 'ㅗ', romanization: 'o', bangla: 'ও', english: 'sound "o" (as in go)' },
      { korean: 'ㅜ', romanization: 'u', bangla: 'উ', english: 'sound "u" (as in moon)' },
      { korean: 'ㅡ', romanization: 'eu', bangla: 'উ (ঠোঁট চ্যাপ্টা)', english: 'sound "eu" (lips spread, tongue back)' },
      { korean: 'ㅣ', romanization: 'i', bangla: 'ই', english: 'sound "i" (as in see)' },
      { korean: 'ㅑ', romanization: 'ya', bangla: 'ইয়া', english: 'sound "ya" (as in yard)' },
      { korean: 'ㅕ', romanization: 'yeo', bangla: 'ইয়ো', english: 'sound "yeo" (as in yaw)' },
      { korean: 'ㅛ', romanization: 'yo', bangla: 'ইও', english: 'sound "yo" (as in yoga)' },
      { korean: 'ㅠ', romanization: 'yu', bangla: 'ইউ', english: 'sound "yu" (as in you)' },
    ],
    dialogue: [
      { speaker: 'Teacher', korean: '아, 어, 오, 우, 으, 이', english: 'a, eo, o, u, eu, i — listen and repeat' , bangla: 'আ, ইও, ও, উ, ইউ, ই — শুনে পুনরাবৃত্তি করুন' },
      { speaker: 'You', korean: '야, 여, 요, 유', english: 'ya, yeo, yo, yu — repeat aloud' , bangla: 'ইয়া, ইয়ও, ইয়ো, ইউ — জোরে বলুন' },
    ],
    roleplay: {
      scenario: 'Sound practice with a teacher',
      prompt: 'Say each vowel after the teacher, then say them in a different order.',
    },
    roleplayBn: {
      scenario: 'শিক্ষকের সাথে উচ্চারণ অনুশীলন',
      prompt: 'শিক্ষকের পর শুনে প্রতিটি স্বর বলুন, তারপর আলাদা ক্রমে বলুন।',
    },
    challenge: { prompt: 'Say the syllable "a" clearly.', target: '아' },
    challengeBn: { prompt: 'সিলেবল "আ" স্পষ্টভাবে বলুন।', target: '아' },
    homework: hw(
      'Write each of the 10 vowels three times and say its sound aloud.',
      'Read the vowel table from top to bottom, aloud, twice.',
      'Listen to the vowel dialogue twice and repeat each sound.',
      'Record yourself saying 아 어 오 우 으 이 and listen back.',
    ),
    homeworkBn: {
      vocabulary: '১০টি স্বর লিখে তাদের উচ্চারণ বলুন।',
      reading: 'মাথার উপর থেকে নিচে স্বর টেবিলটা জোরে পড়ুন, দুইবার।',
      listening: 'স্বরের সংলাপটা দুইবার শুনে প্রতিটি উচ্চারণ দুইবার করুন।',
      speaking: 'আ ও অ ও উ উ ই — নিজের কাছে নিজেকে রেকর্ড করে শুনুন।',
    },
  },
  {
    day: 2,
    module: 1,
    title: 'Consonants: the first 10 letters',
    titleBn: 'ব্যঞ্জন: প্রথম ১০টি অক্ষর',
    description: 'Learn 10 basic consonants and how they sound at the start of a syllable.',
    descriptionBn: '১০টি মৌলিক ব্যঞ্জন অক্ষর এবং সিলেবলের শুরুতে তাদের উচ্চারণ শিখুন।',
    objectives: [
      'Recognise the consonants ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅎ',
      'Know that ㅇ is silent at the start of a syllable',
    ],
    objectivesBn: [
      '১০টি ব্যঞ্জন অক্ষর চিনতে শিখুন',
      'সিলেবলের শুরুতে ㅇ নীরব হয় — সেটা জানতে শিখুন',
    ],
    explainEn:
      'Consonants change sound depending on position. ㄱ, ㄷ, ㅂ, ㅈ are often "g/d/b/j" at the start of a word and "k/t/p/t" in the middle. ㅇ is silent at the start of a syllable and sounds like "ng" at the end.',
    explainBn:
      'ব্যঞ্জনের উচ্চারণ অবস্থানভেদে বদলায়। ㄱ, ㄷ, ㅂ, ㅈ শব্দের শুরুতে সাধারণত "গ/দ/ব/জ" এর মতো, আর মাঝে বা শেষে "ক/ত/প" এর মতো শোনায়। শব্দের শুরুতে ㅇ নীরব থাকে, শেষে "ং" এর মতো শোনায়।',
    vocabulary: [
      { korean: 'ㄱ', romanization: 'g / k', bangla: 'গ / ক', english: 'consonant g/k (name: giyeok)' },
      { korean: 'ㄴ', romanization: 'n', bangla: 'ন', english: 'consonant n (name: nieun)' },
      { korean: 'ㄷ', romanization: 'd / t', bangla: 'দ / ত', english: 'consonant d/t (name: digeut)' },
      { korean: 'ㄹ', romanization: 'r / l', bangla: 'র / ল', english: 'consonant r/l (name: rieul)' },
      { korean: 'ㅁ', romanization: 'm', bangla: 'ম', english: 'consonant m (name: mieum)' },
      { korean: 'ㅂ', romanization: 'b / p', bangla: 'ব / প', english: 'consonant b/p (name: bieup)' },
      { korean: 'ㅅ', romanization: 's', bangla: 'স', english: 'consonant s (name: siot)' },
      { korean: 'ㅇ', romanization: '(silent) / ng', bangla: '(নীরব) / ং', english: 'silent at start, "ng" at end (name: ieung)' },
      { korean: 'ㅈ', romanization: 'j', bangla: 'জ', english: 'consonant j (name: jieut)' },
      { korean: 'ㅎ', romanization: 'h', bangla: 'হ', english: 'consonant h (name: hieut)' },
    ],
    dialogue: [
      { speaker: 'Teacher', korean: '가, 나, 다, 라, 마', english: 'ga, na, da, ra, ma — listen and repeat' , bangla: 'গা, না, দা, রা, মা — শুনে পুনরাবৃত্তি করুন' },
      { speaker: 'You', korean: '바, 사, 아, 자, 하', english: 'ba, sa, a, ja, ha — repeat aloud' , bangla: 'বা, সা, আ, জা, হা — জোরে বলুন' },
    ],
    roleplay: {
      scenario: 'Naming letters with a classmate',
      prompt: 'Tell your partner the sound of ㄱ, then ask them the sound of ㅎ.',
    },
    challenge: { prompt: 'Say the syllable "ga" clearly.', target: '가' },
    homework: hw(
      'Write the 10 consonants and say each name (giyeok, nieun…) aloud.',
      'Read the five syllables in the dialogue aloud, slowly.',
      'Listen to the dialogue and point out the consonant you hear first.',
      'Say 가 나 다 라 마 aloud five times without stopping.',
    ),
  },
  {
    day: 3,
    module: 1,
    title: 'Building syllable blocks',
    description: 'Combine consonants and vowels into readable blocks.',
    objectives: [
      'Build syllable blocks from a consonant and a vowel',
      'Read simple two-syllable words',
    ],
    explainEn:
      'Each Korean syllable is written as a block: consonant on top-left, vowel on the right (or below for vowels like ㅗ and ㅜ). Read each block from left to right, top to bottom.',
    explainBn:
      'প্রতিটি কোরিয়ান সিলেবল একটি ব্লক: ব্যঞ্জন ওপরে বাঁদিকে, স্বর ডানদিকে (বা ㅗ, ㅜ-এর মতো স্বর হলে নিচে)। ব্লক বাঁ থেকে ডানে ও ওপর থেকে নিচে পড়তে হয়।',
    vocabulary: [
      { korean: '나무', romanization: 'namu', bangla: 'গাছ', english: 'tree' },
      { korean: '바다', romanization: 'bada', bangla: 'সমুদ্র', english: 'sea' },
      { korean: '아니요', romanization: 'aniyo', bangla: 'না', english: 'no (polite)' },
      { korean: '어머니', romanization: 'eomeoni', bangla: 'মা', english: 'mother' },
      { korean: '아버지', romanization: 'abeoji', bangla: 'বাবা', english: 'father' },
      { korean: '가수', romanization: 'gasu', bangla: 'গায়ক', english: 'singer' },
      { korean: '노래', romanization: 'norae', bangla: 'গান', english: 'song' },
      { korean: '머리', romanization: 'meori', bangla: 'মাথা / চুল', english: 'head / hair' },
      { korean: '자다', romanization: 'jada', bangla: 'ঘুমানো', english: 'to sleep' },
      { korean: '라디오', romanization: 'radio', bangla: 'রেডিও', english: 'radio' },
    ],
    dialogue: [
      { speaker: 'Teacher', korean: '저기 나무가 있어요.', english: 'There is a tree over there.' , bangla: 'ওখানে একটি গাছ আছে।' },
      { speaker: 'You', korean: '네, 나무가 있어요.', english: 'Yes, there is a tree.' , bangla: 'হ্যাঁ, একটি গাছ আছে।' },
    ],
    roleplay: {
      scenario: 'Pointing at things with a friend',
      prompt: 'Point to an object near you and say "there is a ___" in Korean.',
    },
    challenge: { prompt: 'Say "tree" in Korean.', target: '나무' },
    homework: hw(
      'Read each word aloud and split it into syllable blocks.',
      'Read the two dialogue lines aloud, then write them with your own words.',
      'Listen to the dialogue twice and say the word for "tree".',
      'Say 나무 and 바다 five times each, then record yourself.',
    ),
  },
  {
    day: 4,
    module: 1,
    title: 'Compound vowels',
    description: 'Learn vowels made from two vowels, such as ㅐ, ㅔ, ㅘ, ㅢ.',
    objectives: [
      'Recognise compound vowels ㅐ ㅔ ㅒ ㅖ ㅘ ㅙ ㅚ ㅝ ㅞ ㅟ ㅢ',
      'Know that ㅐ and ㅔ sound nearly the same in modern Seoul speech',
    ],
    explainEn:
      'Compound vowels combine two basic vowels. ㅐ and ㅔ are pronounced almost the same in modern Seoul speech, so focus on meaning. ㅘ, ㅝ, ㅙ, ㅞ start with a "w" sound. ㅢ is written "ui".',
    explainBn:
      'যৌগিক স্বরে দুটি স্বর একসঙ্গে থাকে। আধুনিক সিউল উচ্চারণে ㅐ ও ㅔ প্রায় একই শোনায়। ㅘ, ㅝ, ㅙ, ㅞ শুরুতে "ওয়" শব্দের মতো হয়। ㅢ লেখা হয় "ui" হিসেবে।',
    vocabulary: [
      { korean: '개', romanization: 'gae', bangla: 'কুকুর', english: 'dog' },
      { korean: '네', romanization: 'ne', bangla: 'হ্যাঁ', english: 'yes (casual / polite)' },
      { korean: '예', romanization: 'ye', bangla: 'হ্যাঁ', english: 'yes (formal)' },
      { korean: '와', romanization: 'wa', bangla: 'এবং', english: 'and (used with nouns)' },
      { korean: '의자', romanization: 'uija', bangla: 'চেয়ার', english: 'chair' },
      { korean: '귀', romanization: 'gwi', bangla: 'কান', english: 'ear' },
      { korean: '시계', romanization: 'sigye', bangla: 'ঘড়ি', english: 'clock / watch' },
      { korean: '돼지', romanization: 'dwaeji', bangla: 'শূকর', english: 'pig' },
      { korean: '회사', romanization: 'hoesa', bangla: 'কোম্পানি / অফিস', english: 'company / office' },
      { korean: '외국', romanization: 'oeguk', bangla: 'বিদেশ', english: 'foreign country' },
    ],
    dialogue: [
      { speaker: 'Teacher', korean: '의자가 있어요?', english: 'Is there a chair?' , bangla: 'একটি চেয়ার আছে কি?' },
      { speaker: 'You', korean: '네, 의자가 있어요.', english: 'Yes, there is a chair.' , bangla: 'হ্যাঁ, একটি চেয়ার আছে।' },
    ],
    roleplay: {
      scenario: 'Asking about a room',
      prompt: 'Ask your partner if there is a chair. They answer 네 or 아니요.',
    },
    challenge: { prompt: 'Say "chair" in Korean.', target: '의자' },
    homework: hw(
      'Write the 10 compound vowels and say each one aloud.',
      'Read the 10 words aloud and mark the compound vowel in each.',
      'Listen to the dialogue twice and repeat both lines.',
      'Say 의자 and 네 five times each, then record yourself.',
    ),
  },
  {
    day: 5,
    module: 1,
    title: 'Tense and aspirated consonants',
    description: 'Hear the difference between plain, tense and breathy consonants.',
    objectives: [
      'Tell apart plain, tense (ㄲ ㄸ ㅃ ㅆ ㅉ) and aspirated (ㅋ ㅌ ㅍ ㅊ) consonants',
      'Read words where the sound changes the meaning',
    ],
    explainEn:
      'Korean has three kinds of stop consonants. Plain: ㄱ ㄷ ㅂ ㅈ. Aspirated (a puff of breath): ㅋ ㅌ ㅍ ㅊ. Tense (tight, no breath): ㄲ ㄸ ㅃ ㅉ. ㅆ is a tense "ss". Changing one of these can change the meaning of a word.',
    explainBn:
      'কোরিয়ানে তিন ধরনের ব্যঞ্জন আছে। সাধারণ: ㄱ ㄷ ㅂ ㅈ। শ্বাসযুক্ত (ফুঁ সহ): ㅋ ㅌ ㅍ ㅊ। টানটান (শ্বাস ছাড়া): ㄲ ㄸ ㅃ ㅉ। একটি বদলালে শব্দের অর্থও বদলে যেতে পারে।',
    vocabulary: [
      { korean: '빵', romanization: 'ppang', bangla: 'রুটি / পাউরুটি', english: 'bread' },
      { korean: '아빠', romanization: 'appa', bangla: 'বাবা', english: 'dad' },
      { korean: '짜다', romanization: 'jjada', bangla: 'নোনতা', english: 'to be salty' },
      { korean: '쓰다', romanization: 'sseuda', bangla: 'লেখা', english: 'to write / to be bitter' },
      { korean: '토끼', romanization: 'tokki', bangla: 'খরগোশ', english: 'rabbit' },
      { korean: '코끼리', romanization: 'kokkiri', bangla: 'হাতি', english: 'elephant' },
      { korean: '포도', romanization: 'podo', bangla: 'আঙুর', english: 'grape' },
      { korean: '치마', romanization: 'chima', bangla: 'স্কার্ট', english: 'skirt' },
      { korean: '키', romanization: 'ki', bangla: 'উচ্চতা', english: 'height' },
      { korean: '콩', romanization: 'kong', bangla: 'শিম / ডাল', english: 'bean' },
    ],
    dialogue: [
      { speaker: 'Teacher', korean: '빵 주세요.', english: 'Please give me bread.' , bangla: 'আমাকে একটা রুটি দিন।' },
      { speaker: 'You', korean: '짜요!', english: 'It is salty!' , bangla: 'এটা লবণাক্ত!' },
    ],
    roleplay: {
      scenario: 'Ordering at a bakery',
      prompt: 'Ask for bread, then say whether it tastes salty or not.',
    },
    challenge: { prompt: 'Say "bread" with a tight, strong sound.', target: '빵' },
    homework: hw(
      'Write the 5 tense and 4 aspirated consonants and say them aloud.',
      'Read the 10 words aloud, marking which ones start with a tense sound.',
      'Listen to the bakery dialogue and repeat both lines.',
      'Say 빵 and 아빠 five times each, comparing the sounds.',
    ),
  },
  {
    day: 6,
    module: 1,
    title: 'Final consonants (batchim)',
    description: 'Read the consonant at the bottom of a syllable.',
    objectives: [
      'Recognise a batchim (final consonant) at the bottom of a block',
      'Know the 7 sounds final consonants make: k, n, t, l, m, p, ng',
    ],
    explainEn:
      'A consonant at the bottom of a block is called batchim (받침). In speech, only seven sounds are heard at the end: k, n, t, l, m, p, ng. For example ㄱ, ㅋ, ㄲ all sound "k" at the end, so 밖 is read like 박.',
    explainBn:
      'সিলেবলের নিচের ব্যঞ্জনকে বাঁধ (batchim) বলে। শব্দের শেষে উচ্চারণে শুধু সাতটি ধ্বনি শোনা যায়: k, n, t, l, m, p, ng। যেমন ㄱ, ㅋ, ㄲ শেষে সবই "ক" হিসেবে শোনায়।',
    vocabulary: [
      { korean: '밥', romanization: 'bap', bangla: 'ভাত', english: 'rice (cooked)' },
      { korean: '책', romanization: 'chaek', bangla: 'বই', english: 'book' },
      { korean: '집', romanization: 'jip', bangla: 'বাড়ি', english: 'house / home' },
      { korean: '물', romanization: 'mul', bangla: 'পানি', english: 'water' },
      { korean: '힘', romanization: 'him', bangla: 'শক্তি', english: 'strength' },
      { korean: '공부', romanization: 'gongbu', bangla: 'পড়াশোনা', english: 'study' },
      { korean: '한국', romanization: 'hanguk', bangla: 'কোরিয়া', english: 'Korea' },
      { korean: '친구', romanization: 'chingu', bangla: 'বন্ধু', english: 'friend' },
      { korean: '학생', romanization: 'haksaeng', bangla: 'ছাত্র', english: 'student' },
      { korean: '선생님', romanization: 'seonsaengnim', bangla: 'শিক্ষক', english: 'teacher (respectful)' },
    ],
    dialogue: [
      { speaker: 'Teacher', korean: '물 주세요.', english: 'Please give me water.' , bangla: 'আমাকে একটু পানি দিন।' },
      { speaker: 'You', korean: '네, 여기 물이 있어요.', english: 'Yes, here is water.' , bangla: 'হ্যাঁ, এখানে পানি আছে।' },
    ],
    roleplay: {
      scenario: 'Asking for water at a café',
      prompt: 'Ask the server for water, and answer "yes, here it is" when they bring it.',
    },
    challenge: { prompt: 'Say "book" clearly, pronouncing the final sound.', target: '책' },
    homework: hw(
      'Write the 10 words and underline the final consonant of each.',
      'Read the 10 words aloud and say the final sound you hear.',
      'Listen to the water dialogue and repeat it twice.',
      'Say 책, 집 and 물 five times each.',
    ),
  },
  {
    day: 7,
    module: 1,
    title: 'Reading real words',
    description: 'Read everyday words built from the letters you have learned.',
    objectives: [
      'Read everyday nouns from your first 6 lessons',
      'Read a short phrase without romanization',
    ],
    explainEn:
      'From today, try reading the Korean first and check the romanization afterwards. Read one block at a time: consonant, vowel, then final consonant if present.',
    explainBn:
      'আজ থেকে আগে কোরিয়ান পড়ো, তারপর রোমানাইজেশন দেখো। প্রতিটি ব্লক এক এক করে পড়ো: ব্যঞ্জন, স্বর, তারপর শেষে বাঁধ থাকলে সেটি।',
    vocabulary: [
      { korean: '사과', romanization: 'sagwa', bangla: 'আপেল', english: 'apple' },
      { korean: '학교', romanization: 'hakgyo', bangla: 'স্কুল', english: 'school' },
      { korean: '커피', romanization: 'keopi', bangla: 'কফি', english: 'coffee' },
      { korean: '김치', romanization: 'gimchi', bangla: 'কিমচি', english: 'kimchi' },
      { korean: '바나나', romanization: 'banana', bangla: 'কলা', english: 'banana' },
      { korean: '우유', romanization: 'uyu', bangla: 'দুধ', english: 'milk' },
      { korean: '가방', romanization: 'gabang', bangla: 'ব্যাগ', english: 'bag' },
      { korean: '병원', romanization: 'byeongwon', bangla: 'হাসপাতাল', english: 'hospital' },
      { korean: '서울', romanization: 'seoul', bangla: 'সিউল', english: 'Seoul' },
      { korean: '방글라데시', romanization: 'banggeulladesi', bangla: 'বাংলাদেশ', english: 'Bangladesh' },
    ],
    dialogue: [
      { speaker: 'Teacher', korean: '사과 주세요.', english: 'Please give me an apple.' , bangla: 'আমাকে একটা আপেল দিন।' },
      { speaker: 'You', korean: '커피도 주세요.', english: 'Coffee too, please.' , bangla: 'কফিও দিন।' },
    ],
    roleplay: {
      scenario: 'Ordering a snack',
      prompt: 'Order an apple and a coffee in Korean.',
    },
    challenge: { prompt: 'Read the word "Bangladesh" in Korean.', target: '방글라데시' },
    homework: hw(
      'Read all 10 words aloud and write the Bangla pronunciation next to each.',
      'Read the dialogue aloud before looking at the English.',
      'Listen to the dialogue and say which item was ordered first.',
      'Say 방글라데시 and 사과 five times each.',
    ),
  },
  {
    day: 8,
    module: 2,
    title: 'Greetings and polite endings',
    description: 'Use the most important polite phrases in Korean.',
    objectives: [
      'Greet people politely in Korean',
      'Thank, apologise and say goodbye with the right phrase',
    ],
    explainEn:
      'Korean has different goodbyes depending on who is leaving. 안녕히 가세요 is said to someone who is leaving; 안녕히 계세요 is said by someone who is leaving. The endings -ㅂ니다 / -습니다 and -요 are polite and natural for a beginner.',
    explainBn:
      'কে যাচ্ছে তার ওপর বিদায় সম্ভাষণ নির্ভর করে। 안녕히 가세요 বলা হয় যিনি যাচ্ছেন তাকে; 안녕히 계세요 বলেন যিনি যাচ্ছেন না। -ㅂ니다/-습니다 এবং -요 ভদ্র সমাপ্তি, নতুনদের জন্য সবচেয়ে ব্যবহারযোগ্য।',
    vocabulary: [
      { korean: '안녕하세요', romanization: 'annyeonghaseyo', bangla: 'হ্যালো / আসসালামু আলাইকুম', english: 'hello' },
      { korean: '감사합니다', romanization: 'gamsahamnida', bangla: 'ধন্যবাদ', english: 'thank you' },
      { korean: '죄송합니다', romanization: 'joesonghamnida', bangla: 'দুঃখিত', english: 'I am sorry' },
      { korean: '실례합니다', romanization: 'sillyehamnida', bangla: 'মাফ করবেন', english: 'excuse me' },
      { korean: '안녕히 가세요', romanization: 'annyeonghi gaseyo', bangla: 'বিদায় (যে যাচ্ছে তাকে)', english: 'goodbye (to someone leaving)' },
      { korean: '안녕히 계세요', romanization: 'annyeonghi gyeseyo', bangla: 'বিদায় (আপনি যাচ্ছেন)', english: 'goodbye (you are leaving)' },
      { korean: '네', romanization: 'ne', bangla: 'হ্যাঁ', english: 'yes' },
      { korean: '아니요', romanization: 'aniyo', bangla: 'না', english: 'no' },
      { korean: '만나서 반갑습니다', romanization: 'mannaseo bangapseumnida', bangla: 'দেখা হয়ে ভালো লাগলো', english: 'nice to meet you' },
      { korean: '처음 뵙겠습니다', romanization: 'cheoeum boepgesseumnida', bangla: 'প্রথম দেখা হচ্ছে', english: 'nice to meet you (first time, formal)' },
    ],
    dialogue: [
      { speaker: 'Teacher', korean: '안녕하세요!', english: 'Hello!' , bangla: 'হ্যালো!' },
      { speaker: 'You', korean: '안녕하세요. 감사합니다.', english: 'Hello. Thank you.' , bangla: 'হ্যালো। ধন্যবাদ।' },
    ],
    roleplay: {
      scenario: 'Meeting someone for the first time',
      prompt: 'Greet your partner, say "nice to meet you", and thank them.',
    },
    challenge: { prompt: 'Say "hello" politely.', target: '안녕하세요' },
    homework: hw(
      'Write all 10 phrases and translate each into Bangla.',
      'Read the dialogue aloud, switching roles with a partner.',
      'Listen to the greeting dialogue and repeat each polite phrase.',
      'Say 안녕하세요 and 감사합니다 five times each, then record yourself.',
    ),
  },
  {
    day: 9,
    module: 2,
    title: 'Numbers 1–10 (native Korean)',
    description: 'Count from one to ten with native Korean numbers.',
    objectives: [
      'Say the native Korean numbers from 1 to 10',
      'Count items in a simple list',
    ],
    explainEn:
      'Korean has two number systems. The native Korean numbers (하나, 둘, 셋…) are used for counting things, age and hours. Today you learn 1 to 10 in the native system. Numbers 1 and 2 change form before some counters, but you will meet that later.',
    explainBn:
      'কোরিয়ানে দুই ধরনের সংখ্যা আছে। স্থানীয় কোরিয়ান সংখ্যা (하나, 둘, 셋…) জিনিস গোনা, বয়স ও ঘণ্টার জন্য ব্যবহার হয়। আজ ১ থেকে ১০ পর্যন্ত স্থানীয় সংখ্যা শিখবে।',
    vocabulary: [
      { korean: '하나', romanization: 'hana', bangla: 'এক', english: 'one' },
      { korean: '둘', romanization: 'dul', bangla: 'দুই', english: 'two' },
      { korean: '셋', romanization: 'set', bangla: 'তিন', english: 'three' },
      { korean: '넷', romanization: 'net', bangla: 'চার', english: 'four' },
      { korean: '다섯', romanization: 'daseot', bangla: 'পাঁচ', english: 'five' },
      { korean: '여섯', romanization: 'yeoseot', bangla: 'ছয়', english: 'six' },
      { korean: '일곱', romanization: 'ilgop', bangla: 'সাত', english: 'seven' },
      { korean: '여덟', romanization: 'yeodeol', bangla: 'আট', english: 'eight' },
      { korean: '아홉', romanization: 'ahop', bangla: 'নয়', english: 'nine' },
      { korean: '열', romanization: 'yeol', bangla: 'জ্বর', english: 'ten' },
    ],
    dialogue: [
      { speaker: 'Teacher', korean: '하나, 둘, 셋.', english: 'One, two, three.' , bangla: 'এক, দুই, তিন।' },
      { speaker: 'You', korean: '넷, 다섯.', english: 'Four, five.' , bangla: 'চার, পাঁচ।' },
    ],
    roleplay: {
      scenario: 'Counting apples at a market',
      prompt: 'Count from one to five while pointing at five objects.',
    },
    challenge: { prompt: 'Count "one, two, three" in Korean.', target: '하나 둘 셋' },
    homework: hw(
      'Write the 10 numbers and say each one aloud.',
      'Read the dialogue aloud and count to ten without looking.',
      'Listen to the counting dialogue and say the next number.',
      'Count from 1 to 10 aloud five times, then record yourself.',
    ),
  },
  {
    day: 10,
    module: 2,
    title: 'First sentences: introducing yourself',
    description: 'Say who you are and ask someone their name.',
    objectives: [
      'Say "I am a student" in polite Korean',
      'Ask "What is your name?" politely',
    ],
    explainEn:
      '저는 means "I (as for me)". 입니다 means "am / is" in polite form. 뭐예요 is the polite way to ask "what is it?". Put the subject first, then the description, then the verb-ending.',
    explainBn:
      '저는 মানে "আমি"। 입니다 মানে "আমি/এটি হই/হয়" এর ভদ্র রূপ। 뭐예요 হলো "কী?" জিজ্ঞাসার ভদ্র উপায়। বাক্যে আগে বিষয় (저는), তারপর বর্ণনা, শেষে ক্রিয়া-শেষ (입니다)।',
    vocabulary: [
      { korean: '저는', romanization: 'jeoneun', bangla: 'আমি', english: 'I (as for me)' },
      { korean: '학생입니다', romanization: 'haksaengimnida', bangla: 'ছাত্র', english: 'am a student' },
      { korean: '이름', romanization: 'ireum', bangla: 'নাম', english: 'name' },
      { korean: '뭐예요', romanization: 'mwoyeyo', bangla: 'কী?', english: 'what is it?' },
      { korean: '사람', romanization: 'saram', bangla: 'মানুষ', english: 'person' },
      { korean: '입니다', romanization: 'imnida', bangla: 'হয় / আছি', english: 'am / is (polite)' },
      { korean: '반갑습니다', romanization: 'bangapseumnida', bangla: 'দেখা হয়ে খুশি', english: 'glad to meet you' },
      { korean: '좋아요', romanization: 'joayo', bangla: 'ভালো / পছন্দ', english: 'good / I like it' },
      { korean: '이것', romanization: 'igeot', bangla: 'এটা', english: 'this (thing)' },
      { korean: '나라', romanization: 'nara', bangla: 'দেশ', english: 'country' },
    ],
    dialogue: [
      { speaker: 'A', korean: '안녕하세요. 저는 라힘입니다.', english: 'Hello. I am Rahim.' , bangla: 'হ্যালো। আমি রহিম।' },
      { speaker: 'B', korean: '안녕하세요. 저는 민수입니다. 반갑습니다.', english: 'Hello. I am Minsu. Nice to meet you.' , bangla: 'হ্যালো। আমি মিনসু। আপনার সাথে পরিচিত হয়ে ভালো লাগলো।' },
      { speaker: 'A', korean: '이름이 뭐예요?', english: 'What is your name?' , bangla: 'আপনার নাম কী?' },
    ],
    roleplay: {
      scenario: 'Introducing yourself to a new classmate',
      prompt: 'Say your name, say you are a student, then ask your partner their name.',
    },
    challenge: { prompt: 'Say "I am a student" in polite Korean.', target: '저는 학생입니다' },
    homework: hw(
      'Write the 10 phrases and make one new sentence with 저는 and 입니다.',
      'Read the introduction dialogue aloud, then swap your name for Minsu.',
      'Listen to the dialogue and say who is asking the question.',
      'Say 저는 학생입니다 five times, then record yourself.',
    ),
  },
];
