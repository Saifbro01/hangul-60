import type { LessonData } from '../../types';

// Module 6 — Real Life in Korea (Days 36–42).
// Practical situations: transport, food, cafés, health, post office, and asking for help.
// Korean is standard, polite speech. Bangla pronunciation is an approximate guide.

export const MODULE6: LessonData[] = [
  {
    day: 36,
    module: 6,
    title: 'Getting around: transport',
    description: 'Take the subway or bus, and say where you are going and where to get off.',
    objectives: [
      'Name common transport: 지하철, 버스, 택시',
      'Use 타다 (to get on) and 내리다 (to get off)',
      'Ask where something is with 어디예요?',
    ],
    explainEn:
      'Use 을/를 with the vehicle you take: 지하철을 타요 (I take the subway), 버스를 타요 (I take the bus). For getting off, use 에서 with the place and 내려요: 역에서 내려요 (I get off at the station). To ask where a place is, say 어디예요? (Where is it?) or 역이 어디예요? (Where is the station?). Use the places you learned in Days 25 and 26.',
    explainBn:
      'যে যানবাহনে ওঠেন তার সাথে 을/를 বসে: 지하철을 타요 (আমি মেট্রোতে উঠি), 버스를 타요 (আমি বাসে উঠি)। নামার জন্য জায়গার সাথে 에서 বসে এবং 내려요 আসে: 역에서 내려요 (আমি স্টেশনে নামি)। কোথায় আছে জিজ্ঞেস করতে বলুন 어디예요? (কোথায়?) বা 역이 어디예요? (স্টেশন কোথায়?)।',
    vocabulary: [
      { korean: '지하철', romanization: 'jihacheol', bangla: 'জিহাচেওল', english: 'subway' },
      { korean: '버스', romanization: 'beoseu', bangla: 'বোস্যু', english: 'bus' },
      { korean: '택시', romanization: 'taeksi', bangla: 'তেকসি', english: 'taxi' },
      { korean: '타다', romanization: 'tada', bangla: 'তাদা', english: 'to get on / to ride' },
      { korean: '내리다', romanization: 'naerida', bangla: 'নেরিদা', english: 'to get off' },
      { korean: '역', romanization: 'yeok', bangla: 'ইয়োক', english: 'station' },
      { korean: '어디', romanization: 'eodi', bangla: 'ওদি', english: 'where' },
      { korean: '출구', romanization: 'chulgu', bangla: 'চুলগু', english: 'exit' },
      { korean: '환승', romanization: 'hwanseung', bangla: 'হোয়ানসিউং', english: 'transfer' },
      { korean: '가까워요', romanization: 'gakkawoyo', bangla: 'গাক্কাওয়োইও', english: 'it is near' },
    ],
    examples: [
      { korean: '지하철을 타요.', bangla: 'আমি মেট্রোতে উঠি।', english: 'I take the subway.' },
      { korean: '버스를 타요.', bangla: 'আমি বাসে উঠি।', english: 'I take the bus.' },
      { korean: '역에서 내려요.', bangla: 'আমি স্টেশনে নামি।', english: 'I get off at the station.' },
      { korean: '역이 어디예요?', bangla: 'স্টেশন কোথায়?', english: 'Where is the station?' },
      { korean: '출구는 어디예요?', bangla: 'বের হওয়ার পথ কোথায়?', english: 'Where is the exit?' },
    ],
    realLife: [
      'Asking for directions at a station: 출구는 어디예요? (Where is the exit?)',
      'Telling a taxi driver where to go: 여기에서 내려 주세요. (Please let me off here.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '역이 어디예요?', english: 'Where is the station?' },
      { speaker: 'B', korean: '저기예요. 지하철을 타요?', english: 'It is over there. Are you taking the subway?' },
      { speaker: 'A', korean: '네, 지하철을 타요. 어디에서 내려요?', english: 'Yes, I am taking the subway. Where do I get off?' },
      { speaker: 'B', korean: '시청역에서 내리세요.', english: 'Get off at City Hall station.' },
    ],
    listeningQuestions: [
      {
        speak: '지하철을 타요.',
        question: 'What does the speaker take?',
        options: ['Bus', 'Taxi', 'Subway', 'Plane'],
        answer: 2,
      },
      {
        speak: '역에서 내려요.',
        question: 'What does the speaker do at the station?',
        options: ['Gets on', 'Gets off', 'Buys food', 'Waits'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Asking a stranger for directions at a Seoul station',
      prompt: 'Ask where the station and the exit are, then say which station you will get off at.',
    },
    challenge: { prompt: 'Say “Where is the station?”', target: '역이 어디예요' },
    writing: {
      prompt: 'Write “I take the bus.” in Korean.',
      answers: ['버스를 타요', '저는 버스를 타요'],
      hint: '버스 + 를 + 타요',
    },
    homework: {
      vocabulary: 'Write each transport word with a sentence using 타다 or 내리다.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Practise asking for the station and the exit, aloud, three times.',
    },
  },
  {
    day: 37,
    module: 6,
    title: 'Ordering food at a restaurant',
    description: 'Order a meal, ask for the menu, and say what you like.',
    objectives: [
      'Ask for something politely with 주세요',
      'Ask for the menu with 메뉴 좀 주세요',
      'Say what tastes good with 맛있어요 and what does not with 맛없어요',
    ],
    explainEn:
      'To ask for something politely, put 주세요 (please give me) after the noun: 물 주세요 (Water, please), 메뉴 주세요 (The menu, please). Add 좀 to sound softer: 메뉴 좀 주세요. Use 이거 (this) and 저거 (that) when you point at food: 이거 주세요 (This one, please). To say the food tastes good, say 맛있어요. To say you want to eat here or take it away, say 여기에서 먹을 거예요 (I will eat here) or 포장해 주세요 (Please pack it to go).',
    explainBn:
      'কোনো কিছু ভদ্রভাবে চাইতে বিশেষ্যের পরে 주세요 বসে (দিন বা দেন): 물 주세요 (পানি দিন), 메뉴 주세요 (মেনু দিন)। একটু নরম করতে 좀 যোগ করুন: 메뉴 좀 주세요। খাবার দেখিয়ে বলতে 이거 (এটা) বা 저거 (ওটা): 이거 주세요 (এটা দিন)। খাবার ভালো লাগলে বলুন 맛있어요। এখানে খাব বলতে 여기에서 먹을 거예요, নিয়ে যাব বলতে 포장해 주세요।',
    vocabulary: [
      { korean: '메뉴', romanization: 'menyu', bangla: 'মেনিউ', english: 'menu' },
      { korean: '주세요', romanization: 'juseyo', bangla: 'জুসেইয়ো', english: 'please give me' },
      { korean: '이거', romanization: 'igeo', bangla: 'ইগো', english: 'this one' },
      { korean: '저거', romanization: 'jeogeo', bangla: 'জেগো', english: 'that one' },
      { korean: '물', romanization: 'mul', bangla: 'মুল', english: 'water' },
      { korean: '밥', romanization: 'bap', bangla: 'বাপ', english: 'rice / meal' },
      { korean: '맛있어요', romanization: 'masisseoyo', bangla: 'মাশিসসোইও', english: 'it is delicious' },
      { korean: '맛없어요', romanization: 'maseopseoyo', bangla: 'মাশোপসোইও', english: 'it is not tasty' },
      { korean: '포장', romanization: 'pojang', bangla: 'পোজাং', english: 'takeaway' },
      { korean: '여기', romanization: 'yeogi', bangla: 'ইয়োগি', english: 'here' },
    ],
    examples: [
      { korean: '메뉴 좀 주세요.', bangla: 'একটু মেনু দিন।', english: 'Please give me the menu.' },
      { korean: '물 주세요.', bangla: 'পানি দিন।', english: 'Water, please.' },
      { korean: '이거 주세요.', bangla: 'এটা দিন।', english: 'This one, please.' },
      { korean: '음식이 맛있어요.', bangla: 'খাবারটা মজার।', english: 'The food is delicious.' },
      { korean: '여기에서 먹을 거예요.', bangla: 'এখানে খাব।', english: 'I will eat here.' },
    ],
    realLife: [
      'Ordering at a restaurant: 이거 하나 주세요. (One of this, please.)',
      'Asking for takeaway: 포장해 주세요. (Please pack it to go.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '어서 오세요! 뭐 드릴까요?', english: 'Welcome! What would you like?' },
      { speaker: 'B', korean: '메뉴 좀 주세요.', english: 'Please give me the menu.' },
      { speaker: 'A', korean: '여기 있어요.', english: 'Here it is.' },
      { speaker: 'B', korean: '이거 주세요. 그리고 물도 주세요.', english: 'This one, please. And water too, please.' },
    ],
    listeningQuestions: [
      {
        speak: '메뉴 좀 주세요.',
        question: 'What does the speaker ask for?',
        options: ['The bill', 'The menu', 'The door', 'The toilet'],
        answer: 1,
      },
      {
        speak: '음식이 맛있어요.',
        question: 'How is the food?',
        options: ['Cold', 'Expensive', 'Delicious', 'Empty'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Ordering lunch at a small Korean restaurant',
      prompt: 'Ask for the menu, point at one dish with 이거 주세요, and ask for water.',
    },
    challenge: { prompt: 'Say “Water, please.”', target: '물 주세요' },
    writing: {
      prompt: 'Write “Please give me the menu.” in Korean.',
      answers: ['메뉴 주세요', '메뉴 좀 주세요'],
      hint: '메뉴 + 주세요',
    },
    homework: {
      vocabulary: 'Write each food word with 주세요 in a sentence.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Act out ordering a meal with a partner, aloud, using 주세요.',
    },
  },
  {
    day: 38,
    module: 6,
    title: 'In a café',
    description: 'Order a drink, choose hot or iced, and ask to eat here or take away.',
    objectives: [
      'Order a drink with a count and 주세요',
      'Choose hot (따뜻한) or iced (아이스)',
      'Say whether you eat here or take away',
    ],
    explainEn:
      'Count drinks with 한 잔 (one cup), 두 잔 (two cups), and say the drink before 주세요: 아메리카노 한 잔 주세요 (One americano, please). Add 아이스 for iced or 따뜻한 for hot: 아이스 라떼 한 잔 주세요 (One iced latte, please). The café may ask 여기에서 드세요? (Will you eat here?) or 가져가세요? (To take away?). Reply with 여기에서 먹을게요 (I will eat here) or 가져갈게요 (I will take it away).',
    explainBn:
      'পানীয় গোনার জন্য 한 잔 (এক কাপ), 두 잔 (দুই কাপ) বসে, আর পানীয়র নামের পরে 주세요: 아메리카노 한 잔 주세요 (এক কাপ আমেরিকানো দিন)। ঠান্ডা হলে 아이스, গরম হলে 따뜻한 যোগ করুন: 아이스 라떼 한 잔 주세요 (এক কাপ আইসড ল্যাটে দিন)। দোকানি জিজ্ঞেস করলে 여기에서 먹을게요 (এখানে খাব) বা 가져갈게요 (নিয়ে যাব) বলুন।',
    vocabulary: [
      { korean: '커피', romanization: 'keopi', bangla: 'কোপি', english: 'coffee' },
      { korean: '아메리카노', romanization: 'amerikano', bangla: 'আমেরিকানো', english: 'americano' },
      { korean: '라떼', romanization: 'latte', bangla: 'ল্যাতে', english: 'latte' },
      { korean: '아이스', romanization: 'aiseu', bangla: 'আইসু', english: 'iced' },
      { korean: '따뜻한', romanization: 'ttatteutan', bangla: 'তাত্তুতান', english: 'hot / warm' },
      { korean: '한 잔', romanization: 'han jan', bangla: 'হান জান', english: 'one cup' },
      { korean: '두 잔', romanization: 'du jan', bangla: 'দু জান', english: 'two cups' },
      { korean: '여기에서', romanization: 'yeogieseo', bangla: 'ইয়োগিয়েসো', english: 'here (to eat)' },
      { korean: '가져가다', romanization: 'gajeogada', bangla: 'গাজোগাদা', english: 'to take away' },
      { korean: '차', romanization: 'cha', bangla: 'চা', english: 'tea' },
    ],
    examples: [
      { korean: '아메리카노 한 잔 주세요.', bangla: 'এক কাপ আমেরিকানো দিন।', english: 'One americano, please.' },
      { korean: '아이스 라떼 두 잔 주세요.', bangla: 'দুই কাপ আইসড ল্যাটে দিন।', english: 'Two iced lattes, please.' },
      { korean: '따뜻한 차 한 잔 주세요.', bangla: 'এক কাপ গরম চা দিন।', english: 'One hot tea, please.' },
      { korean: '여기에서 먹을게요.', bangla: 'এখানে খাব।', english: 'I will eat here.' },
      { korean: '가져갈게요.', bangla: 'নিয়ে যাব।', english: 'I will take it away.' },
    ],
    realLife: [
      'Ordering in a café: 아이스 아메리카노 한 잔 주세요. (One iced americano, please.)',
      'Answering the staff: 가져갈게요. (I will take it away.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '뭐 드릴까요?', english: 'What would you like?' },
      { speaker: 'B', korean: '아이스 아메리카노 한 잔 주세요.', english: 'One iced americano, please.' },
      { speaker: 'A', korean: '여기에서 드세요, 아니면 가져가세요?', english: 'Will you eat here, or take it away?' },
      { speaker: 'B', korean: '가져갈게요.', english: 'I will take it away.' },
    ],
    listeningQuestions: [
      {
        speak: '아이스 라떼 두 잔 주세요.',
        question: 'How many drinks does the speaker order?',
        options: ['One', 'Two', 'Three', 'Four'],
        answer: 1,
      },
      {
        speak: '가져갈게요.',
        question: 'What does the speaker want?',
        options: ['To eat here', 'To take it away', 'To pay later', 'To sit down'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Ordering a drink at a café in Seoul',
      prompt: 'Order one hot drink and one iced drink, then say you will take them away.',
    },
    challenge: { prompt: 'Say “One iced tea, please.”', target: '아이스 차 한 잔 주세요' },
    writing: {
      prompt: 'Write “Two americanos, please.” in Korean.',
      answers: ['아메리카노 두 잔 주세요', '아메리카노 두 잔 주세요'],
      hint: '아메리카노 + 두 잔 + 주세요',
    },
    homework: {
      vocabulary: 'Write each drink with 한 잔 or 두 잔 and 주세요.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Order two drinks from a partner, aloud, with hot or iced.',
    },
  },
  {
    day: 39,
    module: 6,
    title: 'Health: at the pharmacy and clinic',
    description: 'Say where it hurts and ask for medicine.',
    objectives: [
      'Say where it hurts with 가 아파요 and 이 아파요',
      'Describe symptoms: 열이 나요 (fever), 기침이 나요 (cough)',
      'Ask for medicine with 약 주세요',
    ],
    explainEn:
      'Use 아파요 (it hurts / I am in pain) with the body part. Add 이 after a consonant and 가 after a vowel: 머리가 아파요 (My head hurts), 배가 아파요 (My stomach hurts), 이가 아파요 (My tooth hurts). For a fever, say 열이 나요 (I have a fever). For a cough, say 기침이 나요 (I have a cough). At the pharmacy, say 약 주세요 (Medicine, please). To say where the hospital is, say 병원이 어디예요?',
    explainBn:
      'শরীরের অঙ্গের সাথে 아파요 (ব্যথা করছে) বসে। ব্যঞ্জনে শেষ হলে 이, স্বরে শেষ হলে 가: 머리가 아파요 (মাথা ব্যথা করছে), 배가 아파요 (পেট ব্যথা করছে), 이가 아파요 (দাঁত ব্যথা করছে)। জ্বর হলে বলুন 열이 나요, কাশি হলে 기침이 나요। ওষুধ চাইতে বলুন 약 주세요। হাসপাতাল কোথায় জিজ্ঞেস করতে বলুন 병원이 어디예요?',
    vocabulary: [
      { korean: '아프다', romanization: 'apeuda', bangla: 'আপুদা', english: 'to hurt / to be sick' },
      { korean: '머리', romanization: 'meori', bangla: 'মেওরি', english: 'head' },
      { korean: '배', romanization: 'bae', bangla: 'বে', english: 'stomach' },
      { korean: '이', romanization: 'i', bangla: 'ই', english: 'tooth' },
      { korean: '열', romanization: 'yeol', bangla: 'ইয়োল', english: 'fever' },
      { korean: '기침', romanization: 'gichim', bangla: 'গিচিম', english: 'cough' },
      { korean: '병원', romanization: 'byeongwon', bangla: 'বিয়ংওন', english: 'hospital / clinic' },
      { korean: '약국', romanization: 'yakguk', bangla: 'ইয়াকগুক', english: 'pharmacy' },
      { korean: '약', romanization: 'yak', bangla: 'ইয়াক', english: 'medicine' },
      { korean: '쉬다', romanization: 'swida', bangla: 'সুইদা', english: 'to rest' },
    ],
    examples: [
      { korean: '머리가 아파요.', bangla: 'আমার মাথা ব্যথা করছে।', english: 'My head hurts.' },
      { korean: '배가 아파요.', bangla: 'আমার পেট ব্যথা করছে।', english: 'My stomach hurts.' },
      { korean: '열이 나요.', bangla: 'আমার জ্বর হয়েছে।', english: 'I have a fever.' },
      { korean: '기침이 나요.', bangla: 'আমার কাশি হচ্ছে।', english: 'I have a cough.' },
      { korean: '약 주세요.', bangla: 'ওষুধ দিন।', english: 'Medicine, please.' },
    ],
    realLife: [
      'Telling a pharmacist your problem: 머리가 아파요. 약 주세요. (My head hurts. Medicine, please.)',
      'Asking where the clinic is: 병원이 어디예요? (Where is the hospital?)',
    ],
    dialogue: [
      { speaker: 'A', korean: '어디가 아파요?', english: 'Where does it hurt?' },
      { speaker: 'B', korean: '머리가 아파요. 그리고 열이 나요.', english: 'My head hurts. And I have a fever.' },
      { speaker: 'A', korean: '약을 드릴게요. 오늘은 쉬세요.', english: 'I will give you medicine. Please rest today.' },
      { speaker: 'B', korean: '감사합니다.', english: 'Thank you.' },
    ],
    listeningQuestions: [
      {
        speak: '배가 아파요.',
        question: 'Where does the speaker hurt?',
        options: ['Head', 'Stomach', 'Tooth', 'Foot'],
        answer: 1,
      },
      {
        speak: '열이 나요.',
        question: 'What does the speaker have?',
        options: ['A cough', 'A fever', 'A cold drink', 'A headache'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Describing your symptoms at a Korean pharmacy',
      prompt: 'Say your head hurts, you have a fever, and ask for medicine.',
    },
    challenge: { prompt: 'Say “My stomach hurts.”', target: '배가 아파요' },
    writing: {
      prompt: 'Write “My head hurts.” in Korean.',
      answers: ['머리가 아파요', '머리가 아파요'],
      hint: '머리 + 가 + 아파요',
    },
    homework: {
      vocabulary: 'Write each body part with 가 아파요 or 이 아파요 (check which particle fits).',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Describe 3 symptoms to a partner, aloud, using 아파요.',
    },
  },
  {
    day: 40,
    module: 6,
    title: 'Post office and bank: asking for a service',
    description: 'Send a letter and ask a clerk to do something for you with -어/아/해 주세요.',
    objectives: [
      'Use the pattern verb stem + 아/어/해 주세요 to ask someone to do something',
      'Say you want to send a letter with 보내고 싶어요',
      'Ask for a slow or repeated explanation',
    ],
    explainEn:
      'To ask someone to do something for you, use the verb stem with 아/어/해 주세요. Use 아 after ㅏ or ㅗ stems, 어 for other stems, and 해 for 하다 verbs: 천천히 말해 주세요 (Please speak slowly), 다시 말해 주세요 (Please say it again), 도와 주세요 (Please help me). In a post office, say 편지를 보내고 싶어요 (I want to send a letter) using 고 싶어요 from Day 34.',
    explainBn:
      'কাউকে কিছু করতে বলতে স্টেমের সাথে 아/어/해 주세요 বসে। ㅏ বা ㅗ স্টেমে 아, অন্য স্টেমে 어, 하다 ক্রিয়ায় 해: 천천히 말해 주세요 (ধীরে বলুন), 다시 말해 주세요 (আবার বলুন), 도와 주세요 (সাহায্য করুন)। ডাকঘরে বলুন 편지를 보내고 싶어요 (আমি চিঠি পাঠাতে চাই)। এখানে 고 싶어요 পাঠ ৩৪-এর মতো।',
    vocabulary: [
      { korean: '우체국', romanization: 'ucheguk', bangla: 'উচেগুক', english: 'post office' },
      { korean: '편지', romanization: 'pyeonji', bangla: 'পিয়নজি', english: 'letter' },
      { korean: '보내다', romanization: 'bonaeda', bangla: 'বোনেদা', english: 'to send' },
      { korean: '은행', romanization: 'eunhaeng', bangla: 'উনহেং', english: 'bank' },
      { korean: '돈', romanization: 'don', bangla: 'তোন', english: 'money' },
      { korean: '천천히', romanization: 'cheoncheonhi', bangla: 'চিওনচিওনহি', english: 'slowly' },
      { korean: '다시', romanization: 'dasi', bangla: 'দাসি', english: 'again' },
      { korean: '말하다', romanization: 'malhada', bangla: 'মালহাদা', english: 'to speak' },
      { korean: '도와주다', romanization: 'dowajuda', bangla: 'দোওয়াজুদা', english: 'to help' },
      { korean: '계좌', romanization: 'gyejwa', bangla: 'গিয়েজওয়া', english: 'bank account' },
    ],
    examples: [
      { korean: '편지를 보내고 싶어요.', bangla: 'আমি একটা চিঠি পাঠাতে চাই।', english: 'I want to send a letter.' },
      { korean: '천천히 말해 주세요.', bangla: 'ধীরে বলুন।', english: 'Please speak slowly.' },
      { korean: '다시 말해 주세요.', bangla: 'আবার বলুন।', english: 'Please say it again.' },
      { korean: '여기에 써 주세요.', bangla: 'এখানে লিখে দিন।', english: 'Please write here.' },
      { korean: '도와 주세요.', bangla: 'সাহায্য করুন।', english: 'Please help me.' },
    ],
    realLife: [
      'At the post office: 편지를 보내고 싶어요. (I want to send a letter.)',
      'Asking the clerk to repeat: 다시 말해 주세요. (Please say it again.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '어떻게 도와드릴까요?', english: 'How can I help you?' },
      { speaker: 'B', korean: '편지를 보내고 싶어요.', english: 'I want to send a letter.' },
      { speaker: 'A', korean: '죄송해요. 다시 말해 주세요.', english: 'Sorry. Please say that again.' },
      { speaker: 'B', korean: '네, 천천히 말할게요.', english: 'Yes, I will speak slowly.' },
    ],
    listeningQuestions: [
      {
        speak: '천천히 말해 주세요.',
        question: 'What does the speaker ask for?',
        options: ['Faster speech', 'Slower speech', 'Louder speech', 'Silence'],
        answer: 1,
      },
      {
        speak: '편지를 보내고 싶어요.',
        question: 'What does the speaker want to do?',
        options: ['Read a letter', 'Send a letter', 'Write a book', 'Open a bank'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Sending a letter at a post office counter',
      prompt: 'Say you want to send a letter, then ask the clerk to speak slowly and to write the address.',
    },
    challenge: { prompt: 'Say “Please speak slowly.”', target: '천천히 말해 주세요' },
    writing: {
      prompt: 'Write “Please say it again.” in Korean.',
      answers: ['다시 말해 주세요', '다시 말해 주세요'],
      hint: '다시 + 말해 주세요',
    },
    homework: {
      vocabulary: 'Write each verb with 아/어/해 주세요 and mark which rule it uses.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Practise asking a clerk to repeat and to speak slowly, aloud, three times.',
    },
  },
  {
    day: 41,
    module: 6,
    title: 'Asking for help and emergencies',
    description: 'Ask for help, say you are lost or lost something, and call for help.',
    objectives: [
      'Ask for help with 도와주세요',
      'Say you are lost (길을 잃었어요) or lost something (잃어버렸어요)',
      'Know the emergency numbers 112 (police) and 119 (ambulance and fire)',
    ],
    explainEn:
      'In an emergency, say 도와주세요! (Please help me!). Past tense from Day 31 helps you say what happened: 길을 잃었어요 (I am lost; I lost my way), 지갑을 잃어버렸어요 (I lost my wallet). To call the police, say 경찰을 불러 주세요 (Please call the police). The emergency numbers are 112 for police and 119 for ambulance and fire. Remember that these numbers are for real emergencies only.',
    explainBn:
      'জরুরি অবস্থায় বলুন 도와주세요! (আমাকে সাহায্য করুন!)। অতীত কালের রূপ (পাঠ ৩১) দিয়ে ঘটনা বলুন: 길을 잃었어요 (আমি পথ হারিয়েছি), 지갑을 잃어버렸어요 (আমি মানিব্যাগ হারিয়েছি)। পুলিশ ডাকতে বলুন 경찰을 불러 주세요। জরুরি নম্বর: পুলিশ 112, অ্যাম্বুলেন্স ও ফায়ার 119। এই নম্বর শুধু সত্যিকার জরুরি অবস্থায় ব্যবহার করুন।',
    vocabulary: [
      { korean: '도와주세요', romanization: 'dowajuseyo', bangla: 'দোওয়াজুসেইও', english: 'please help me' },
      { korean: '길', romanization: 'gil', bangla: 'গিল', english: 'road / way' },
      { korean: '잃어버리다', romanization: 'ireobeorida', bangla: 'ইরোবোরিদা', english: 'to lose (something)' },
      { korean: '지갑', romanization: 'jigap', bangla: 'জিগাপ', english: 'wallet' },
      { korean: '경찰', romanization: 'gyeongchal', bangla: 'গিয়ংচাল', english: 'police' },
      { korean: '불러 주세요', romanization: 'bulleo juseyo', bangla: 'বুলোর জুসেইও', english: 'please call (for)' },
      { korean: '위험해요', romanization: 'wiheomhaeyo', bangla: 'উইহোমহেইও', english: 'it is dangerous' },
      { korean: '괜찮아요', romanization: 'gwaenchanayo', bangla: 'গোয়েনচানাইও', english: 'it is okay / I am fine' },
      { korean: '사람', romanization: 'saram', bangla: 'সারাম', english: 'person' },
      { korean: '전화', romanization: 'jeonhwa', bangla: 'জনহোয়া', english: 'phone call' },
    ],
    examples: [
      { korean: '도와주세요!', bangla: 'আমাকে সাহায্য করুন!', english: 'Please help me!' },
      { korean: '길을 잃었어요.', bangla: 'আমি পথ হারিয়েছি।', english: 'I am lost.' },
      { korean: '지갑을 잃어버렸어요.', bangla: 'আমি আমার মানিব্যাগ হারিয়েছি।', english: 'I lost my wallet.' },
      { korean: '경찰을 불러 주세요.', bangla: 'পুলিশ ডেকে দিন।', english: 'Please call the police.' },
      { korean: '괜찮아요.', bangla: 'আমি ঠিক আছি।', english: 'I am okay.' },
    ],
    realLife: [
      'Asking a stranger for help: 죄송하지만, 길을 잃었어요. (Sorry, but I am lost.)',
      'Emergency numbers: 112 (police), 119 (ambulance and fire). Use only for real emergencies.',
    ],
    dialogue: [
      { speaker: 'A', korean: '괜찮아요?', english: 'Are you okay?' },
      { speaker: 'B', korean: '아니요, 지갑을 잃어버렸어요. 도와주세요!', english: 'No, I lost my wallet. Please help me!' },
      { speaker: 'A', korean: '경찰을 불러 줄게요.', english: 'I will call the police for you.' },
      { speaker: 'B', korean: '감사합니다.', english: 'Thank you.' },
    ],
    listeningQuestions: [
      {
        speak: '길을 잃었어요.',
        question: 'What happened to the speaker?',
        options: ['Lost a wallet', 'Lost their way', 'Got sick', 'Missed the bus'],
        answer: 1,
      },
      {
        speak: '도와주세요!',
        question: 'What does the speaker need?',
        options: ['Food', 'Money', 'Help', 'A ticket'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'You lost your phone on the street and need help',
      prompt: 'Ask for help, say you lost your phone, and ask someone to call the police.',
    },
    challenge: { prompt: 'Say “Please help me.”', target: '도와주세요' },
    writing: {
      prompt: 'Write “I lost my wallet.” in Korean.',
      answers: ['지갑을 잃어버렸어요', '지갑을 잃어버렸어요'],
      hint: '지갑 + 을 + 잃어버렸어요',
    },
    homework: {
      vocabulary: 'Write each help phrase in a short sentence. Mark which tense each one uses.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Practise the phrases 도와주세요 and 길을 잃었어요 aloud, three times each.',
    },
  },
  {
    day: 42,
    module: 6,
    title: 'Real life assessment',
    description: 'Review Days 36–41: transport, food, cafés, health, services and help.',
    objectives: [
      'Use 타다, 내리다 and 어디예요 for travel',
      'Order food and drinks with 주세요',
      'Describe symptoms and ask for help in a short conversation',
    ],
    explainEn:
      'This is a review lesson for Module 6. Check each topic with one sentence: 지하철을 타요 (transport), 이거 주세요 (ordering), 아이스 아메리카노 한 잔 주세요 (café), 머리가 아파요 (health), 천천히 말해 주세요 (services), 도와주세요 (help). A score of 70% or more passes this lesson.',
    explainBn:
      'এটি Module 6-এর রিভিশন পাঠ। প্রতিটি বিষয় একটি বাক্য দিয়ে মিলিয়ে দেখুন: 지하철을 타요 (যাতায়াত), 이거 주세요 (অর্ডার), 아이스 아메리카노 한 잔 주세요 (ক্যাফে), 머리가 아파요 (স্বাস্থ্য), 천천히 말해 주세요 (সেবা), 도와주세요 (সাহায্য)। ৭০% বা তার বেশি স্কোর করলে এই পাঠ পাস।',
    vocabulary: [
      { korean: '지하철', romanization: 'jihacheol', bangla: 'জিহাচেওল', english: 'subway' },
      { korean: '역', romanization: 'yeok', bangla: 'ইয়োক', english: 'station' },
      { korean: '주세요', romanization: 'juseyo', bangla: 'জুসেইয়ো', english: 'please give me' },
      { korean: '커피', romanization: 'keopi', bangla: 'কোপি', english: 'coffee' },
      { korean: '아프다', romanization: 'apeuda', bangla: 'আপুদা', english: 'to hurt' },
      { korean: '약', romanization: 'yak', bangla: 'ইয়াক', english: 'medicine' },
      { korean: '우체국', romanization: 'ucheguk', bangla: 'উচেগুক', english: 'post office' },
      { korean: '도와주세요', romanization: 'dowajuseyo', bangla: 'দোওয়াজুসেইও', english: 'please help me' },
      { korean: '길', romanization: 'gil', bangla: 'গিল', english: 'road / way' },
      { korean: '경찰', romanization: 'gyeongchal', bangla: 'গিয়ংচাল', english: 'police' },
    ],
    examples: [
      { korean: '지하철을 타요.', bangla: 'আমি মেট্রোতে উঠি।', english: 'I take the subway.' },
      { korean: '아이스 커피 한 잔 주세요.', bangla: 'এক কাপ আইসড কফি দিন।', english: 'One iced coffee, please.' },
      { korean: '배가 아파요.', bangla: 'আমার পেট ব্যথা করছে।', english: 'My stomach hurts.' },
      { korean: '천천히 말해 주세요.', bangla: 'ধীরে বলুন।', english: 'Please speak slowly.' },
      { korean: '도와주세요!', bangla: 'আমাকে সাহায্য করুন!', english: 'Please help me!' },
    ],
    dialogue: [
      { speaker: 'A', korean: '어디가 아파요?', english: 'Where does it hurt?' },
      { speaker: 'B', korean: '배가 아파요. 약국이 어디예요?', english: 'My stomach hurts. Where is the pharmacy?' },
      { speaker: 'A', korean: '저기예요. 지하철을 타고 가요.', english: 'It is over there. Go by subway.' },
      { speaker: 'B', korean: '천천히 말해 주세요. 고맙습니다.', english: 'Please speak slowly. Thank you.' },
    ],
    listeningQuestions: [
      {
        speak: '아이스 커피 한 잔 주세요.',
        question: 'What does the speaker order?',
        options: ['Hot tea', 'Iced coffee', 'Water', 'Juice'],
        answer: 1,
      },
      {
        speak: '도와주세요!',
        question: 'What does the speaker want?',
        options: ['Food', 'Help', 'A seat', 'A bill'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'A day in Seoul: travel, eat, feel unwell, and ask for help',
      prompt: 'Describe taking the subway, ordering a drink, saying you feel sick, and asking where the pharmacy is.',
    },
    challenge: { prompt: 'Say “Where is the station?”', target: '역이 어디예요' },
    writing: {
      prompt: 'Write “Please give me water.” in Korean.',
      answers: ['물 주세요', '물 좀 주세요'],
      hint: '물 + 주세요',
    },
    homework: {
      vocabulary: 'Revise all words from Days 36–41. Use the revision list for any you missed.',
      reading: 'Read the examples aloud and translate them into Bangla.',
      listening: 'Listen to the two clips and answer without looking.',
      speaking: 'Tell a partner about one real-life situation in 5 sentences, aloud.',
    },
  },
];
