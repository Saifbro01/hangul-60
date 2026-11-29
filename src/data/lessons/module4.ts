import type { LessonData } from '../../types';

// Module 4 — Everyday Communication (Days 22–28).
// Korean is standard, polite speech (-요 endings). Bangla pronunciation is an approximate guide.

export const MODULE4: LessonData[] = [
  {
    day: 22,
    module: 4,
    title: 'Korean question words',
    description: 'Ask who, what, where, when, why, how and how much.',
    objectives: [
      'Recognise the question words 누구, 뭐, 어디, 언제, 왜, 어떻게, 몇, 얼마, 어느',
      'Ask a question with a question word and answer it',
      'Use 뭐예요? for “what is it?” and 얼마예요? for “how much?”',
    ],
    explainEn:
      'Korean question words are used in the same place as the answer. You do not move them to the front as in English. 이름이 뭐예요? (What is your name?) The answer goes in the same position: 제 이름은 사이프예요. 뭐 is the everyday form of 무엇 (what). 몇 is used before a counter, for example 몇 시 (what time) or 몇 명 (how many people). 얼마 is used for price and amount. 어떻게 지내요? is a common way to ask “How are you?”',
    explainBn:
      'কোরিয়ানে প্রশ্নবোধক শব্দ উত্তরের জায়গাতেই বসে, ইংরেজির মতো শুরুতে সরাতে হয় না। 이름이 뭐예요? (আপনার নাম কী?) উত্তর: 제 이름은 사이프예요। 뭐 হলো 무엇 (কী)-এর দৈনন্দিন রূপ। 몇 বসে কোনো গণনার শব্দের আগে, যেমন 몇 시 (কয়টা) বা 몇 명 (কতজন)। 얼마 দাম বা পরিমাণ জিজ্ঞাসায়। 어떻게 지내요? মানে "কেমন আছেন?"।',
    vocabulary: [
      { korean: '누구', romanization: 'nugu', bangla: 'নুগু', english: 'who' },
      { korean: '뭐', romanization: 'mwo', bangla: 'মো', english: 'what' },
      { korean: '어디', romanization: 'eodi', bangla: 'ওদি', english: 'where' },
      { korean: '언제', romanization: 'eonje', bangla: 'ওনজে', english: 'when' },
      { korean: '왜', romanization: 'wae', bangla: 'ওয়ে', english: 'why' },
      { korean: '어떻게', romanization: 'eotteoke', bangla: 'ওত্তোকে', english: 'how' },
      { korean: '몇', romanization: 'myeot', bangla: 'মিয়োত', english: 'how many / what number' },
      { korean: '얼마', romanization: 'eolma', bangla: 'ওলমা', english: 'how much' },
      { korean: '어느', romanization: 'eoneu', bangla: 'ওনু', english: 'which' },
      { korean: '지내다', romanization: 'jinaeda', bangla: 'জিনেদা', english: 'to get along / to be (doing)' },
    ],
    examples: [
      { korean: '이름이 뭐예요?', bangla: 'আপনার নাম কী?', english: 'What is your name?' },
      { korean: '여기는 어디예요?', bangla: 'এটা কোথায়?', english: 'Where is this place?' },
      { korean: '오늘은 며칠이에요?', bangla: 'আজ কত তারিখ?', english: 'What is the date today?' },
      { korean: '왜 공부해요?', bangla: 'তুমি কেন পড়ছ?', english: 'Why do you study?' },
      { korean: '어떻게 지내요?', bangla: 'আপনি কেমন আছেন?', english: 'How are you?' },
    ],
    realLife: [
      'Asking a price in a shop: 이거 얼마예요? (How much is this?)',
      'Greeting a friend: 어떻게 지내요? (How have you been?)',
    ],
    dialogue: [
      { speaker: 'A', korean: '안녕하세요. 어떻게 지내요?', english: 'Hello. How are you?' },
      { speaker: 'B', korean: '잘 지내요. 그런데 이것은 뭐예요?', english: 'I am doing well. But what is this?' },
      { speaker: 'A', korean: '책이에요. 얼마예요?', english: 'It is a book. How much is it?' },
    ],
    listeningQuestions: [
      {
        speak: '이름이 뭐예요?',
        question: 'What is the speaker asking?',
        options: ['Where is the person from?', 'What is your name?', 'How much is it?', 'When is it?'],
        answer: 1,
      },
      {
        speak: '얼마예요?',
        question: 'What is the speaker asking?',
        options: ['Who?', 'Why?', 'How much?', 'Where?'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Meeting someone at a bookshop',
      prompt: 'Ask their name, ask where they are from, and ask the price of a book.',
    },
    challenge: { prompt: 'Ask “What is your name?”', target: '이름이 뭐예요' },
    writing: {
      prompt: 'Write “What is this?” in Korean.',
      answers: ['이것은 뭐예요', '이건 뭐예요'],
      hint: '이것은 + 뭐예요',
    },
    homework: {
      vocabulary: 'Write the 10 question words and make one question for each.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and choose the question word you heard.',
      speaking: 'Ask a partner 3 questions using 뭐, 어디 and 얼마, and answer each.',
    },
  },
  {
    day: 23,
    module: 4,
    title: 'Introducing yourself and your country',
    description: 'Say your name, age, job, university and hometown.',
    objectives: [
      'Give your name, age and job in polite Korean',
      'Say where you are from using 고향',
      'Give a short introduction of about five sentences',
    ],
    explainEn:
      'For a self-introduction, use 제 (my) before the noun: 제 이름은 ... 입니다/이에요. Ages in Korean use native numbers with 살: 스물두 살 (22 years old). For a job or study, 대학생 means university student. 고향 means hometown, so 제 고향은 방글라데시예요 means “My hometown is Bangladesh.” Remember 은/는 after the topic and 이에요/예요 after the noun, as learned on Days 16 and 19.',
    explainBn:
      'নিজের পরিচয় দিতে 제 (আমার) দিয়ে শুরু করুন: 제 이름은 ... 이에요। বয়স বলতে স্থানীয় সংখ্যা ও 살 লাগে: 스물두 살 (২২ বছর)। 대학생 মানে বিশ্ববিদ্যালয়ের ছাত্র। 고향 মানে নিজের জন্মভূমি বা বাড়ির এলাকা, তাই 제 고향은 방글라데시예요 মানে "আমার বাড়ি বাংলাদেশ"। Day 16 ও 19-এর 은/는 এবং 이에요/예요 এখানেও ব্যবহার হয়।',
    vocabulary: [
      { korean: '이름', romanization: 'ireum', bangla: 'ইরুম', english: 'name' },
      { korean: '나이', romanization: 'nai', bangla: 'নাই', english: 'age' },
      { korean: '직업', romanization: 'jigeop', bangla: 'জিগপ', english: 'job / occupation' },
      { korean: '대학교', romanization: 'daehakgyo', bangla: 'তেহাকগ্যো', english: 'university' },
      { korean: '전공', romanization: 'jeongong', bangla: 'জংগং', english: 'major / field of study' },
      { korean: '살다', romanization: 'salda', bangla: 'সালদা', english: 'to live' },
      { korean: '고향', romanization: 'gohyang', bangla: 'গোহ্যাং', english: 'hometown' },
      { korean: '나라', romanization: 'nara', bangla: 'নারা', english: 'country' },
      { korean: '대학생', romanization: 'daehaksaeng', bangla: 'তেহাকসেং', english: 'university student' },
      { korean: '경제학', romanization: 'gyeongjehak', bangla: 'গ্যংজেহাক', english: 'economics' },
    ],
    examples: [
      { korean: '제 이름은 사이프예요.', bangla: 'আমার নাম সাইফ।', english: 'My name is Saif.' },
      { korean: '스물두 살이에요.', bangla: 'আমার বয়স ২২।', english: 'I am 22 years old.' },
      { korean: '저는 대학생이에요.', bangla: 'আমি একজন বিশ্ববিদ্যালয়ের ছাত্র।', english: 'I am a university student.' },
      { korean: '제 고향은 방글라데시예요.', bangla: 'আমার বাড়ি বাংলাদেশে।', english: 'My hometown is Bangladesh.' },
      { korean: '전공은 경제학이에요.', bangla: 'আমার বিষয় অর্থনীতি।', english: 'My major is economics.' },
    ],
    realLife: [
      'Introducing yourself in a Korean class: 제 이름은 ... 이에요. 만나서 반갑습니다. (My name is ... Nice to meet you.)',
      'Telling someone your hometown: 제 고향은 ... 이에요. (My hometown is ...)',
    ],
    dialogue: [
      { speaker: 'A', korean: '이름이 뭐예요?', english: 'What is your name?' },
      { speaker: 'B', korean: '제 이름은 사이프예요. 저는 대학생이에요.', english: 'My name is Saif. I am a university student.' },
      { speaker: 'A', korean: '어느 나라 사람이에요?', english: 'Which country are you from?' },
      { speaker: 'B', korean: '저는 방글라데시 사람이에요. 제 고향은 다카예요.', english: 'I am Bangladeshi. My hometown is Dhaka.' },
    ],
    listeningQuestions: [
      {
        speak: '스물두 살이에요.',
        question: 'How old is the speaker?',
        options: ['12', '20', '22', '32'],
        answer: 2,
      },
      {
        speak: '전공은 경제학이에요.',
        question: 'What is the speaker’s major?',
        options: ['Medicine', 'Economics', 'Music', 'Computer science'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'First day at a Korean university',
      prompt: 'Introduce yourself: name, age, major and hometown. Then ask your partner the same.',
    },
    challenge: { prompt: 'Say “My hometown is Bangladesh.”', target: '제 고향은 방글라데시예요' },
    writing: {
      prompt: 'Write “I am a university student.” in Korean.',
      answers: ['저는 대학생이에요'],
      hint: '저는 + 대학생 + 이에요',
    },
    homework: {
      vocabulary: 'Write the 10 words and say each one aloud.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and write the answer in Korean or English.',
      speaking: 'Record a 5-sentence self-introduction (name, age, job, major, hometown), aloud.',
    },
  },
  {
    day: 24,
    module: 4,
    title: 'Talking about your family members',
    description: 'Describe the people in your family: parents, siblings, relatives and how many live together.',
    objectives: [
      'Name parents, relatives and cousins',
      'Say how many people are in a household with 명',
      'Say you are the youngest with 막내',
    ],
    explainEn:
      'Day 12 covered the basic family words. This lesson covers the wider family. 부모님 (parents) uses 님 to show respect. 형제 means siblings in general. 삼촌 is an uncle (usually father’s younger brother), 이모 is a mother’s sister, and 고모 is a father’s sister. 사촌 is a cousin. 식구 means members of the household. Count people with 명 and native numbers: 여섯 명 (six people). 두 분 is the respectful count for two people, used for parents.',
    explainBn:
      'Day 12-এ মূল পারিবারিক শব্দ শেখা হয়েছে। এই পাঠে আরও বিস্তৃত আত্মীয়। 부모님 (বাবা-মা) শ্রদ্ধা বোঝাতে 님 যোগ। 형제 মানে ভাই-বোন সাধারণভাবে। 삼촌 হলো চাচা/মামা (সাধারণত বাবার ছোট ভাই), 이모 মায়ের বোন (খালা), 고모 বাবার বোন (ফুফু)। 사촌 হলো চাচাতো/মামাতো ভাই-বোন। 식구 মানে একই বাড়ির সদস্য। মানুষ গোনায় 명 ও স্থানীয় সংখ্যা: 여섯 명 (ছয়জন)। বাবা-মা দুজনের জন্য সম্মানজনক গণনা 두 분।',
    vocabulary: [
      { korean: '부모님', romanization: 'bumonim', bangla: 'বুমনিম', english: 'parents' },
      { korean: '형제', romanization: 'hyeongje', bangla: 'হিয়ংজে', english: 'siblings (brothers and sisters)' },
      { korean: '친척', romanization: 'chincheok', bangla: 'চিনচিওক', english: 'relatives' },
      { korean: '삼촌', romanization: 'samchon', bangla: 'সামচন', english: 'uncle (father’s younger brother)' },
      { korean: '이모', romanization: 'imo', bangla: 'ইমো', english: 'aunt (mother’s sister)' },
      { korean: '고모', romanization: 'gomo', bangla: 'গোমো', english: 'aunt (father’s sister)' },
      { korean: '사촌', romanization: 'sachon', bangla: 'সাচন', english: 'cousin' },
      { korean: '막내', romanization: 'maknae', bangla: 'মাকনে', english: 'youngest child' },
      { korean: '식구', romanization: 'sikgu', bangla: 'শিকগু', english: 'household member' },
      { korean: '같이', romanization: 'gachi', bangla: 'গাচি', english: 'together' },
    ],
    examples: [
      { korean: '부모님은 두 분이에요.', bangla: 'বাবা-মা দুজন।', english: 'My parents are two people.' },
      { korean: '저는 막내예요.', bangla: 'আমি সবার ছোট।', english: 'I am the youngest.' },
      { korean: '사촌이 세 명 있어요.', bangla: 'আমার তিনজন চাচাতো/মামাতো ভাই-বোন আছে।', english: 'I have three cousins.' },
      { korean: '우리 식구는 여섯 명이에요.', bangla: 'আমাদের বাড়িতে ছয়জন।', english: 'There are six people in our household.' },
      { korean: '가족은 같이 살아요?', bangla: 'পরিবার কি একসাথে থাকে?', english: 'Does your family live together?' },
    ],
    realLife: [
      'Answering “Do you have siblings?”: 네, 형이 한 명 있어요. (Yes, I have one older brother.)',
      'Explaining a family visit: 이모가 우리 집에 와요. (My aunt comes to our house.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '가족이 몇 명이에요?', english: 'How many people are in your family?' },
      { speaker: 'B', korean: '우리 식구는 다섯 명이에요. 부모님, 형제 두 명, 그리고 저예요.', english: 'Our household has five people: parents, two siblings, and me.' },
      { speaker: 'A', korean: '사촌이 있어요?', english: 'Do you have cousins?' },
      { speaker: 'B', korean: '네, 사촌이 세 명 있어요.', english: 'Yes, I have three cousins.' },
    ],
    listeningQuestions: [
      {
        speak: '저는 막내예요.',
        question: 'What is the speaker’s position in the family?',
        options: ['Eldest child', 'Youngest child', 'Only child', 'Middle child'],
        answer: 1,
      },
      {
        speak: '우리 식구는 여섯 명이에요.',
        question: 'How many people are in the household?',
        options: ['4', '5', '6', '7'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Describing your family to a new friend',
      prompt: 'Say how many people are in your household and name two relatives.',
    },
    challenge: { prompt: 'Say “I have three cousins.”', target: '사촌이 세 명 있어요' },
    writing: {
      prompt: 'Write “I am the youngest.” in Korean.',
      answers: ['저는 막내예요'],
      hint: '저는 + 막내 + 예요',
    },
    homework: {
      vocabulary: 'Write the 10 words and mark which are family on the mother’s side and which on the father’s side.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Describe 3 relatives in Korean, each in one sentence.',
    },
  },
  {
    day: 25,
    module: 4,
    title: 'Food and drinks',
    description: 'Order food and drinks, and describe how things taste.',
    objectives: [
      'Name common foods and drinks',
      'Describe taste with 맵다 (spicy) and 달다 (sweet)',
      'Order politely with 주세요',
    ],
    explainEn:
      'Foods are nouns, so use 은/는 for the topic and 이/가 or 을/를 for the object as usual. Adjectives for taste change form in polite speech: 맵다 (spicy) becomes 매워요, and 달다 (sweet) becomes 달아요. To order, say the item followed by 주세요: 물 주세요 (Water, please). 음식 is the general word for food.',
    explainBn:
      'খাবারের নাম বিশেষ্য, তাই আগের মতো 은/는 (বিষয়) ও 이/가 বা 을/를 (কর্ম) ব্যবহার হয়। স্বাদ বোঝাতে বিশেষণ ভদ্র রূপে বদলায়: 맵다 (ঝাল) হয় 매워요, 달다 (মিষ্টি) হয় 달아요। অর্ডার দিতে বস্তুর নামের পর 주세요: 물 주세요 (পানি দিন)। 음식 মানে সাধারণভাবে খাবার।',
    vocabulary: [
      { korean: '음식', romanization: 'eumsik', bangla: 'উমশিক', english: 'food' },
      { korean: '국', romanization: 'guk', bangla: 'গুক', english: 'soup' },
      { korean: '고기', romanization: 'gogi', bangla: 'গোগি', english: 'meat' },
      { korean: '생선', romanization: 'saengseon', bangla: 'সেংসন', english: 'fish' },
      { korean: '야채', romanization: 'yachae', bangla: 'ইয়াচে', english: 'vegetables' },
      { korean: '과일', romanization: 'gwail', bangla: 'গুয়াইল', english: 'fruit' },
      { korean: '차', romanization: 'cha', bangla: 'চা', english: 'tea' },
      { korean: '주스', romanization: 'juseu', bangla: 'জুসু', english: 'juice' },
      { korean: '맵다', romanization: 'maepda', bangla: 'মেপদা', english: 'spicy' },
      { korean: '달다', romanization: 'dalda', bangla: 'দালদা', english: 'sweet' },
    ],
    examples: [
      { korean: '음식이 매워요.', bangla: 'খাবারটি ঝাল।', english: 'The food is spicy.' },
      { korean: '과일이 달아요.', bangla: 'ফলটি মিষ্টি।', english: 'The fruit is sweet.' },
      { korean: '차를 마셔요.', bangla: 'আমি চা খাই।', english: 'I drink tea.' },
      { korean: '고기를 먹어요?', bangla: 'আপনি কি মাংস খান?', english: 'Do you eat meat?' },
      { korean: '주스 주세요.', bangla: 'একটু জুস দিন।', english: 'Juice, please.' },
    ],
    realLife: [
      'Ordering in a restaurant: 물 주세요. (Water, please.)',
      'Asking about food: 이 음식이 안 매워요? (Is this food not spicy?) — 안 means “not”.',
    ],
    dialogue: [
      { speaker: 'A', korean: '뭐 먹어요?', english: 'What are you eating?' },
      { speaker: 'B', korean: '생선을 먹어요. 그리고 국도 있어요.', english: 'I am eating fish. And there is soup too.' },
      { speaker: 'A', korean: '음식이 맛있어요?', english: 'Is the food delicious?' },
      { speaker: 'B', korean: '네, 맛있어요. 조금 매워요.', english: 'Yes, it is delicious. It is a bit spicy.' },
    ],
    listeningQuestions: [
      {
        speak: '과일이 달아요.',
        question: 'How is the fruit?',
        options: ['Spicy', 'Sweet', 'Cold', 'Salty'],
        answer: 1,
      },
      {
        speak: '차 주세요.',
        question: 'What does the speaker order?',
        options: ['Juice', 'Soup', 'Tea', 'Water'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Ordering lunch at a Korean restaurant',
      prompt: 'Ask what the food is, say it is spicy, and order a drink with 주세요.',
    },
    challenge: { prompt: 'Say “Water, please.”', target: '물 주세요' },
    writing: {
      prompt: 'Write “The food is spicy.” in Korean.',
      answers: ['음식이 매워요'],
      hint: '음식 + 이 + 매워요',
    },
    homework: {
      vocabulary: 'Write the 10 words and say which ones you like.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and choose the answer.',
      speaking: 'Order 2 items at a café, using 주세요, aloud.',
    },
  },
  {
    day: 26,
    module: 4,
    title: 'Shopping and asking prices',
    description: 'Ask the price, say something is expensive, and pay or ask for a receipt.',
    objectives: [
      'Ask “How much is this?” and understand the answer',
      'Say a price is expensive or cheap',
      'Ask for a size, a receipt, or whether a card is accepted',
    ],
    explainEn:
      '얼마예요? asks for a price. 비싸요 means expensive and 싸요 means cheap. 돼요 means “is okay / can be” and is used in 카드 돼요? (Do you accept card?). 주세요 asks for something to be given. 있어요? asks whether something is available, for example 사이즈가 있어요? (Do you have this size?).',
    explainBn:
      '얼마예요? মানে দাম কত। 비싸요 মানে দামি, 싸요 মানে সস্তা। 돼요 মানে "চলবে/হবে", যেমন 카드 돼요? (কার্ড চলবে?)। 주세요 দিয়ে কিছু চাওয়া হয়। 있어요? দিয়ে জিজ্ঞাসা করা হয় কিছু পাওয়া যাবে কিনা, যেমন 사이즈가 있어요? (এই সাইজ আছে?)।',
    vocabulary: [
      { korean: '가격', romanization: 'gagyeok', bangla: 'গাগ্যক', english: 'price' },
      { korean: '얼마', romanization: 'eolma', bangla: 'ওলমা', english: 'how much' },
      { korean: '비싸다', romanization: 'bissada', bangla: 'বিসসাদা', english: 'expensive' },
      { korean: '싸다', romanization: 'ssada', bangla: 'সসাদা', english: 'cheap' },
      { korean: '카드', romanization: 'kadeu', bangla: 'কাদু', english: 'card' },
      { korean: '현금', romanization: 'hyeongeum', bangla: 'হিয়ংগুম', english: 'cash' },
      { korean: '영수증', romanization: 'yeongsujeung', bangla: 'ইয়ংসুজুং', english: 'receipt' },
      { korean: '사이즈', romanization: 'saijeu', bangla: 'সাইজু', english: 'size' },
      { korean: '사다', romanization: 'sada', bangla: 'সাদা', english: 'to buy' },
      { korean: '주세요', romanization: 'juseyo', bangla: 'জুসেইয়ো', english: 'please give me' },
    ],
    examples: [
      { korean: '이거 얼마예요?', bangla: 'এটার দাম কত?', english: 'How much is this?' },
      { korean: '너무 비싸요.', bangla: 'খুব দামি।', english: 'It is too expensive.' },
      { korean: '가격이 싸요.', bangla: 'দাম সস্তা।', english: 'The price is cheap.' },
      { korean: '카드 돼요?', bangla: 'কার্ড চলবে?', english: 'Do you accept card?' },
      { korean: '영수증 주세요.', bangla: 'একটা রসিদ দিন।', english: 'Receipt, please.' },
    ],
    realLife: [
      'Asking for a size: 사이즈가 있어요? (Do you have this size?)',
      'Paying: 현금 돼요? (Is cash okay?)',
    ],
    dialogue: [
      { speaker: 'A', korean: '이거 얼마예요?', english: 'How much is this?' },
      { speaker: 'B', korean: '만 원이에요.', english: 'It is 10,000 won.' },
      { speaker: 'A', korean: '좀 비싸요. 카드 돼요?', english: 'It is a bit expensive. Do you accept card?' },
      { speaker: 'B', korean: '네, 돼요. 영수증 드릴게요.', english: 'Yes, you can. I will give you the receipt.' },
    ],
    listeningQuestions: [
      {
        speak: '너무 비싸요.',
        question: 'What does the speaker say?',
        options: ['It is cheap.', 'It is too expensive.', 'It is spicy.', 'It is sweet.'],
        answer: 1,
      },
      {
        speak: '사이즈가 있어요?',
        question: 'What does the speaker ask?',
        options: ['What is the price?', 'Do you have this size?', 'Do you accept card?', 'Where is the shop?'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Buying a shirt at a shop',
      prompt: 'Ask the price, say it is expensive, ask whether the card is accepted, and ask for a receipt.',
    },
    challenge: { prompt: 'Say “How much is this?”', target: '이거 얼마예요' },
    writing: {
      prompt: 'Write “The receipt, please.” in Korean.',
      answers: ['영수증 주세요'],
      hint: '영수증 + 주세요',
    },
    homework: {
      vocabulary: 'Write the 10 words and make one shopping sentence for each.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Practise a shop role-play with a partner: ask price, size and card.',
    },
  },
  {
    day: 27,
    module: 4,
    title: 'Places and directions',
    description: 'Ask where something is, and understand simple directions.',
    objectives: [
      'Ask “Where is …?” with 어디',
      'Say where something is with 에 (for example 저기에 있어요)',
      'Understand left (왼쪽) and right (오른쪽)',
    ],
    explainEn:
      'Use 에 after a place to say where something is: 은행은 저기에 있어요 (The bank is over there). 에 is the location particle, used with 있어요. To ask where something is, use 어디예요?: 화장실이 어디예요? (Where is the toilet?) 여기 means here, 저기 means over there. 왼쪽 is left and 오른쪽 is right.',
    explainBn:
      'কোনো জায়গায় কিছু কোথায় আছে বোঝাতে জায়গার নামের পর 에 বসে: 은행은 저기에 있어요 (ব্যাংকটা ওখানে আছে)। 있어요 এর সাথে 에 ব্যবহার হয়। কোথায় জিজ্ঞাসা করতে 어디예요?: 화장실이 어디예요? (টয়লেট কোথায়?)। 여기 মানে এখানে, 저기 মানে ওখানে। 왼쪽 বাম, 오른쪽 ডান।',
    vocabulary: [
      { korean: '여기', romanization: 'yeogi', bangla: 'ইয়োগি', english: 'here' },
      { korean: '저기', romanization: 'jeogi', bangla: 'জোগি', english: 'over there' },
      { korean: '어디', romanization: 'eodi', bangla: 'ওদি', english: 'where' },
      { korean: '은행', romanization: 'eunhaeng', bangla: 'উনহেং', english: 'bank' },
      { korean: '역', romanization: 'yeok', bangla: 'ইয়ক', english: 'station' },
      { korean: '식당', romanization: 'sikdang', bangla: 'শিকদাং', english: 'restaurant' },
      { korean: '도서관', romanization: 'doseogwan', bangla: 'দোসোগুয়ান', english: 'library' },
      { korean: '화장실', romanization: 'hwajangsil', bangla: 'হোয়াজাংসিল', english: 'toilet / restroom' },
      { korean: '오른쪽', romanization: 'oreunjjok', bangla: 'ওরুনচ্চক', english: 'right side' },
      { korean: '왼쪽', romanization: 'oenjjok', bangla: 'ওয়েনচ্চক', english: 'left side' },
    ],
    examples: [
      { korean: '은행은 저기에 있어요.', bangla: 'ব্যাংকটা ওখানে আছে।', english: 'The bank is over there.' },
      { korean: '화장실이 어디예요?', bangla: 'টয়লেট কোথায়?', english: 'Where is the toilet?' },
      { korean: '식당은 오른쪽에 있어요.', bangla: 'রেস্টুরেন্টটা ডান দিকে।', english: 'The restaurant is on the right.' },
      { korean: '역은 왼쪽에 있어요.', bangla: 'স্টেশনটা বাম দিকে।', english: 'The station is on the left.' },
      { korean: '도서관이 여기에 있어요?', bangla: 'লাইব্রেরি কি এখানে আছে?', english: 'Is the library here?' },
    ],
    realLife: [
      'Asking a stranger on the street: 실례합니다. 은행이 어디예요? (Excuse me, where is the bank?)',
      'Replying to directions: 저기 왼쪽에 있어요. (It is over there on the left.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '실례합니다. 식당이 어디예요?', english: 'Excuse me, where is the restaurant?' },
      { speaker: 'B', korean: '저기 오른쪽에 있어요.', english: 'It is over there on the right.' },
      { speaker: 'A', korean: '감사합니다!', english: 'Thank you!' },
    ],
    listeningQuestions: [
      {
        speak: '역은 왼쪽에 있어요.',
        question: 'Where is the station?',
        options: ['On the right', 'On the left', 'Here', 'Over there'],
        answer: 1,
      },
      {
        speak: '화장실이 어디예요?',
        question: 'What is the speaker asking?',
        options: ['Where is the bank?', 'Where is the toilet?', 'Where is the library?', 'Where is the station?'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Asking a passer-by for directions in Seoul',
      prompt: 'Ask where the toilet is, then ask where the bank is, and answer with left or right.',
    },
    challenge: { prompt: 'Say “The bank is over there.”', target: '은행은 저기에 있어요' },
    writing: {
      prompt: 'Write “The library is here.” in Korean.',
      answers: ['도서관은 여기에 있어요'],
      hint: '도서관 + 은 + 여기에 있어요',
    },
    homework: {
      vocabulary: 'Write the 10 words and draw a small map with them.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and say where each place is.',
      speaking: 'Ask 2 directions and answer 2, aloud.',
    },
  },
  {
    day: 28,
    module: 4,
    title: 'Everyday conversation assessment',
    description: 'Review Days 22–27 in one everyday conversation.',
    objectives: [
      'Use question words, introductions, food, shopping and directions in short exchanges',
      'Hold a 5-line everyday conversation without notes',
    ],
    explainEn:
      'This is a review lesson for Module 4. The words below come from Days 22–27. Practise the full conversation: greet, introduce yourself, order food, ask a price, and ask for directions. A score of 70% or more passes this lesson.',
    explainBn:
      'এটি Module 4-এর রিভিশন পাঠ। নিচের শব্দগুলো Day 22–27 থেকে। পুরো কথোপকথন অনুশীলন করুন: শুভেচ্ছা, নিজের পরিচয়, খাবার অর্ডার, দাম জিজ্ঞাসা, আর রাস্তা জিজ্ঞাসা। ৭০% বা তার বেশি স্কোর করলে এই পাঠ পাস।',
    vocabulary: [
      { korean: '뭐', romanization: 'mwo', bangla: 'মো', english: 'what' },
      { korean: '이름', romanization: 'ireum', bangla: 'ইরুম', english: 'name' },
      { korean: '고향', romanization: 'gohyang', bangla: 'গোহ্যাং', english: 'hometown' },
      { korean: '음식', romanization: 'eumsik', bangla: 'উমশিক', english: 'food' },
      { korean: '물', romanization: 'mul', bangla: 'মুল', english: 'water' },
      { korean: '얼마', romanization: 'eolma', bangla: 'ওলমা', english: 'how much' },
      { korean: '비싸다', romanization: 'bissada', bangla: 'বিসসাদা', english: 'expensive' },
      { korean: '영수증', romanization: 'yeongsujeung', bangla: 'ইয়ংসুজুং', english: 'receipt' },
      { korean: '화장실', romanization: 'hwajangsil', bangla: 'হোয়াজাংসিল', english: 'toilet' },
      { korean: '오른쪽', romanization: 'oreunjjok', bangla: 'ওরুনচ্চক', english: 'right side' },
    ],
    examples: [
      { korean: '제 고향은 방글라데시예요.', bangla: 'আমার বাড়ি বাংলাদেশে।', english: 'My hometown is Bangladesh.' },
      { korean: '물 주세요.', bangla: 'পানি দিন।', english: 'Water, please.' },
      { korean: '얼마예요?', bangla: 'দাম কত?', english: 'How much is it?' },
    ],
    dialogue: [
      { speaker: 'A', korean: '안녕하세요. 이름이 뭐예요?', english: 'Hello. What is your name?' },
      { speaker: 'B', korean: '제 이름은 사이프예요. 고향은 방글라데시예요.', english: 'My name is Saif. My hometown is Bangladesh.' },
      { speaker: 'A', korean: '식당이 어디예요?', english: 'Where is the restaurant?' },
      { speaker: 'B', korean: '저기 오른쪽에 있어요.', english: 'It is over there on the right.' },
    ],
    listeningQuestions: [
      {
        speak: '영수증 주세요.',
        question: 'What does the speaker ask for?',
        options: ['Receipt', 'Water', 'Map', 'Menu'],
        answer: 0,
      },
    ],
    roleplay: {
      scenario: 'A full everyday conversation with a Korean friend',
      prompt: 'Greet, introduce yourself, ask where the toilet is, order water, and ask the price of a snack.',
    },
    challenge: { prompt: 'Say “My hometown is Bangladesh.”', target: '제 고향은 방글라데시예요' },
    writing: {
      prompt: 'Write “Where is the toilet?” in Korean.',
      answers: ['화장실이 어디예요'],
      hint: '화장실 + 이 + 어디예요',
    },
    homework: {
      vocabulary: 'Revise all words from Days 22–27. Use the revision list for any you missed.',
      reading: 'Read the examples aloud and translate them into Bangla.',
      listening: 'Listen to the clip and answer without looking.',
      speaking: 'Hold a 5-line conversation with a partner, aloud.',
    },
  },
];
