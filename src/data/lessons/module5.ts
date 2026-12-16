import type { LessonData } from '../../types';

// Module 5 — Verbs and Tenses (Days 29–35).
// Korean is standard, polite speech (-아요/-어요/-해요). Bangla pronunciation is an approximate guide.

export const MODULE5: LessonData[] = [
  {
    day: 29,
    module: 5,
    title: 'Korean verb dictionary forms',
    description: 'Learn how verbs look in the dictionary, and find the stem.',
    objectives: [
      'Recognise a dictionary verb: it always ends in 다',
      'Find the stem by removing 다',
      'Know that 하다 verbs (공부하다, 일하다) follow their own pattern',
    ],
    explainEn:
      'Every verb in a dictionary ends in 다: 가다 (to go), 먹다 (to eat), 보다 (to see). The stem is the part before 다: 가-, 먹-, 보-. Polite forms are built from the stem in the next lessons. Many verbs are made of a noun + 하다, for example 공부하다 (to study) and 일하다 (to work). In polite form, 하다 becomes 해요: 공부해요 (I study). Not every verb follows the same rule, so learn the verb with its polite form as you go.',
    explainBn:
      'অভিধানে প্রতিটি ক্রিয়া শেষ হয় 다 দিয়ে: 가다 (যাওয়া), 먹다 (খাওয়া), 보다 (দেখা)। স্টেম হলো 다-এর আগের অংশ: 가-, 먹-, 보-। ভদ্র রূপ পরের পাঠগুলোতে স্টেম দিয়ে তৈরি হবে। অনেক ক্রিয়া বিশেষ্য + 하다 দিয়ে তৈরি, যেমন 공부하다 (পড়া), 일하다 (কাজ করা)। ভদ্র রূপে 하다 হয় 해요: 공부해요 (আমি পড়ি)। সব ক্রিয়া একই নিয়মে চলে না, তাই ভদ্র রূপটাও সাথে শিখুন।',
    vocabulary: [
      { korean: '가다', romanization: 'gada', bangla: 'যাওয়া', english: 'to go' },
      { korean: '오다', romanization: 'oda', bangla: 'আসা', english: 'to come' },
      { korean: '먹다', romanization: 'meokda', bangla: 'খাওয়া', english: 'to eat' },
      { korean: '마시다', romanization: 'masida', bangla: 'পান করা', english: 'to drink' },
      { korean: '보다', romanization: 'boda', bangla: 'দেখা', english: 'to see / to watch' },
      { korean: '읽다', romanization: 'ilkda', bangla: 'পড়া', english: 'to read' },
      { korean: '쓰다', romanization: 'sseuda', bangla: 'লেখা', english: 'to write' },
      { korean: '듣다', romanization: 'deutda', bangla: 'শোনা', english: 'to listen' },
      { korean: '하다', romanization: 'hada', bangla: 'করা', english: 'to do' },
      { korean: '자다', romanization: 'jada', bangla: 'ঘুমানো', english: 'to sleep' },
    ],
    examples: [
      { korean: '저는 학교에 가요.', bangla: 'আমি স্কুল/কলেজে যাই।', english: 'I go to school.' },
      { korean: '저는 밥을 먹어요.', bangla: 'আমি ভাত খাই।', english: 'I eat rice.' },
      { korean: '음악을 들어요.', bangla: 'আমি গান শুনি।', english: 'I listen to music.' },
      { korean: '한국어를 해요.', bangla: 'আমি কোরিয়ান ভাষায় কথা বলি।', english: 'I speak Korean.' },
      { korean: '지금 자요?', bangla: 'এখন কি ঘুমাবেন?', english: 'Are you sleeping now?' },
    ],
    realLife: [
      'Telling someone your daily activity: 저는 매일 공부해요. (I study every day.)',
      'Asking what someone does: 뭐 해요? (What are you doing?)',
    ],
    dialogue: [
      { speaker: 'A', korean: '주말에 뭐 해요?', english: 'What do you do at the weekend?' },
      { speaker: 'B', korean: '음악을 듣고 책을 읽어요.', english: 'I listen to music and read a book.' },
      { speaker: 'A', korean: '저는 영화를 봐요.', english: 'I watch movies.' },
    ],
    listeningQuestions: [
      {
        speak: '저는 학교에 가요.',
        question: 'Where does the speaker go?',
        options: ['Home', 'School', 'Shop', 'Hospital'],
        answer: 1,
      },
      {
        speak: '저는 책을 읽어요.',
        question: 'What does the speaker do?',
        options: ['Writes', 'Listens', 'Reads', 'Sleeps'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Describing your routine to a classmate',
      prompt: 'Name 3 verbs from the list and say what you do with each, using a dictionary-based sentence.',
    },
    challenge: { prompt: 'Say “I study Korean.”', target: '한국어를 공부해요' },
    writing: {
      prompt: 'Write “I read a book.” in Korean.',
      answers: ['책을 읽어요', '저는 책을 읽어요'],
      hint: '책 + 을 + 읽어요',
    },
    homework: {
      vocabulary: 'Write the 10 verbs in dictionary form, then cross out 다 to show the stem.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and say the verb you heard.',
      speaking: 'Say 4 sentences about your weekend, each with a verb from this lesson.',
    },
  },
  {
    day: 30,
    module: 5,
    title: 'Present tense (아요/어요)',
    description: 'Make the polite present tense from the stem.',
    objectives: [
      'Use 아요 when the last stem vowel is ㅏ or ㅗ',
      'Use 어요 for all other vowels',
      'Use 해요 for 하다 verbs',
    ],
    explainEn:
      'Take the verb stem and add 아요 or 어요. If the last vowel of the stem is ㅏ or ㅗ, add 아요: 살다 → 살아요 (live), 앉다 → 앉아요 (sit), 가다 → 가요 (go). Otherwise add 어요: 먹다 → 먹어요 (eat), 배우다 → 배워요 (learn), 기다리다 → 기다려요 (wait). 하다 becomes 해요: 일하다 → 일해요 (work). Some verbs contract: 주다 → 줘요 (give), 서다 → 서요 (stand).',
    explainBn:
      'ক্রিয়ার স্টেমের সাথে 아요 বা 어요 যোগ হয়। শেষ স্বর ㅏ বা ㅗ হলে 아요: 살다 → 살아요 (থাকা), 앉다 → 앉아요 (বসা), 가다 → 가요 (যাওয়া)। অন্য সব ক্ষেত্রে 어요: 먹다 → 먹어요 (খাওয়া), 배우다 → 배워요 (শেখা), 기다리다 → 기다려요 (অপেক্ষা)। 하다 হয় 해요: 일하다 → 일해요 (কাজ করা)। কিছু ক্রিয়া সংকুচিত হয়: 주다 → 줘요 (দেওয়া), 서다 → 서요 (দাঁড়ানো)।',
    vocabulary: [
      { korean: '가다', romanization: 'gada', bangla: 'যাওয়া', english: 'to go' },
      { korean: '살다', romanization: 'salda', bangla: 'বাস করা', english: 'to live' },
      { korean: '앉다', romanization: 'anjda', bangla: 'বসা', english: 'to sit' },
      { korean: '일하다', romanization: 'ilhada', bangla: 'কাজ করা', english: 'to work' },
      { korean: '배우다', romanization: 'baeuda', bangla: 'শেখা', english: 'to learn' },
      { korean: '주다', romanization: 'juda', bangla: 'দেওয়া', english: 'to give' },
      { korean: '기다리다', romanization: 'gidarida', bangla: 'অপেক্ষা করা', english: 'to wait' },
      { korean: '서다', romanization: 'seoda', bangla: 'দাঁড়ানো', english: 'to stand' },
      { korean: '웃다', romanization: 'utda', bangla: 'হাসা', english: 'to laugh / to smile' },
      { korean: '씻다', romanization: 'ssitda', bangla: 'ধোয়া', english: 'to wash' },
    ],
    examples: [
      { korean: '저는 서울에 살아요.', bangla: 'আমি সিউলে থাকি।', english: 'I live in Seoul.' },
      { korean: '저는 한국어를 배워요.', bangla: 'আমি কোরিয়ান শিখি।', english: 'I learn Korean.' },
      { korean: '친구를 기다려요.', bangla: 'আমি বন্ধুর জন্য অপেক্ষা করি।', english: 'I am waiting for my friend.' },
      { korean: '저는 회사에서 일해요.', bangla: 'আমি অফিসে কাজ করি।', english: 'I work at a company.' },
      { korean: '손을 씻어요.', bangla: 'আমি হাত ধুই।', english: 'I wash my hands.' },
    ],
    realLife: [
      'Telling someone where you live: 저는 다카에 살아요. (I live in Dhaka.)',
      'Asking someone to wait: 잠시만 기다려 주세요. (Please wait a moment.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '어디에서 살아요?', english: 'Where do you live?' },
      { speaker: 'B', korean: '저는 서울에 살아요. 그리고 한국어를 배워요.', english: 'I live in Seoul. And I am learning Korean.' },
      { speaker: 'A', korean: '멋있어요!', english: 'That is great!' },
    ],
    listeningQuestions: [
      {
        speak: '저는 서울에 살아요.',
        question: 'Where does the speaker live?',
        options: ['Dhaka', 'Seoul', 'Tokyo', 'Beijing'],
        answer: 1,
      },
      {
        speak: '친구를 기다려요.',
        question: 'What is the speaker doing?',
        options: ['Sitting', 'Waiting', 'Working', 'Laughing'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Talking about your work and study with a Korean colleague',
      prompt: 'Say where you live, what you learn, and what you do at work.',
    },
    challenge: { prompt: 'Say “I work in an office.”', target: '사무실에서 일해요' },
    writing: {
      prompt: 'Write “I learn Korean.” in Korean.',
      answers: ['한국어를 배워요', '저는 한국어를 배워요'],
      hint: '한국어 + 를 + 배워요',
    },
    homework: {
      vocabulary: 'Write each verb in polite form (아요, 어요 or 해요) and mark which rule it uses.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Say 4 sentences about yourself using the present tense.',
    },
  },
  {
    day: 31,
    module: 5,
    title: 'Past tense (았어요/었어요)',
    description: 'Talk about what happened, using the past tense.',
    objectives: [
      'Use 았어요 after ㅏ or ㅗ stems',
      'Use 었어요 after other stems',
      'Use 했어요 for 하다 verbs',
    ],
    explainEn:
      'For the past tense, add 았어요 after a stem whose last vowel is ㅏ or ㅗ: 가다 → 갔어요 (went), 보다 → 봤어요 (saw), 오다 → 왔어요 (came). Otherwise add 었어요: 먹다 → 먹었어요 (ate), 읽다 → 읽었어요 (read). 하다 becomes 했어요: 공부했어요 (studied). 주다 becomes 줬어요 (gave). The past tense is written the same way for all people.',
    explainBn:
      'অতীত কাল বোঝাতে ㅏ বা ㅗ স্বরে শেষ স্টেমের পর 았어요: 가다 → 갔어요 (গিয়েছিলাম), 보다 → 봤어요 (দেখেছিলাম), 오다 → 왔어요 (এসেছিলাম)। অন্য ক্ষেত্রে 었어요: 먹다 → 먹었어요 (খেয়েছিলাম), 읽다 → 읽었어요 (পড়েছিলাম)। 하다 হয় 했어요: 공부했어요 (পড়েছিলাম)। 주다 হয় 줬어요 (দিয়েছিলাম)। অতীত কালের রূপ সবার জন্য একই।',
    vocabulary: [
      { korean: '가다', romanization: 'gada', bangla: 'যাওয়া', english: 'to go' },
      { korean: '오다', romanization: 'oda', bangla: 'আসা', english: 'to come' },
      { korean: '하다', romanization: 'hada', bangla: 'করা', english: 'to do' },
      { korean: '보다', romanization: 'boda', bangla: 'দেখা', english: 'to see / to watch' },
      { korean: '먹다', romanization: 'meokda', bangla: 'খাওয়া', english: 'to eat' },
      { korean: '마시다', romanization: 'masida', bangla: 'পান করা', english: 'to drink' },
      { korean: '주다', romanization: 'juda', bangla: 'দেওয়া', english: 'to give' },
      { korean: '배우다', romanization: 'baeuda', bangla: 'শেখা', english: 'to learn' },
      { korean: '읽다', romanization: 'ilkda', bangla: 'পড়া', english: 'to read' },
      { korean: '어제', romanization: 'eoje', bangla: 'গতকাল', english: 'yesterday' },
    ],
    examples: [
      { korean: '어제 학교에 갔어요.', bangla: 'গতকাল স্কুলে গিয়েছিলাম।', english: 'I went to school yesterday.' },
      { korean: '어제 영화를 봤어요.', bangla: 'গতকাল সিনেমা দেখেছিলাম।', english: 'I watched a movie yesterday.' },
      { korean: '밥을 먹었어요.', bangla: 'আমি ভাত খেয়েছিলাম।', english: 'I ate rice.' },
      { korean: '한국어를 배웠어요.', bangla: 'আমি কোরিয়ান শিখেছিলাম।', english: 'I learned Korean.' },
      { korean: '어제 공부했어요.', bangla: 'গতকাল পড়েছিলাম।', english: 'I studied yesterday.' },
    ],
    realLife: [
      'Telling someone what you did: 어제 친구를 만났어요. (I met a friend yesterday.)',
      'Telling someone a visitor came: 친구가 왔어요. (My friend came.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '어제 뭐 했어요?', english: 'What did you do yesterday?' },
      { speaker: 'B', korean: '어제 친구가 왔어요. 우리는 밥을 먹었어요.', english: 'Yesterday my friend came. We ate rice.' },
      { speaker: 'A', korean: '좋았어요?', english: 'Was it good?' },
      { speaker: 'B', korean: '네, 좋았어요!', english: 'Yes, it was good!' },
    ],
    listeningQuestions: [
      {
        speak: '어제 학교에 갔어요.',
        question: 'When did the speaker go to school?',
        options: ['Today', 'Tomorrow', 'Yesterday', 'Next week'],
        answer: 2,
      },
      {
        speak: '한국어를 배웠어요.',
        question: 'What did the speaker do?',
        options: ['Taught Korean', 'Learned Korean', 'Read a book', 'Ate food'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Telling a friend about your day yesterday',
      prompt: 'Say where you went, what you ate, and what you studied yesterday.',
    },
    challenge: { prompt: 'Say “I studied yesterday.”', target: '어제 공부했어요' },
    writing: {
      prompt: 'Write “I went to school yesterday.” in Korean.',
      answers: ['어제 학교에 갔어요'],
      hint: '어제 + 학교에 + 갔어요',
    },
    homework: {
      vocabulary: 'Write each verb in past form (았어요, 었어요 or 했어요) and mark which rule it uses.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Tell a partner what you did yesterday in 3 sentences, aloud.',
    },
  },
  {
    day: 32,
    module: 5,
    title: 'Future tense ((으)ㄹ 거예요)',
    description: 'Talk about plans and what will happen, using 거예요.',
    objectives: [
      'Use ㄹ 거예요 after a stem that ends in a vowel',
      'Use 을 거예요 after a stem that ends in a consonant',
      'Say what you are going to do next weekend or tomorrow',
    ],
    explainEn:
      'To talk about the future, use the stem with (으)ㄹ 거예요. After a vowel, add ㄹ 거예요: 가다 → 갈 거예요 (will go), 쉬다 → 쉴 거예요 (will rest). After a consonant, add 을 거예요: 먹다 → 먹을 거예요 (will eat), 읽다 → 읽을 거예요 (will read). 하다 becomes 할 거예요: 공부할 거예요 (will study). 거예요 means “will” or “is going to”, so it works for plans.',
    explainBn:
      'ভবিষ্যৎ বোঝাতে স্টেমের সাথে (으)ㄹ 거예요 বসে। স্বরে শেষ হলে ㄹ 거예요: 가다 → 갈 거예요 (যাব), 쉬다 → 쉴 거예요 (বিশ্রাম নেব)। ব্যঞ্জনে শেষ হলে 을 거예요: 먹다 → 먹을 거예요 (খাব), 읽다 → 읽을 거예요 (পড়ব)। 하다 হয় 할 거예요: 공부할 거예요 (পড়ব)। 거예요 মানে "করবো" বা "করতে যাচ্ছি", তাই পরিকল্পনার জন্য ভালো।',
    vocabulary: [
      { korean: '내일', romanization: 'naeil', bangla: 'আগামীকাল', english: 'tomorrow' },
      { korean: '주말', romanization: 'jumal', bangla: 'সপ্তাহান্ত', english: 'weekend' },
      { korean: '다음', romanization: 'daeum', bangla: 'পরের', english: 'next' },
      { korean: '쉬다', romanization: 'swida', bangla: 'বিশ্রাম নেওয়া', english: 'to rest' },
      { korean: '여행하다', romanization: 'yeohaenghada', bangla: 'ভ্রমণ করা', english: 'to travel' },
      { korean: '청소하다', romanization: 'cheongsohada', bangla: 'পরিষ্কার করা', english: 'to clean' },
      { korean: '가다', romanization: 'gada', bangla: 'যাওয়া', english: 'to go' },
      { korean: '먹다', romanization: 'meokda', bangla: 'খাওয়া', english: 'to eat' },
      { korean: '보다', romanization: 'boda', bangla: 'দেখা', english: 'to see / to watch' },
      { korean: '사다', romanization: 'sada', bangla: 'কেনা', english: 'to buy' },
    ],
    examples: [
      { korean: '내일 학교에 갈 거예요.', bangla: 'আগামীকাল স্কুলে যাব।', english: 'I will go to school tomorrow.' },
      { korean: '주말에 쉴 거예요.', bangla: 'সপ্তাহান্তে বিশ্রাম নেব।', english: 'I will rest at the weekend.' },
      { korean: '밥을 먹을 거예요.', bangla: 'আমি ভাত খাব।', english: 'I will eat rice.' },
      { korean: '영화를 볼 거예요.', bangla: 'আমি সিনেমা দেখব।', english: 'I will watch a movie.' },
      { korean: '다음 주에 여행할 거예요.', bangla: 'পরের সপ্তাহে ভ্রমণে যাব।', english: 'I will travel next week.' },
    ],
    realLife: [
      'Making a plan with a friend: 내일 같이 밥을 먹을 거예요. (Tomorrow we will eat together.)',
      'Telling someone your weekend plan: 주말에 청소할 거예요. (I will clean at the weekend.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '주말에 뭐 할 거예요?', english: 'What will you do at the weekend?' },
      { speaker: 'B', korean: '영화를 볼 거예요. 그리고 친구를 만날 거예요.', english: 'I will watch a movie. And I will meet a friend.' },
      { speaker: 'A', korean: '좋아요! 같이 갈 거예요?', english: 'Great! Will you go together?' },
      { speaker: 'B', korean: '네, 같이 갈 거예요.', english: 'Yes, we will go together.' },
    ],
    listeningQuestions: [
      {
        speak: '내일 학교에 갈 거예요.',
        question: 'When will the speaker go to school?',
        options: ['Yesterday', 'Today', 'Tomorrow', 'Last week'],
        answer: 2,
      },
      {
        speak: '주말에 쉴 거예요.',
        question: 'What will the speaker do at the weekend?',
        options: ['Work', 'Rest', 'Clean', 'Travel'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Planning a weekend trip with a friend',
      prompt: 'Say what you will do tomorrow, at the weekend and next week.',
    },
    challenge: { prompt: 'Say “I will eat rice tomorrow.”', target: '내일 밥을 먹을 거예요' },
    writing: {
      prompt: 'Write “I will watch a movie tomorrow.” in Korean.',
      answers: ['내일 영화를 볼 거예요'],
      hint: '내일 + 영화를 + 볼 거예요',
    },
    homework: {
      vocabulary: 'Write each verb with 거예요 (ㄹ or 을 form) and mark which rule it uses.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Tell a partner 3 plans for next week, using 거예요.',
    },
  },
  {
    day: 33,
    module: 5,
    title: 'Negation (안/못)',
    description: 'Say “I do not” with 안, and “I cannot” with 못.',
    objectives: [
      'Use 안 to say “do not” as a choice',
      'Use 못 to say “cannot” or “am unable to”',
      'Know that 모르다 has its own negative form (몰라요)',
    ],
    explainEn:
      '안 is placed before the verb to say “do not”: 고기를 안 먹어요 (I do not eat meat). 못 is placed before the verb to say “cannot” or “am unable to”: 한국어를 못 해요 (I cannot speak Korean). For 하다 verbs, 안 goes before 해요: 공부 안 해요. The verb 모르다 (to not know) becomes 몰라요, so say 몰라요 for “I don’t know”, not 안 알아요.',
    explainBn:
      'ক্রিয়ার আগে 안 বসে “করি না” (ইচ্ছায় না করা) বোঝাতে: 고기를 안 먹어요 (আমি মাংস খাই না)। ক্রিয়ার আগে 못 বসে “পারি না” (সামর্থ্য না থাকা) বোঝাতে: 한국어를 못 해요 (আমি কোরিয়ান বলতে পারি না)। 하다 ক্রিয়ায় 안 বসে 해요-এর আগে: 공부 안 해요। 모르다 (জানি না) হয় 몰라요, তাই "জানি না" বলতে 몰라요 বলুন, 안 알아요 নয়।',
    vocabulary: [
      { korean: '안', romanization: 'an', bangla: 'না', english: 'not (by choice)' },
      { korean: '못', romanization: 'mot', bangla: 'পারি না', english: 'cannot / unable' },
      { korean: '모르다', romanization: 'moreuda', bangla: 'জানি না', english: 'to not know' },
      { korean: '피곤하다', romanization: 'pigonhada', bangla: 'ক্লান্ত', english: 'to be tired' },
      { korean: '가다', romanization: 'gada', bangla: 'যাওয়া', english: 'to go' },
      { korean: '먹다', romanization: 'meokda', bangla: 'খাওয়া', english: 'to eat' },
      { korean: '자다', romanization: 'jada', bangla: 'ঘুমানো', english: 'to sleep' },
      { korean: '알다', romanization: 'alda', bangla: 'জানা', english: 'to know' },
      { korean: '맛없다', romanization: 'madeopda', bangla: 'মজা না', english: 'not tasty' },
      { korean: '공부하다', romanization: 'gongbuhada', bangla: 'পড়াশোনা করা', english: 'to study' },
    ],
    examples: [
      { korean: '저는 고기를 안 먹어요.', bangla: 'আমি মাংস খাই না।', english: 'I do not eat meat.' },
      { korean: '오늘 학교에 안 가요.', bangla: 'আজ আমি স্কুলে যাচ্ছি না।', english: 'I am not going to school today.' },
      { korean: '저는 한국어를 못 해요.', bangla: 'আমি কোরিয়ান বলতে পারি না।', english: 'I cannot speak Korean.' },
      { korean: '몰라요.', bangla: 'আমি জানি না।', english: 'I don’t know.' },
      { korean: '오늘 피곤해서 못 자요.', bangla: 'আজ ক্লান্ত, তাই ঘুমাতে পারছি না।', english: 'I am tired today, so I cannot sleep.' },
    ],
    realLife: [
      'Refusing politely: 저는 고기를 안 먹어요. (I do not eat meat.)',
      'Saying you cannot do something: 지금은 못 가요. (I cannot go now.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '고기 먹어요?', english: 'Do you eat meat?' },
      { speaker: 'B', korean: '아니요, 저는 고기를 안 먹어요.', english: 'No, I do not eat meat.' },
      { speaker: 'A', korean: '한국어 해요?', english: 'Do you speak Korean?' },
      { speaker: 'B', korean: '조금 해요. 그런데 어려운 말은 몰라요.', english: 'A little. But I do not know difficult words.' },
    ],
    listeningQuestions: [
      {
        speak: '저는 고기를 안 먹어요.',
        question: 'What does the speaker do?',
        options: ['Eats meat', 'Does not eat meat', 'Cooks meat', 'Buys meat'],
        answer: 1,
      },
      {
        speak: '저는 한국어를 못 해요.',
        question: 'What does the speaker say?',
        options: ['I can speak Korean.', 'I cannot speak Korean.', 'I like Korean.', 'I study Korean.'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Turning down an invitation politely',
      prompt: 'Say you do not eat meat, that you cannot go today, and that you do not know the answer.',
    },
    challenge: { prompt: 'Say “I do not know.”', target: '몰라요' },
    writing: {
      prompt: 'Write “I cannot go today.” in Korean.',
      answers: ['오늘 못 가요', '오늘은 못 가요'],
      hint: '오늘 + 못 + 가요',
    },
    homework: {
      vocabulary: 'Write each verb in a 안 sentence and a 못 sentence.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and say whether the speaker can or cannot do it.',
      speaking: 'Say 3 things you do not do and 2 things you cannot do, aloud.',
    },
  },
  {
    day: 34,
    module: 5,
    title: 'Expressing wants (고 싶어요)',
    description: 'Say what you want to do with 고 싶어요.',
    objectives: [
      'Build “I want to …” with the verb stem + 고 싶어요',
      'Use the pattern with 하다 verbs (공부하고 싶어요)',
      'Make a short wish list in Korean',
    ],
    explainEn:
      'To say “I want to do …”, take the verb stem and add 고 싶어요. The stem does not change: 먹다 → 먹고 싶어요 (want to eat), 가다 → 가고 싶어요 (want to go), 보다 → 보고 싶어요 (want to see). For 하다 verbs: 공부하고 싶어요 (want to study). The person who wants is the subject, so you can say 저는 ... 고 싶어요.',
    explainBn:
      'এটা বলতে "আমি … করতে চাই" বোঝাতে ক্রিয়ার স্টেমের সাথে 고 싶어요 বসে। স্টেম বদলায় না: 먹다 → 먹고 싶어요 (খেতে চাই), 가다 → 가고 싶어요 (যেতে চাই), 보다 → 보고 싶어요 (দেখতে চাই)। 하다 ক্রিয়ায়: 공부하고 싶어요 (পড়তে চাই)। যিনি চান তিনি কর্তা, তাই বলুন 저는 … 고 싶어요।',
    vocabulary: [
      { korean: '먹다', romanization: 'meokda', bangla: 'খাওয়া', english: 'to eat' },
      { korean: '가다', romanization: 'gada', bangla: 'যাওয়া', english: 'to go' },
      { korean: '보다', romanization: 'boda', bangla: 'দেখা', english: 'to see / to watch' },
      { korean: '마시다', romanization: 'masida', bangla: 'পান করা', english: 'to drink' },
      { korean: '사다', romanization: 'sada', bangla: 'কেনা', english: 'to buy' },
      { korean: '배우다', romanization: 'baeuda', bangla: 'শেখা', english: 'to learn' },
      { korean: '여행하다', romanization: 'yeohaenghada', bangla: 'ভ্রমণ করা', english: 'to travel' },
      { korean: '쉬다', romanization: 'swida', bangla: 'বিশ্রাম নেওয়া', english: 'to rest' },
      { korean: '자다', romanization: 'jada', bangla: 'ঘুমানো', english: 'to sleep' },
      { korean: '만나다', romanization: 'mannada', bangla: 'দেখা করা', english: 'to meet' },
    ],
    examples: [
      { korean: '저는 한국 음식을 먹고 싶어요.', bangla: 'আমি কোরিয়ান খাবার খেতে চাই।', english: 'I want to eat Korean food.' },
      { korean: '한국에 가고 싶어요.', bangla: 'আমি কোরিয়ায় যেতে চাই।', english: 'I want to go to Korea.' },
      { korean: '한국 영화를 보고 싶어요.', bangla: 'আমি কোরিয়ান সিনেমা দেখতে চাই।', english: 'I want to watch a Korean movie.' },
      { korean: '한국어를 배우고 싶어요.', bangla: 'আমি কোরিয়ান শিখতে চাই।', english: 'I want to learn Korean.' },
      { korean: '주말에 쉬고 싶어요.', bangla: 'আমি সপ্তাহান্তে বিশ্রাম নিতে চাই।', english: 'I want to rest at the weekend.' },
    ],
    realLife: [
      'Inviting a friend: 같이 커피를 마시고 싶어요. (I want to drink coffee together.)',
      'Telling someone your dream: 한국에서 공부하고 싶어요. (I want to study in Korea.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '뭐 먹고 싶어요?', english: 'What do you want to eat?' },
      { speaker: 'B', korean: '한국 음식을 먹고 싶어요. 그리고 커피도 마시고 싶어요.', english: 'I want to eat Korean food. And I want to drink coffee too.' },
      { speaker: 'A', korean: '좋아요! 같이 가요.', english: 'Great! Let’s go together.' },
    ],
    listeningQuestions: [
      {
        speak: '한국 영화를 보고 싶어요.',
        question: 'What does the speaker want to do?',
        options: ['Watch a Korean movie', 'Buy a book', 'Eat rice', 'Sleep'],
        answer: 0,
      },
      {
        speak: '주말에 쉬고 싶어요.',
        question: 'When does the speaker want to rest?',
        options: ['Today', 'Tomorrow', 'At the weekend', 'Yesterday'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Planning a day out with a Korean friend',
      prompt: 'Say what you want to eat, watch, and learn this weekend, using 고 싶어요.',
    },
    challenge: { prompt: 'Say “I want to learn Korean.”', target: '한국어를 배우고 싶어요' },
    writing: {
      prompt: 'Write “I want to travel.” in Korean.',
      answers: ['여행하고 싶어요', '저는 여행하고 싶어요'],
      hint: '여행하다 → 여행하고 싶어요',
    },
    homework: {
      vocabulary: 'Write each verb with 고 싶어요 and say it aloud.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Say 3 things you want to do, using 고 싶어요, aloud.',
    },
  },
  {
    day: 35,
    module: 5,
    title: 'Verb and tense assessment',
    description: 'Review Days 29–34: dictionary forms, present, past, future, negation and wants.',
    objectives: [
      'Change a verb to present, past and future polite forms',
      'Use 안 and 못 correctly',
      'Use 고 싶어요 to say what you want to do',
    ],
    explainEn:
      'This is a review lesson for Module 5. Check each tense with one verb: 가다 → 가요 (present), 갔어요 (past), 갈 거예요 (future). Check negation with 안 가요 and 못 가요. Check wants with 가고 싶어요. A score of 70% or more passes this lesson.',
    explainBn:
      'এটি Module 5-এর রিভিশন পাঠ। একটি ক্রিয়া দিয়ে প্রতিটি কাল মিলিয়ে দেখুন: 가다 → 가요 (বর্তমান), 갔어요 (অতীত), 갈 거예요 (ভবিষ্যৎ)। নঞ্জর্থক: 안 가요 ও 못 가요। ইচ্ছা: 가고 싶어요। ৭০% বা তার বেশি স্কোর করলে এই পাঠ পাস।',
    vocabulary: [
      { korean: '가다', romanization: 'gada', bangla: 'যাওয়া', english: 'to go' },
      { korean: '먹다', romanization: 'meokda', bangla: 'খাওয়া', english: 'to eat' },
      { korean: '하다', romanization: 'hada', bangla: 'করা', english: 'to do' },
      { korean: '보다', romanization: 'boda', bangla: 'দেখা', english: 'to see / to watch' },
      { korean: '배우다', romanization: 'baeuda', bangla: 'শেখা', english: 'to learn' },
      { korean: '어제', romanization: 'eoje', bangla: 'গতকাল', english: 'yesterday' },
      { korean: '내일', romanization: 'naeil', bangla: 'আগামীকাল', english: 'tomorrow' },
      { korean: '안', romanization: 'an', bangla: 'না', english: 'not (by choice)' },
      { korean: '못', romanization: 'mot', bangla: 'পারি না', english: 'cannot' },
      { korean: '싶다', romanization: 'sipda', bangla: 'চাই', english: 'to want (in 고 싶어요)' },
    ],
    examples: [
      { korean: '저는 매일 학교에 가요.', bangla: 'আমি প্রতিদিন স্কুলে যাই।', english: 'I go to school every day.' },
      { korean: '어제 영화를 봤어요.', bangla: 'গতকাল সিনেমা দেখেছিলাম।', english: 'I watched a movie yesterday.' },
      { korean: '내일 한국어를 공부할 거예요.', bangla: 'আগামীকাল কোরিয়ান পড়ব।', english: 'I will study Korean tomorrow.' },
      { korean: '오늘은 못 가요.', bangla: 'আজ যেতে পারব না।', english: 'I cannot go today.' },
      { korean: '한국에 가고 싶어요.', bangla: 'আমি কোরিয়ায় যেতে চাই।', english: 'I want to go to Korea.' },
    ],
    dialogue: [
      { speaker: 'A', korean: '어제 뭐 했어요?', english: 'What did you do yesterday?' },
      { speaker: 'B', korean: '영화를 봤어요. 내일은 공부할 거예요.', english: 'I watched a movie. Tomorrow I will study.' },
      { speaker: 'A', korean: '같이 갈 수 있어요?', english: 'Can you go together?' },
      { speaker: 'B', korean: '오늘은 못 가요. 주말에 가고 싶어요.', english: 'I cannot go today. I want to go at the weekend.' },
    ],
    listeningQuestions: [
      {
        speak: '어제 영화를 봤어요.',
        question: 'When did the speaker watch the movie?',
        options: ['Yesterday', 'Tomorrow', 'Today', 'Next week'],
        answer: 0,
      },
      {
        speak: '오늘은 못 가요.',
        question: 'Can the speaker go today?',
        options: ['Yes, the speaker can.', 'No, the speaker cannot.', 'The speaker does not know.', 'The speaker will go later.'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Talking about your week with a friend',
      prompt: 'Say what you did yesterday, what you will do tomorrow, and what you want to do this weekend.',
    },
    challenge: { prompt: 'Say “I want to go to Korea.”', target: '한국에 가고 싶어요' },
    writing: {
      prompt: 'Write “I will go to school tomorrow.” in Korean.',
      answers: ['내일 학교에 갈 거예요'],
      hint: '내일 + 학교에 + 갈 거예요',
    },
    homework: {
      vocabulary: 'Revise all words from Days 29–34. Use the revision list for any you missed.',
      reading: 'Read the examples aloud and translate them into Bangla.',
      listening: 'Listen to the two clips and answer without looking.',
      speaking: 'Tell a partner about yesterday, today and tomorrow in 5 sentences, aloud.',
    },
  },
];
