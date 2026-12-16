import type { LessonData } from '../../types';

// Module 3 — Grammar Foundation (Days 15–21). Days 15–20 are written here; Day 21 (grammar assessment) comes later.
// Each grammar point is introduced with examples. Particles that appear before their own lesson are marked in the explanation.

export const MODULE3: LessonData[] = [
  {
    day: 15,
    module: 3,
    title: 'Korean sentence structure (Subject–Object–Verb)',
    description: 'Korean puts the verb at the end. Learn the basic word order.',
    objectives: [
      'Build a sentence in the order: subject – object – verb',
      'Change dictionary verbs (먹다) into polite form (먹어요)',
      'Read a simple sentence and find the verb at the end',
    ],
    explainEn:
      'In Korean the usual order is Subject – Object – Verb (SOV). The verb always comes last: 저는 밥을 먹어요 (I eat rice). The particles 는/은, 이/가 and 을/를 mark the subject and object; they are explained one by one on Days 16–18. For verbs, the dictionary form ends in -다 (먹다, to eat). To speak politely, change it to the -요 form: 먹다 → 먹어요, 마시다 → 마셔요, 보다 → 봐요, 읽다 → 읽어요, 공부하다 → 공부해요.',
    explainBn:
      'কোরিয়ানে সাধারণত বাক্যের ক্রম হয় কর্তা – কর্ম – ক্রিয়া (SOV)। ক্রিয়া সবসময় শেষে আসে: 저는 밥을 먹어요 (আমি ভাত খাই)। বাংলার সাথে এই ক্রম মিলে যায়। 는/은, 이/가 ও 을/를 কর্তা ও কর্ম চিহ্নিত করে, এগুলো Day 16–18-এ আলাদা করে শেখানো হবে। ক্রিয়ার অভিধানের রূপ শেষ হয় -다 দিয়ে (먹다 = খাওয়া)। ভদ্রভাবে বলতে -요 রূপ হয়: 먹다 → 먹어요, 마시다 → 마셔요, 보다 → 봐요, 읽다 → 읽어요, 공부하다 → 공부해요।',
    vocabulary: [
      { korean: '저', romanization: 'jeo', bangla: 'আমি', english: 'I (polite, humble)' },
      { korean: '책', romanization: 'chaek', bangla: 'বই', english: 'book' },
      { korean: '읽다', romanization: 'ilkda', bangla: 'পড়া', english: 'to read' },
      { korean: '먹다', romanization: 'meokda', bangla: 'খাওয়া', english: 'to eat' },
      { korean: '밥', romanization: 'bap', bangla: 'ভাত', english: 'cooked rice / meal' },
      { korean: '마시다', romanization: 'masida', bangla: 'পান করা', english: 'to drink' },
      { korean: '물', romanization: 'mul', bangla: 'পানি', english: 'water' },
      { korean: '보다', romanization: 'boda', bangla: 'দেখা', english: 'to see / to watch' },
      { korean: '공부하다', romanization: 'gongbuhada', bangla: 'পড়াশোনা করা', english: 'to study' },
      { korean: '사과', romanization: 'sagwa', bangla: 'আপেল', english: 'apple' },
    ],
    examples: [
      { korean: '저는 밥을 먹어요.', bangla: 'আমি ভাত খাই।', english: 'I eat rice.' },
      { korean: '저는 물을 마셔요.', bangla: 'আমি পানি পান করি।', english: 'I drink water.' },
      { korean: '저는 책을 읽어요.', bangla: 'আমি বই পড়ি।', english: 'I read a book.' },
      { korean: '저는 한국어를 공부해요.', bangla: 'আমি কোরিয়ান ভাষা পড়ি।', english: 'I study Korean.' },
    ],
    realLife: [
      'Telling a friend what you are doing: 저는 공부해요. (I am studying.)',
      'Ordering food in a café: 저는 사과를 먹어요. (I am eating an apple.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '뭐 먹어요?', english: 'What are you eating?' },
      { speaker: 'B', korean: '저는 밥을 먹어요. 그리고 물을 마셔요.', english: 'I am eating rice. And I am drinking water.' },
      { speaker: 'A', korean: '저는 책을 읽어요.', english: 'I am reading a book.' },
    ],
    listeningQuestions: [
      {
        speak: '저는 책을 읽어요.',
        question: 'What does the speaker do?',
        options: ['읽다 (to read)', '먹다 (to eat)', '마시다 (to drink)', '보다 (to watch)'],
        answer: 0,
      },
      {
        speak: '저는 물을 마셔요.',
        question: 'What does the speaker drink?',
        options: ['커피 (coffee)', '물 (water)', '우유 (milk)', '차 (tea)'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Describing your day to a Korean friend',
      prompt: 'Say two things you do (eat, read, study), each in SOV order.',
    },
    challenge: { prompt: 'Say “I eat rice.”', target: '저는 밥을 먹어요' },
    writing: {
      prompt: 'Write “I drink water.” in Korean.',
      answers: ['저는 물을 마셔요'],
      hint: 'subject + 는, object + 을 (물 ends in ㄹ), then the verb 마셔요',
    },
    homework: {
      vocabulary: 'Write each verb in dictionary form and in polite form (for example 먹다 → 먹어요).',
      reading: 'Read the 4 example sentences aloud and mark the verb at the end of each.',
      listening: 'Listen to the dialogue and say the verb in each sentence.',
      speaking: 'Say 4 sentences about your day, all in SOV order.',
    },
  },
  {
    day: 16,
    module: 3,
    title: '은/는 (topic particles)',
    description: 'Mark the topic of a sentence with 은 or 는.',
    objectives: [
      'Use 는 after a vowel and 은 after a consonant',
      'Say what something is, or what something is like',
      'Use 저는 to talk about yourself',
    ],
    explainEn:
      '은/는 marks the topic: what the sentence is about. Use 는 after a vowel and 은 after a consonant. 저 (I) ends in a vowel, so it takes 는: 저는. 책 (book) ends in a consonant, so it takes 은: 책은. Some examples below use 이에요 (is), which is fully explained on Day 19.',
    explainBn:
      '은/는 বাক্যের বিষয় (topic) চিহ্নিত করে, অর্থাৎ বাক্যটি কার বা কিসের সম্পর্কে। স্বরে শেষ হওয়া শব্দের পর 는, ব্যঞ্জনে শেষ হওয়া শব্দের পর 은। 저 (আমি) স্বরে শেষ হয়, তাই 저는। 책 ব্যঞ্জনে শেষ হয়, তাই 책은। কিছু উদাহরণে 이에요 (হয়/আছে ধরনের "হওয়া") এসেছে, যার পুরো ব্যাখ্যা Day 19-এ।',
    vocabulary: [
      { korean: '이것', romanization: 'igeot', bangla: 'এটা', english: 'this (thing)' },
      { korean: '그것', romanization: 'geugeot', bangla: 'ওটা', english: 'that (near you)' },
      { korean: '저것', romanization: 'jeogeot', bangla: 'সেটা (দূরে)', english: 'that (over there)' },
      { korean: '학생', romanization: 'haksaeng', bangla: 'ছাত্র', english: 'student' },
      { korean: '선생님', romanization: 'seonsaengnim', bangla: 'শিক্ষক', english: 'teacher' },
      { korean: '맛있다', romanization: 'masitda', bangla: 'মজাদার', english: 'delicious' },
      { korean: '재미있다', romanization: 'jaemiitda', bangla: 'মজার', english: 'interesting / fun' },
      { korean: '차갑다', romanization: 'chagapda', bangla: 'ঠান্ডা', english: 'cold (to touch or taste)' },
      { korean: '책', romanization: 'chaek', bangla: 'বই', english: 'book' },
      { korean: '사과', romanization: 'sagwa', bangla: 'আপেল', english: 'apple' },
    ],
    examples: [
      { korean: '저는 학생이에요.', bangla: 'আমি ছাত্র।', english: 'I am a student.' },
      { korean: '이것은 책이에요.', bangla: 'এটি একটি বই।', english: 'This is a book.' },
      { korean: '사과는 맛있어요.', bangla: 'আপেলটি সুস্বাদু।', english: 'The apple is delicious.' },
      { korean: '책은 재미있어요.', bangla: 'বইটি মজার।', english: 'The book is interesting.' },
      { korean: '물은 차가워요.', bangla: 'পানিটা ঠান্ডা।', english: 'The water is cold.' },
    ],
    realLife: [
      'Introducing yourself in class: 저는 학생이에요. (I am a student.)',
      'Giving a short opinion on food: 사과는 맛있어요. (The apple is delicious.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '저는 선생님이에요. 이 책은 재미있어요?', english: 'I am a teacher. Is this book interesting?' },
      { speaker: 'B', korean: '네, 재미있어요.', english: 'Yes, it is interesting.' },
    ],
    listeningQuestions: [
      {
        speak: '사과는 맛있어요.',
        question: 'What is delicious?',
        options: ['사과 (apple)', '물 (water)', '책 (book)', '커피 (coffee)'],
        answer: 0,
      },
      {
        speak: '저는 학생이에요.',
        question: 'What is the speaker?',
        options: ['선생님 (teacher)', '학생 (student)', '의사 (doctor)', '친구 (friend)'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Talking about a book with a classmate',
      prompt: 'Say what you are (student), and give one opinion about a book with 는 or 은.',
    },
    challenge: { prompt: 'Say “I am a student.”', target: '저는 학생이에요' },
    writing: {
      prompt: 'Write “The book is interesting.” in Korean.',
      answers: ['책은 재미있어요'],
      hint: '책 + 은 + 재미있어요',
    },
    homework: {
      vocabulary: 'Write the 10 words and mark which ones take 은 and which take 는.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the listening clip and answer the question.',
      speaking: 'Say 3 sentences about yourself or an object, each with 은 or 는.',
    },
  },
  {
    day: 17,
    module: 3,
    title: '이/가 (subject particles)',
    description: 'Mark the subject with 이 or 가, often for new information.',
    objectives: [
      'Use 가 after a vowel and 이 after a consonant',
      'Describe the weather and a place',
      'Understand when 이/가 is used instead of 은/는',
    ],
    explainEn:
      '이/가 marks the subject of a sentence, the thing or person doing or being something. Use 가 after a vowel and 이 after a consonant. 날씨 (weather) ends in a vowel: 날씨가 좋아요 (The weather is good). 비 (rain) also ends in a vowel: 비가 와요 (It is raining). Use 이/가 when you introduce new information (비가 와요, "It is raining"), and 은/는 when the topic is already known. Note: 제 is short for 저의 (my) and is used with 가: 제가 (I, as subject).',
    explainBn:
      '이/가 বাক্যের কর্তা চিহ্নিত করে, অর্থাৎ যে কাজ করে বা যার বিষয়ে বলা হচ্ছে। স্বরে শেষ হলে 가, ব্যঞ্জনে শেষ হলে 이। 날씨 স্বরে শেষ, তাই 날씨가 좋아요 (আবহাওয়া ভালো)। 비 স্বরে শেষ, তাই 비가 와요 (বৃষ্টি হচ্ছে)। নতুন তথ্য দিতে 이/가 বেশি ব্যবহার হয়, আর আগে থেকে জানা বিষয়ে 은/는। 제 হলো 저의-এর ছোট রূপ, 가-র সাথে 제가 (আমি, কর্তা হিসেবে)।',
    vocabulary: [
      { korean: '제', romanization: 'je', bangla: 'আমার', english: 'my (short form of 저의)' },
      { korean: '날씨', romanization: 'nalssi', bangla: 'আবহাওয়া', english: 'weather' },
      { korean: '좋다', romanization: 'jota', bangla: 'ভালো', english: 'good / nice' },
      { korean: '비', romanization: 'bi', bangla: 'বৃষ্টি', english: 'rain' },
      { korean: '오다', romanization: 'oda', bangla: 'আসা', english: 'to come / to fall (rain)' },
      { korean: '누가', romanization: 'nuga', bangla: 'কে', english: 'who (as subject)' },
      { korean: '가게', romanization: 'gage', bangla: 'দোকান', english: 'shop' },
      { korean: '크다', romanization: 'keuda', bangla: 'বড়', english: 'big' },
      { korean: '작다', romanization: 'jakda', bangla: 'ছোট', english: 'small' },
      { korean: '친구', romanization: 'chingu', bangla: 'বন্ধু', english: 'friend' },
    ],
    examples: [
      { korean: '날씨가 좋아요.', bangla: 'আবহাওয়া ভালো।', english: 'The weather is good.' },
      { korean: '비가 와요.', bangla: 'বৃষ্টি হচ্ছে।', english: 'It is raining.' },
      { korean: '제가 학생이에요.', bangla: 'আমিই ছাত্র।', english: 'I am the student.' },
      { korean: '가게가 커요.', bangla: 'দোকানটি বড়।', english: 'The shop is big.' },
      { korean: '친구가 키가 커요?', bangla: 'বন্ধুটি কি লম্বা?', english: 'Is your friend tall?' },
    ],
    realLife: [
      'Talking about weather with someone: 오늘 날씨가 좋아요. (The weather is good today.)',
      'Pointing out a shop: 저 가게가 커요. (That shop is big.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '지금 날씨가 어때요?', english: 'How is the weather now?' },
      { speaker: 'B', korean: '비가 와요. 그래도 날씨가 좋아요.', english: 'It is raining. But the weather is still good.' },
    ],
    listeningQuestions: [
      {
        speak: '날씨가 좋아요.',
        question: 'How is the weather?',
        options: ['좋아요 (good)', '나빠요 (bad)', '추워요 (cold)', '더워요 (hot)'],
        answer: 0,
      },
      {
        speak: '비가 와요.',
        question: 'What is happening?',
        options: ['It is snowing.', 'It is raining.', 'It is sunny.', 'It is windy.'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Talking about weather in the morning',
      prompt: 'Describe the weather with 날씨가, then say that it is raining (비가 와요).',
    },
    challenge: { prompt: 'Say “The weather is good.”', target: '날씨가 좋아요' },
    writing: {
      prompt: 'Write “The weather is good.” in Korean.',
      answers: ['날씨가 좋아요'],
      hint: '날씨 + 가 + 좋아요',
    },
    homework: {
      vocabulary: 'Write the 10 words and add 이 or 가 after each noun.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the weather clips and answer the questions.',
      speaking: 'Say 3 sentences about the weather or a shop near you, each with 이 or 가.',
    },
  },
  {
    day: 18,
    module: 3,
    title: '을/를 (object particles)',
    description: 'Mark the object of a verb with 을 or 를.',
    objectives: [
      'Use 를 after a vowel and 을 after a consonant',
      'Say what you eat, drink, buy, watch or listen to',
      'Combine 을/를 with the verbs from Day 15 and the new verbs in this lesson',
    ],
    explainEn:
      '을/를 marks the object: the thing the verb acts on. Use 를 after a vowel and 을 after a consonant. 커피 (coffee) ends in a vowel: 커피를 마셔요 (I drink coffee). 음악 (music) ends in ㄱ, a consonant: 음악을 들어요 (I listen to music). Some verbs change in the polite form: 듣다 → 들어요, 보다 → 봐요, 사다 → 사요, 만나다 → 만나요.',
    explainBn:
      '을/를 কর্ম চিহ্নিত করে, অর্থাৎ ক্রিয়া যার ওপর হচ্ছে। স্বরে শেষ হলে 를, ব্যঞ্জনে শেষ হলে 을। 커피 স্বরে শেষ, তাই 커피를 마셔요 (আমি কফি পান করি)। 음악 ব্যঞ্জনে শেষ, তাই 음악을 들어요 (আমি গান শুনি)। কিছু ক্রিয়ার ভদ্র রূপ বদলায়: 듣다 → 들어요, 보다 → 봐요, 사다 → 사요, 만나다 → 만나요।',
    vocabulary: [
      { korean: '커피', romanization: 'keopi', bangla: 'কফি', english: 'coffee' },
      { korean: '영화', romanization: 'yeonghwa', bangla: 'সিনেমা', english: 'movie' },
      { korean: '음악', romanization: 'eumak', bangla: 'গান / সঙ্গীত', english: 'music' },
      { korean: '빵', romanization: 'ppang', bangla: 'রুটি / পাউরুটি', english: 'bread' },
      { korean: '옷', romanization: 'ot', bangla: 'কাপড়', english: 'clothes' },
      { korean: '듣다', romanization: 'deutda', bangla: 'শোনা', english: 'to listen' },
      { korean: '만나다', romanization: 'mannada', bangla: 'দেখা করা', english: 'to meet' },
      { korean: '가다', romanization: 'gada', bangla: 'যাওয়া', english: 'to go' },
      { korean: '사다', romanization: 'sada', bangla: 'কেনা', english: 'to buy' },
      { korean: '보다', romanization: 'boda', bangla: 'দেখা', english: 'to watch / to see' },
    ],
    examples: [
      { korean: '커피를 마셔요.', bangla: 'আমি কফি পান করি।', english: 'I drink coffee.' },
      { korean: '음악을 들어요.', bangla: 'আমি গান শুনি।', english: 'I listen to music.' },
      { korean: '영화를 봐요.', bangla: 'আমি সিনেমা দেখি।', english: 'I watch a movie.' },
      { korean: '빵을 사요.', bangla: 'আমি রুটি কিনি।', english: 'I buy bread.' },
      { korean: '친구를 만나요.', bangla: 'আমি বন্ধুর সাথে দেখা করি।', english: 'I meet a friend.' },
    ],
    realLife: [
      'Ordering at a café: 커피 주세요. (Coffee, please.)',
      'Talking about plans: 오늘 친구를 만나요. (I am meeting a friend today.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '오늘 뭐 해요?', english: 'What are you doing today?' },
      { speaker: 'B', korean: '음악을 들어요. 그리고 친구를 만나요.', english: 'I am listening to music. And I am meeting a friend.' },
    ],
    listeningQuestions: [
      {
        speak: '음악을 들어요.',
        question: 'What does the speaker do?',
        options: ['영화를 봐요 (watch a movie)', '음악을 들어요 (listen to music)', '빵을 사요 (buy bread)', '커피를 마셔요 (drink coffee)'],
        answer: 1,
      },
      {
        speak: '빵을 사요.',
        question: 'What does the speaker buy?',
        options: ['옷 (clothes)', '커피 (coffee)', '빵 (bread)', '영화 (movie)'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Planning a weekend with a friend',
      prompt: 'Say two things you do today, with 를 or 을 after the object.',
    },
    challenge: { prompt: 'Say “I listen to music.”', target: '음악을 들어요' },
    writing: {
      prompt: 'Write “I buy bread.” in Korean.',
      answers: ['빵을 사요'],
      hint: '빵 + 을 + 사요',
    },
    homework: {
      vocabulary: 'Write the 10 words and mark which take 을 and which take 를.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Say 3 sentences about things you do today, each with 을 or 를.',
    },
  },
  {
    day: 19,
    module: 3,
    title: '이에요/예요 (to be)',
    description: 'Say “is” and “is not” with 이에요, 예요 and 아니에요.',
    objectives: [
      'Use 이에요 after a consonant and 예요 after a vowel',
      'Say what something is, and who someone is',
      'Say “is not” with 아니에요',
    ],
    explainEn:
      '이에요 and 예요 mean "is/am/are" in polite speech. Use 이에요 after a consonant and 예요 after a vowel. 연필 (pencil) ends in ㄹ: 연필이에요. 사과 (apple) ends in a vowel: 사과예요. To say "is not", use 아니에요: 학생이 아니에요 (I am not a student). Use 누구예요? to ask "who is it?" and 뭐예요? to ask "what is it?".',
    explainBn:
      '이에요 ও 예요 মানে "হয়/আছে" (ভদ্র রূপ)। ব্যঞ্জনে শেষ হলে 이에요, স্বরে শেষ হলে 예요। 연필 ব্যঞ্জনে (ㄹ) শেষ, তাই 연필이에요। 사과 স্বরে শেষ, তাই 사과예요। "নয়" বলতে 아니에요: 학생이 아니에요 (আমি ছাত্র নই)। "এটি কে?" জিজ্ঞাসা করতে 누구예요?, আর "এটি কী?" জিজ্ঞাসা করতে 뭐예요?।',
    vocabulary: [
      { korean: '이것', romanization: 'igeot', bangla: 'এটা', english: 'this (thing)' },
      { korean: '그것', romanization: 'geugeot', bangla: 'ওটা', english: 'that (near you)' },
      { korean: '저것', romanization: 'jeogeot', bangla: 'সেটা (দূরে)', english: 'that (over there)' },
      { korean: '의사', romanization: 'uisa', bangla: 'ডাক্তার', english: 'doctor' },
      { korean: '선생님', romanization: 'seonsaengnim', bangla: 'শিক্ষক', english: 'teacher' },
      { korean: '연필', romanization: 'yeonpil', bangla: 'পেন্সিল', english: 'pencil' },
      { korean: '가방', romanization: 'gabang', bangla: 'ব্যাগ', english: 'bag' },
      { korean: '친구', romanization: 'chingu', bangla: 'বন্ধু', english: 'friend' },
      { korean: '아니에요', romanization: 'anieyo', bangla: 'না / নয়', english: 'is not / no (it is not)' },
      { korean: '누구예요', romanization: 'nugu yeyo', bangla: 'কে?', english: 'who is it?' },
    ],
    examples: [
      { korean: '이것은 연필이에요.', bangla: 'এটি একটি পেন্সিল।', english: 'This is a pencil.' },
      { korean: '저것은 가방이에요.', bangla: 'ওটি একটি ব্যাগ।', english: 'That (over there) is a bag.' },
      { korean: '그것은 사과예요.', bangla: 'ওটি একটি আপেল।', english: 'That is an apple.' },
      { korean: '저는 의사가 아니에요.', bangla: 'আমি ডাক্তার নই।', english: 'I am not a doctor.' },
      { korean: '제 친구예요.', bangla: 'আমার বন্ধু।', english: 'He/she is my friend.' },
    ],
    realLife: [
      'Pointing at an object: 이것은 뭐예요? (What is this?)',
      'Introducing someone: 이 사람은 제 친구예요. (This person is my friend.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '이것은 뭐예요?', english: 'What is this?' },
      { speaker: 'B', korean: '연필이에요.', english: 'It is a pencil.' },
      { speaker: 'A', korean: '누구예요?', english: 'Who is that?' },
      { speaker: 'B', korean: '제 친구예요. 선생님이 아니에요.', english: 'It is my friend. He/she is not a teacher.' },
    ],
    listeningQuestions: [
      {
        speak: '저것은 가방이에요.',
        question: 'What is that?',
        options: ['연필 (pencil)', '가방 (bag)', '책 (book)', '사과 (apple)'],
        answer: 1,
      },
      {
        speak: '저는 의사가 아니에요.',
        question: 'What does the speaker say?',
        options: ['I am a doctor.', 'I am not a doctor.', 'I am a teacher.', 'I am a student.'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Pointing at things in a classroom',
      prompt: 'Point at two objects and say what they are. Then say one thing you are not.',
    },
    challenge: { prompt: 'Say “This is a pencil.”', target: '이것은 연필이에요' },
    writing: {
      prompt: 'Write “This is a pencil.” in Korean.',
      answers: ['이것은 연필이에요', '이건 연필이에요'],
      hint: '이것은 + 연필 + 이에요',
    },
    homework: {
      vocabulary: 'Write the 10 words and add 이에요 or 예요 after each noun.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and say what each object is.',
      speaking: 'Say 3 sentences using 이에요/예요 and 아니에요, aloud.',
    },
  },
  {
    day: 20,
    module: 3,
    title: '있어요/없어요 (existence and possession)',
    description: 'Say that something exists, that you have something, or that you do not have it.',
    objectives: [
      'Use 있어요 and 없어요 to say what exists or what you have',
      'Use 이 or 가 before 있어요/없어요 (for example 돈이 있어요)',
      'Ask and answer “Do you have a question?”',
    ],
    explainEn:
      'Korean has no separate verb for "to have". Use 있다 (to exist, to have) and 없다 (to not exist, to not have). Say [thing] + 이/가 + 있어요 or 없어요: 돈이 있어요 (I have money / there is money), 시간이 없어요 (I do not have time). Use 이/가 because these are the subject of the sentence. For a yes/no question, raise your voice at the end: 질문 있어요? (Do you have a question?)',
    explainBn:
      'কোরিয়ানে "আছে/থাকা" বোঝাতে আলাদা "আমার আছে" ক্রিয়া নেই। 있다 মানে থাকা/আছে, 없다 মানে নেই। প্যাটার্ন: [জিনিস] + 이/가 + 있어요 বা 없어요: 돈이 있어요 (আমার টাকা আছে), 시간이 없어요 (আমার সময় নেই)। এখানে 이/가 লাগে কারণ জিনিসটি বাক্যের কর্তা। হ্যাঁ/না প্রশ্নে শেষে সুর উপরে তোলেন: 질문 있어요? (আপনার কোনো প্রশ্ন আছে?)।',
    vocabulary: [
      { korean: '있어요', romanization: 'isseoyo', bangla: 'আছে', english: 'there is / I have' },
      { korean: '없어요', romanization: 'eopseoyo', bangla: 'নেই', english: 'there is not / I do not have' },
      { korean: '돈', romanization: 'don', bangla: 'টাকা', english: 'money' },
      { korean: '시간', romanization: 'sigan', bangla: 'সময়', english: 'time' },
      { korean: '질문', romanization: 'jilmun', bangla: 'প্রশ্ন', english: 'question' },
      { korean: '지갑', romanization: 'jigap', bangla: 'মানিব্যাগ', english: 'wallet' },
      { korean: '문제', romanization: 'munje', bangla: 'সমস্যা / প্রশ্ন', english: 'problem' },
      { korean: '자동차', romanization: 'jadongcha', bangla: 'গাড়ি', english: 'car' },
      { korean: '괜찮아요', romanization: 'gwaenchanayo', bangla: 'ঠিক আছে', english: 'it is okay / I am fine' },
      { korean: '바빠요', romanization: 'bappayo', bangla: 'ব্যস্ত আছি', english: 'I am busy' },
    ],
    examples: [
      { korean: '책이 있어요.', bangla: 'একটি বই আছে।', english: 'There is a book. / I have a book.' },
      { korean: '물이 없어요.', bangla: 'পানি নেই।', english: 'There is no water.' },
      { korean: '돈이 있어요.', bangla: 'আমার টাকা আছে।', english: 'I have money.' },
      { korean: '시간이 없어요.', bangla: 'আমার সময় নেই।', english: 'I do not have time.' },
      { korean: '질문이 있어요?', bangla: 'আপনার কি কোনো প্রশ্ন আছে?', english: 'Do you have a question?' },
    ],
    realLife: [
      'Checking if you have something: 지갑이 있어요? (Do you have your wallet?)',
      'Saying you are busy: 지금 바빠요. 내일 괜찮아요. (I am busy now. Tomorrow is fine.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '질문 있어요?', english: 'Do you have a question?' },
      { speaker: 'B', korean: '네, 질문이 있어요. 그런데 지금 시간이 없어요.', english: 'Yes, I have a question. But I do not have time now.' },
      { speaker: 'A', korean: '괜찮아요. 내일 해요.', english: 'It is okay. Let’s do it tomorrow.' },
    ],
    listeningQuestions: [
      {
        speak: '돈이 없어요.',
        question: 'What does the speaker NOT have?',
        options: ['시간 (time)', '돈 (money)', '지갑 (wallet)', '문제 (problem)'],
        answer: 1,
      },
      {
        speak: '질문이 있어요?',
        question: 'What is the speaker asking?',
        options: ['Do you have a question?', 'Do you have money?', 'Do you have time?', 'Are you busy?'],
        answer: 0,
      },
    ],
    roleplay: {
      scenario: 'Asking a classmate for time and questions',
      prompt: 'Ask “Do you have time?” and “Do you have a question?”, then answer with 있어요 or 없어요.',
    },
    challenge: { prompt: 'Say “I have a question.”', target: '질문이 있어요' },
    writing: {
      prompt: 'Write “I have a question.” in Korean.',
      answers: ['질문이 있어요', '저는 질문이 있어요'],
      hint: '질문 + 이 + 있어요',
    },
    homework: {
      vocabulary: 'Write the 10 words and mark which ones take 이 and which take 가.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Ask a partner two questions with 있어요?, and answer each with 있어요 or 없어요.',
    },
  },
  {
    day: 21,
    module: 3,
    title: 'Grammar assessment',
    description: 'Review Days 15–20: word order, the particles, 이에요/예요 and 있어요/없어요.',
    objectives: [
      'Choose 는/은, 이/가 or 을/를 correctly from the last letter of a noun',
      'Build a simple SOV sentence and put the verb last',
      'Use 이에요/예요/아니에요 and 있어요/없어요 in short sentences',
    ],
    explainEn:
      'This is a review lesson for Module 3. Check the rules from the last six lessons. Noun ends in a consonant: use 은, 이, 을, 이에요. Noun ends in a vowel: use 는, 가, 를, 예요. Topic (은/는), subject (이/가), object (을/를). Verb always comes last. Use 있어요/없어요 for "there is / I have" and "there is not / I do not have". A score of 70% or more passes this lesson.',
    explainBn:
      'এটি Module 3-এর রিভিশন পাঠ। শেষ ছয়টি পাঠের নিয়মগুলো মিলিয়ে দেখুন। শব্দ ব্যঞ্জনে শেষ হলে: 은, 이, 을, 이에요। স্বরে শেষ হলে: 는, 가, 를, 예요। বিষয় (은/는), কর্তা (이/가), কর্ম (을/를)। ক্রিয়া সবসময় শেষে। "আছে / নেই" বোঝাতে 있어요/없어요। ৭০% বা তার বেশি স্কোর করলে এই পাঠ পাস।',
    vocabulary: [
      { korean: '저', romanization: 'jeo', bangla: 'আমি', english: 'I (polite, humble)' },
      { korean: '책', romanization: 'chaek', bangla: 'বই', english: 'book' },
      { korean: '학생', romanization: 'haksaeng', bangla: 'ছাত্র', english: 'student' },
      { korean: '밥', romanization: 'bap', bangla: 'ভাত', english: 'cooked rice / meal' },
      { korean: '물', romanization: 'mul', bangla: 'পানি', english: 'water' },
      { korean: '날씨', romanization: 'nalssi', bangla: 'আবহাওয়া', english: 'weather' },
      { korean: '음악', romanization: 'eumak', bangla: 'গান / সঙ্গীত', english: 'music' },
      { korean: '이것', romanization: 'igeot', bangla: 'এটা', english: 'this (thing)' },
      { korean: '질문', romanization: 'jilmun', bangla: 'প্রশ্ন', english: 'question' },
      { korean: '돈', romanization: 'don', bangla: 'টাকা', english: 'money' },
    ],
    examples: [
      { korean: '저는 학생이에요.', bangla: 'আমি ছাত্র।', english: 'I am a student.' },
      { korean: '이것은 책이에요.', bangla: 'এটি একটি বই।', english: 'This is a book.' },
      { korean: '날씨가 좋아요.', bangla: 'আবহাওয়া ভালো।', english: 'The weather is good.' },
      { korean: '저는 음악을 들어요.', bangla: 'আমি গান শুনি।', english: 'I listen to music.' },
      { korean: '돈이 없어요.', bangla: 'আমার টাকা নেই।', english: 'I do not have money.' },
    ],
    realLife: [
      'Checking if someone has a question: 질문 있어요? (Do you have a question?)',
      'Saying what you are doing today: 저는 책을 읽어요. (I am reading a book.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '이것은 뭐예요?', english: 'What is this?' },
      { speaker: 'B', korean: '책이에요. 저는 책을 읽어요.', english: 'It is a book. I read the book.' },
      { speaker: 'A', korean: '시간 있어요?', english: 'Do you have time?' },
      { speaker: 'B', korean: '아니요, 지금 시간이 없어요.', english: 'No, I do not have time now.' },
    ],
    listeningQuestions: [
      {
        speak: '저는 음악을 들어요.',
        question: 'What does the speaker do?',
        options: ['책을 읽어요 (read a book)', '음악을 들어요 (listen to music)', '밥을 먹어요 (eat rice)', '물을 마셔요 (drink water)'],
        answer: 1,
      },
      {
        speak: '돈이 없어요.',
        question: 'What does the speaker say?',
        options: ['I have money.', 'I do not have money.', 'I have time.', 'I am busy.'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Checking a classmate’s book and time',
      prompt: 'Point at an object and say what it is, then ask “Do you have time?” and answer with 있어요 or 없어요.',
    },
    challenge: { prompt: 'Say “I have a question.”', target: '질문이 있어요' },
    writing: {
      prompt: 'Write “This is a book.” in Korean.',
      answers: ['이것은 책이에요', '이건 책이에요'],
      hint: '이것은 + 책 + 이에요 (책 ends in a consonant, so 이에요)',
    },
    homework: {
      vocabulary: 'Write the 10 words and add the correct particle (은/는, 이/가 or 을/를) after each one.',
      reading: 'Read the 5 examples aloud and find the particle in each sentence.',
      listening: 'Listen to the two clips and answer the questions without looking at the text.',
      speaking: 'Say 5 sentences about your day in SOV order, with 이에요/예요 or 있어요/없어요 in at least two of them.',
    },
  },
];
