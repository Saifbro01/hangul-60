import type { LessonData } from '../../types';

// Module 2 — Essential Vocabulary (Days 8–14).
// Days 8–10 are in module1.ts (kept unchanged, lesson IDs preserved) and are tagged module 2.
// Korean is standard, polite speech (-요 / -ㅂ니다 style). Bangla pronunciation is an approximate guide.

export const MODULE2: LessonData[] = [
  {
    day: 11,
    module: 2,
    title: 'Dates, days, months and time',
    description: 'Say today’s day, the month, and the time in Korean.',
    objectives: [
      'Name the days of the week from 월요일 to 일요일',
      'Say the months and read a simple date',
      'Tell the time: hours use native Korean numbers, minutes use Sino-Korean numbers',
    ],
    explainEn:
      'Days of the week end in 요일: 월요일 (Mon), 화요일 (Tue), 수요일 (Wed), 목요일 (Thu), 금요일 (Fri), 토요일 (Sat), 일요일 (Sun). Months use 월 with Sino-Korean numbers (3월 = 삼월). Days of the month use 일 (15일 = 십오 일). For the clock, hours use 시 with native numbers (3시 = 세 시) and minutes use 분 with Sino-Korean numbers (30분 = 삼십 분). Note: 일 also means "Sunday" in 일요일.',
    explainBn:
      'সপ্তাহের দিনগুলো শেষ হয় 요일 দিয়ে: 월요일 (সোম), 화요일 (মঙ্গল), 수요일 (বুধ), 목요일 (বৃহস্পতি), 금요일 (শুক্র), 토요일 (শনি), 일요일 (রবি)। মাসের জন্য 월 লাগে, সংখ্যা হয় চীনা-কোরিয়ান (3월 = 삼월)। তারিখে 일 লাগে (15일 = 십오 일)। ঘণ্টার জন্য 시 লাগে আর সংখ্যা হয় স্থানীয় কোরিয়ান (3시 = 세 시)। মিনিটের জন্য 분 লাগে আর সংখ্যা হয় চীনা-কোরিয়ান (30분 = 삼십 분)। খেয়াল রাখুন, 일 শব্দটি 일요일-এও আছে, তার মানে রবিবার।',
    vocabulary: [
      { korean: '오늘', romanization: 'oneul', bangla: 'আজ', english: 'today' },
      { korean: '내일', romanization: 'naeil', bangla: 'আগামীকাল', english: 'tomorrow' },
      { korean: '어제', romanization: 'eoje', bangla: 'গতকাল', english: 'yesterday' },
      { korean: '월요일', romanization: 'woryoil', bangla: 'সোমবার', english: 'Monday' },
      { korean: '금요일', romanization: 'geumyoil', bangla: 'শুক্রবার', english: 'Friday' },
      { korean: '일요일', romanization: 'iryoil', bangla: 'রবিবার', english: 'Sunday' },
      { korean: '월', romanization: 'wol', bangla: 'মাস', english: 'month' },
      { korean: '시', romanization: 'si', bangla: 'টা (সময়)', english: 'o’clock / hour' },
      { korean: '분', romanization: 'bun', bangla: 'মিনিট', english: 'minute' },
      { korean: '지금', romanization: 'jigeum', bangla: 'এখন', english: 'now' },
    ],
    examples: [
      { korean: '오늘 금요일이에요.', bangla: 'আজ শুক্রবার।', english: 'Today is Friday.' },
      { korean: '내일은 토요일이에요.', bangla: 'আগামীকাল শনিবার।', english: 'Tomorrow is Saturday.' },
      { korean: '지금 몇 시예요?', bangla: 'এখন কয়টা বাজে?', english: 'What time is it now?' },
      { korean: '지금 세 시 삼십 분이에요.', bangla: 'এখন সাড়ে তিনটা।', english: 'It is 3:30 now.' },
      { korean: '오월 십일이에요.', bangla: 'মে মাসের ১০ তারিখ।', english: 'It is the 10th of May.' },
    ],
    realLife: [
      'Asking the time in a shop or office: 지금 몇 시예요? (What time is it now?)',
      'Agreeing on a day to meet: 내일 만나요. (Let’s meet tomorrow.)',
      'Writing a date on a form: 십일월 이십오 일 (November 25th) — Korean forms usually write it as 11월 25일.',
    ],
    dialogue: [
      { speaker: 'A', korean: '오늘 무슨 요일이에요?', english: 'What day is it today?' },
      { speaker: 'B', korean: '오늘 금요일이에요. 내일은 토요일이에요.', english: 'Today is Friday. Tomorrow is Saturday.' },
      { speaker: 'A', korean: '지금 몇 시예요?', english: 'What time is it now?' },
      { speaker: 'B', korean: '지금 두 시예요.', english: 'It is 2 o’clock now.' },
    ],
    listeningQuestions: [
      {
        speak: '오늘 금요일이에요.',
        question: 'What day is it today?',
        options: ['금요일 (Friday)', '월요일 (Monday)', '일요일 (Sunday)', '화요일 (Tuesday)'],
        answer: 0,
      },
      {
        speak: '지금 세 시 삼십 분이에요.',
        question: 'What time is it?',
        options: ['3:30', '3:00', '2:30', '1:30'],
        answer: 0,
      },
    ],
    roleplay: {
      scenario: 'Making a plan with a Korean classmate',
      prompt: 'Ask what day it is, then say tomorrow’s day, and ask the time.',
    },
    challenge: { prompt: 'Say “Today is Friday.”', target: '오늘 금요일이에요' },
    writing: {
      prompt: 'Write “Today is Sunday” in Korean.',
      answers: ['오늘 일요일이에요', '오늘은 일요일이에요'],
      hint: '오늘 + 요일 name + 이에요',
    },
    homework: {
      vocabulary: 'Write the 7 day names (월요일–일요일) and say each one aloud.',
      reading: 'Read the 5 example sentences aloud and translate each into Bangla.',
      listening: 'Listen to the dialogue twice and say the day and the time.',
      speaking: 'Say the times 2:30, 4:45 and 7:15 aloud in Korean (hint: 45 minutes = 사십오 분).',
    },
  },
  {
    day: 12,
    module: 2,
    title: 'Family and relationships',
    description: 'Name your family members, and say who is older or younger.',
    objectives: [
      'Name 10 family members',
      'Know that 형, 누나, 오빠 and 언니 depend on the speaker’s gender',
      'Say “my family” and “our family” correctly',
    ],
    explainEn:
      'Korean has special words for siblings that depend on who is speaking. A man says 형 for an older brother and 누나 for an older sister. A woman says 오빠 for an older brother and 언니 for an older sister. 동생 is used by anyone for a younger sibling. Use 우리 (our) with family words: 우리 가족 means "our family". For "my", use 저의 or simply 제 before a noun.',
    explainBn:
      'কোরিয়ানে ভাই-বোনের শব্দ বক্তার লিঙ্গ অনুযায়ী বদলায়। পুরুষ বক্তা বড় ভাইকে বলেন 형, বড় বোনকে বলেন 누나। নারী বক্তা বড় ভাইকে বলেন 오빠, বড় বোনকে বলেন 언니। ছোট ভাই-বোনের জন্য সবাই বলে 동생। 우리 মানে "আমাদের", তাই 우리 가족 মানে "আমাদের পরিবার"। "আমার" বলতে 저의 বা শুধু 제 ব্যবহার হয়।',
    vocabulary: [
      { korean: '가족', romanization: 'gajok', bangla: 'পরিবার', english: 'family' },
      { korean: '할아버지', romanization: 'harabeoji', bangla: 'দাদা / নানা', english: 'grandfather' },
      { korean: '할머니', romanization: 'halmeoni', bangla: 'দাদি / নানি', english: 'grandmother' },
      { korean: '아버지', romanization: 'abeoji', bangla: 'বাবা', english: 'father' },
      { korean: '어머니', romanization: 'eomeoni', bangla: 'মা', english: 'mother' },
      { korean: '형', romanization: 'hyeong', bangla: 'বড় ভাই', english: 'older brother (said by a man)' },
      { korean: '누나', romanization: 'nuna', bangla: 'বড় বোন', english: 'older sister (said by a man)' },
      { korean: '동생', romanization: 'dongsaeng', bangla: 'ছোট ভাইবোন', english: 'younger sibling' },
      { korean: '아들', romanization: 'adeul', bangla: 'ছেলে', english: 'son' },
      { korean: '딸', romanization: 'ttal', bangla: 'মেয়ে', english: 'daughter' },
    ],
    examples: [
      { korean: '우리 가족은 다섯 명이에요.', bangla: 'আমাদের পরিবারে পাঁচজন।', english: 'Our family has five people.' },
      { korean: '제 동생은 학생이에요.', bangla: 'আমার ছোট ভাই/বোন ছাত্র/ছাত্রী।', english: 'My younger sibling is a student.' },
      { korean: '할머니는 한국 사람이에요.', bangla: 'দাদী/নানী কোরিয়ান।', english: 'Grandmother is Korean.' },
      { korean: '저는 아들이에요.', bangla: 'আমি ছেলে।', english: 'I am a son.' },
    ],
    realLife: [
      'Introducing your family to a friend: 이 사람은 제 형이에요. (This is my older brother.)',
      'Answering “Do you have siblings?” — 네, 동생이 한 명 있어요. (Yes, I have one younger sibling.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '가족이 몇 명이에요?', english: 'How many people are in your family?' },
      { speaker: 'B', korean: '우리 가족은 네 명이에요. 아버지, 어머니, 동생, 그리고 저예요.', english: 'Our family has four people: father, mother, younger sibling, and me.' },
      { speaker: 'A', korean: '동생은 학생이에요?', english: 'Is your younger sibling a student?' },
      { speaker: 'B', korean: '네, 학생이에요.', english: 'Yes, (he/she) is a student.' },
    ],
    listeningQuestions: [
      {
        speak: '우리 가족은 네 명이에요.',
        question: 'How many people are in the family?',
        options: ['3', '4', '5', '6'],
        answer: 1,
      },
      {
        speak: '할머니는 한국 사람이에요.',
        question: 'Who is Korean?',
        options: ['할아버지 (grandfather)', '할머니 (grandmother)', '아들 (son)', '딸 (daughter)'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Talking about your family with a new friend',
      prompt: 'Say how many people are in your family, and name two family members.',
    },
    challenge: { prompt: 'Say “My family has four people.”', target: '우리 가족은 네 명이에요' },
    writing: {
      prompt: 'Write “My mother is a teacher.” in Korean. (Hint: 선생님 = teacher)',
      answers: ['제 어머니는 선생님이에요', '저의 어머니는 선생님이에요'],
      hint: 'Use 제 (my) + 어머니 + 는 + 선생님 + 이에요',
    },
    homework: {
      vocabulary: 'Write the 10 family words and say each one aloud. Mark which ones a man and a woman would say differently.',
      reading: 'Read the 4 example sentences aloud and translate each into Bangla.',
      listening: 'Listen to the family dialogue twice and write the number of family members.',
      speaking: 'Introduce your own family in 3 short sentences, aloud.',
    },
  },
  {
    day: 13,
    module: 2,
    title: 'Countries, nationalities and languages',
    description: 'Name countries, say your nationality, and name the languages you know.',
    objectives: [
      'Name 8 countries in Korean',
      'Say your nationality using 사람',
      'Name languages, including 한국어 and 벵골어',
    ],
    explainEn:
      'To say a nationality, add 사람 (person) after the country: 방글라데시 사람 (Bangladeshi person), 한국 사람 (Korean person). Languages usually take -어: 한국어 (Korean), 벵골어 (Bengali), 중국어 (Chinese). English is 영어. Asking nationality uses 이에요/예요, which is explained fully on Day 19. Here you only need the pattern: [nationality] + 사람 + 이에요.',
    explainBn:
      'জাতীয়তা বলতে দেশের নামের পর 사람 (মানুষ) যোগ হয়: 방글라데시 사람 (বাংলাদেশি), 한국 사람 (কোরিয়ান)। ভাষার নামে সাধারণত -어 লাগে: 한국어 (কোরিয়ান ভাষা), 벵골어 (বাংলা ভাষা), 중국어 (চীনা ভাষা)। ইংরেজি হলো 영어। জাতীয়তা জিজ্ঞাসা করতে 이에요/예요 লাগে, যার পুরো ব্যাখ্যা Day 19-এ আছে। এখানে শুধু প্যাটার্নটা মনে রাখুন: [জাতীয়তা] + 사람 + 이에요।',
    vocabulary: [
      { korean: '나라', romanization: 'nara', bangla: 'দেশ', english: 'country' },
      { korean: '한국', romanization: 'hanguk', bangla: 'কোরিয়া', english: 'Korea' },
      { korean: '방글라데시', romanization: 'banggeulladesi', bangla: 'বাংলাদেশ', english: 'Bangladesh' },
      { korean: '미국', romanization: 'miguk', bangla: 'আমেরিকা', english: 'United States' },
      { korean: '일본', romanization: 'ilbon', bangla: 'জাপান', english: 'Japan' },
      { korean: '중국', romanization: 'jungguk', bangla: 'চীন', english: 'China' },
      { korean: '인도', romanization: 'indo', bangla: 'ভারত', english: 'India' },
      { korean: '한국어', romanization: 'hangugeo', bangla: 'কোরিয়ান ভাষা', english: 'Korean language' },
      { korean: '영어', romanization: 'yeongeo', bangla: 'ইংরেজি ভাষা', english: 'English language' },
      { korean: '벵골어', romanization: 'bengoreo', bangla: 'বাংলা ভাষা', english: 'Bengali language' },
    ],
    examples: [
      { korean: '저는 방글라데시 사람이에요.', bangla: 'আমি বাংলাদেশি।', english: 'I am Bangladeshi.' },
      { korean: '한국 사람이에요?', bangla: 'আপনি কি কোরিয়ান?', english: 'Are you Korean?' },
      { korean: '저는 벵골어와 영어를 말해요.', bangla: 'আমি বাংলা ও ইংরেজি বলি।', english: 'I speak Bengali and English.' },
      { korean: '일본 사람이 아니에요.', bangla: 'আমি জাপানি নই।', english: 'I am not Japanese.' },
    ],
    realLife: [
      'Introducing yourself at university: 저는 방글라데시 사람이에요. (I am from Bangladesh.)',
      'Telling someone the languages you speak: 저는 벵골어, 영어, 그리고 조금 한국어를 해요. (I speak Bengali, English and a little Korean.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '어느 나라 사람이에요?', english: 'Which country are you from (what nationality are you)?' },
      { speaker: 'B', korean: '저는 방글라데시 사람이에요. 그리고 한국어를 공부해요.', english: 'I am Bangladeshi. And I study Korean.' },
      { speaker: 'A', korean: '와, 멋있어요!', english: 'Wow, that is great!' },
    ],
    listeningQuestions: [
      {
        speak: '저는 방글라데시 사람이에요.',
        question: 'What is the speaker’s nationality?',
        options: ['한국 사람 (Korean)', '방글라데시 사람 (Bangladeshi)', '일본 사람 (Japanese)', '중국 사람 (Chinese)'],
        answer: 1,
      },
      {
        speak: '저는 영어를 해요.',
        question: 'Which language does the speaker use?',
        options: ['중국어 (Chinese)', '벵골어 (Bengali)', '영어 (English)', '한국어 (Korean)'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Meeting a new classmate from Korea',
      prompt: 'Ask where they are from, say where you are from, and name one language you speak.',
    },
    challenge: { prompt: 'Say “I am Bangladeshi.”', target: '저는 방글라데시 사람이에요' },
    writing: {
      prompt: 'Write “I am Korean.” in Korean.',
      answers: ['저는 한국 사람이에요', '저는 한국인이에요'],
      hint: '저는 + 한국 사람 + 이에요',
    },
    homework: {
      vocabulary: 'Write the 10 words and read the country names aloud, with their Bangla pronunciation.',
      reading: 'Read the 4 example sentences aloud and translate each into Bangla.',
      listening: 'Listen to the dialogue and say the nationality of speaker B.',
      speaking: 'Say your nationality and two languages you know, aloud.',
    },
  },
  {
    day: 14,
    module: 2,
    title: 'Essential vocabulary assessment',
    description: 'Review Days 8–13 and check what you have learned in Module 2.',
    objectives: [
      'Recall the greetings, numbers, dates, family and nationality words from Module 2',
      'Use them in short sentences without looking at the notes',
    ],
    explainEn:
      'This is a review lesson. The 10 words below come from Days 8–13. Use the test to find words that need more practice. A score of 70% or more passes Module 2. Words you miss go into your revision list automatically.',
    explainBn:
      'এটি একটি রিভিশন পাঠ। নিচের ১০টি শব্দ Day 8–13 থেকে নেওয়া। টেস্ট দিয়ে দেখুন কোন শব্দগুলো আরও অনুশীলন লাগবে। ৭০% বা তার বেশি স্কোর করলে Module 2 পাস। যেসব শব্দে ভুল হবে সেগুলো আপনার রিভিশন তালিকায় নিজে থেকেই যাবে।',
    vocabulary: [
      { korean: '감사합니다', romanization: 'gamsahamnida', bangla: 'ধন্যবাদ', english: 'thank you' },
      { korean: '오늘', romanization: 'oneul', bangla: 'আজ', english: 'today' },
      { korean: '내일', romanization: 'naeil', bangla: 'আগামীকাল', english: 'tomorrow' },
      { korean: '토요일', romanization: 'toyoil', bangla: 'শনিবার', english: 'Saturday' },
      { korean: '가족', romanization: 'gajok', bangla: 'পরিবার', english: 'family' },
      { korean: '어머니', romanization: 'eomeoni', bangla: 'মা', english: 'mother' },
      { korean: '누나', romanization: 'nuna', bangla: 'বড় বোন', english: 'older sister (said by a man)' },
      { korean: '방글라데시', romanization: 'banggeulladesi', bangla: 'বাংলাদেশ', english: 'Bangladesh' },
      { korean: '영어', romanization: 'yeongeo', bangla: 'ইংরেজি ভাষা', english: 'English language' },
      { korean: '열', romanization: 'yeol', bangla: 'জ্বর', english: 'ten' },
    ],
    examples: [
      { korean: '오늘은 토요일이에요.', bangla: 'আজ শনিবার।', english: 'Today is Saturday.' },
      { korean: '우리 가족은 열 명이에요.', bangla: 'আমাদের পরিবারে দশজন।', english: 'Our family has ten people.' },
    ],
    dialogue: [
      { speaker: 'A', korean: '내일은 무슨 요일이에요?', english: 'What day is tomorrow?' },
      { speaker: 'B', korean: '내일은 일요일이에요. 감사합니다!', english: 'Tomorrow is Sunday. Thank you!' },
    ],
    listeningQuestions: [
      {
        speak: '저는 방글라데시 사람이에요.',
        question: 'Where is the speaker from?',
        options: ['한국 (Korea)', '일본 (Japan)', '방글라데시 (Bangladesh)', '미국 (USA)'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Self-check with a partner',
      prompt: 'Take turns: ask about the day, the family, and the nationality, and answer in full sentences.',
    },
    challenge: { prompt: 'Say “Thank you. Tomorrow is Saturday.”', target: '감사합니다 내일은 토요일이에요' },
    writing: {
      prompt: 'Write “Tomorrow is Monday.” in Korean.',
      answers: ['내일 월요일이에요', '내일은 월요일이에요'],
      hint: '내일 + 요일 + 이에요',
    },
    homework: {
      vocabulary: 'Revise all words from Days 8–13. Use the revision list for any you missed.',
      reading: 'Read the examples aloud and translate them into Bangla.',
      listening: 'Listen to the listening question clip and answer without looking.',
      speaking: 'Speak a 5-sentence introduction that covers day, family and nationality.',
    },
  },
];
