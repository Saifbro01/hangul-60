import type { LessonData } from '../../types';

// Module 7 — Listening and Speaking (Days 43–49).
// Everyday listening and speaking: asking to repeat, phone calls, small talk, instructions and opinions.
// Korean is standard, polite speech. Bangla pronunciation is an approximate guide.

export const MODULE7: LessonData[] = [
  {
    day: 43,
    module: 7,
    title: 'Listening: asking someone to repeat',
    description: 'When you did not catch something, ask politely for it again.',
    objectives: [
      'Ask someone to repeat with 다시 한 번 말해 주세요',
      'Say you did not hear well with 잘 못 들었어요',
      'Ask what someone said with 뭐라고요?',
    ],
    explainEn:
      'When you miss a word, do not panic. Say 다시 한 번 말해 주세요 (Please say it once more) using the 아/어/해 주세요 pattern from Day 40. To say you did not hear clearly, say 잘 못 들었어요 (I did not hear well). For a quick check, say 뭐라고요? (What did you say?). Use a softer tone with 죄송하지만 (Sorry, but) at the start.',
    explainBn:
      'কোনো শব্দ না বুঝলে ঘাবড়াবেন না। ভদ্রভাবে আবার বলতে বলুন 다시 한 번 말해 주세요 (আরেকবার বলুন), যা পাঠ ৪০-এর 아/어/해 주세요 ধাঁচে। ভালো না শুনলে বলুন 잘 못 들었어요 (ভালো শুনিনি)। দ্রুত জিজ্ঞেস করতে বলুন 뭐라고요? (কী বললেন?)। শুরুতে 죄송하지만 (মাফ করবেন, তবে) বললে কথা নরম হয়।',
    vocabulary: [
      { korean: '다시', romanization: 'dasi', bangla: 'দাসি', english: 'again' },
      { korean: '한 번', romanization: 'han beon', bangla: 'হান বন', english: 'once' },
      { korean: '말하다', romanization: 'malhada', bangla: 'মালহাদা', english: 'to say / to speak' },
      { korean: '듣다', romanization: 'deutda', bangla: 'দিউতদা', english: 'to listen / to hear' },
      { korean: '잘', romanization: 'jal', bangla: 'জাল', english: 'well' },
      { korean: '못', romanization: 'mot', bangla: 'মোত', english: 'not (able to)' },
      { korean: '뭐라고요', romanization: 'mworagoyo', bangla: 'মওরাগোইও', english: 'what did you say?' },
      { korean: '죄송하지만', romanization: 'joesonghajiman', bangla: 'চোইসংহাজিমান', english: 'sorry, but' },
      { korean: '천천히', romanization: 'cheoncheonhi', bangla: 'চিওনচিওনহি', english: 'slowly' },
      { korean: '이해하다', romanization: 'ihaehada', bangla: 'ইহেহাদা', english: 'to understand' },
    ],
    examples: [
      { korean: '다시 한 번 말해 주세요.', bangla: 'আরেকবার বলুন।', english: 'Please say it once more.' },
      { korean: '잘 못 들었어요.', bangla: 'আমি ভালো শুনিনি।', english: 'I did not hear well.' },
      { korean: '뭐라고요?', bangla: 'কী বললেন?', english: 'What did you say?' },
      { korean: '천천히 말해 주세요.', bangla: 'ধীরে বলুন।', english: 'Please speak slowly.' },
      { korean: '이해했어요.', bangla: 'আমি বুঝেছি।', english: 'I understood.' },
    ],
    realLife: [
      'In a shop, when the price is unclear: 죄송하지만, 다시 한 번 말해 주세요. (Sorry, please say it once more.)',
      'Checking your understanding: 이해했어요? (Did you understand?)',
    ],
    dialogue: [
      { speaker: 'A', korean: '가격은 삼천 원이에요.', english: 'The price is three thousand won.' },
      { speaker: 'B', korean: '죄송하지만, 잘 못 들었어요. 다시 한 번 말해 주세요.', english: 'Sorry, I did not hear well. Please say it once more.' },
      { speaker: 'A', korean: '삼천 원이에요.', english: 'It is three thousand won.' },
      { speaker: 'B', korean: '아, 알겠어요. 감사합니다.', english: 'Ah, I see. Thank you.' },
    ],
    listeningQuestions: [
      {
        speak: '다시 한 번 말해 주세요.',
        question: 'What does the speaker ask for?',
        options: ['A bill', 'Repetition', 'A menu', 'A map'],
        answer: 1,
      },
      {
        speak: '잘 못 들었어요.',
        question: 'What does the speaker say?',
        options: ['I heard well.', 'I did not hear well.', 'I am hungry.', 'I want to leave.'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Buying something in a shop when the price is unclear',
      prompt: 'Say you did not hear well, ask the clerk to say it once more, then say you understand.',
    },
    challenge: { prompt: 'Say “Please say it once more.”', target: '다시 한 번 말해 주세요' },
    writing: {
      prompt: 'Write “I did not hear well.” in Korean.',
      answers: ['잘 못 들었어요'],
      hint: '잘 + 못 + 들었어요',
    },
    homework: {
      vocabulary: 'Write each word in a short sentence, using 다시 or 못.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Practise asking a partner to repeat three times, aloud.',
    },
  },
  {
    day: 44,
    module: 7,
    title: 'Speaking: short replies',
    description: 'Answer simply with yes, no, okay and that is right.',
    objectives: [
      'Answer with 네, 아니요, 좋아요, 그래요',
      'Confirm with 맞아요 and deny with 아니에요',
      'Keep a conversation going with short replies',
    ],
    explainEn:
      'Short replies make you sound natural. 네 means yes, 아니요 means no. 좋아요 means okay or good. 그래요 means so, or really (when you agree or are surprised). 맞아요 means that is right. 아니에요 means no, it is not (used to deny something or to say you are welcome). 네 is also used as a listening signal, like saying “I am following you”.',
    explainBn:
      'ছোট উত্তর কথাকে স্বাভাবিক করে। 네 মানে হ্যাঁ, 아니요 মানে না। 좋아요 মানে ঠিক আছে বা ভালো। 그래요 মানে তাই বা সত্যি (সম্মতি বা অবাক হলে)। 맞아요 মানে ঠিক বলেছেন। 아니에요 মানে তা নয় (অস্বীকার বা "কিছু না" বোঝাতে)। 네 শোনার সময় সম্মতিসূচক শব্দ হিসেবেও ব্যবহার হয়।',
    vocabulary: [
      { korean: '네', romanization: 'ne', bangla: 'নে', english: 'yes' },
      { korean: '아니요', romanization: 'aniyo', bangla: 'আনিও', english: 'no' },
      { korean: '좋아요', romanization: 'joayo', bangla: 'জোআইও', english: 'okay / good' },
      { korean: '그래요', romanization: 'geuraeyo', bangla: 'গুরেইও', english: 'really / so' },
      { korean: '맞아요', romanization: 'majayo', bangla: 'মাজাইও', english: 'that is right' },
      { korean: '아니에요', romanization: 'anieyo', bangla: 'আনিয়েইও', english: 'no, it is not' },
      { korean: '괜찮아요', romanization: 'gwaenchanayo', bangla: 'গোয়েনচানাইও', english: 'it is okay' },
      { korean: '알겠어요', romanization: 'algesseoyo', bangla: 'আলগেসসোইও', english: 'I understand' },
      { korean: '모르겠어요', romanization: 'moreugesseoyo', bangla: 'মোরুগেসসোইও', english: 'I do not know' },
      { korean: '잠시만요', romanization: 'jamsimanyo', bangla: 'জামসিমানইও', english: 'just a moment' },
    ],
    examples: [
      { korean: '네, 알겠어요.', bangla: 'হ্যাঁ, বুঝেছি।', english: 'Yes, I understand.' },
      { korean: '아니요, 괜찮아요.', bangla: 'না, ঠিক আছে।', english: 'No, it is okay.' },
      { korean: '좋아요! 같이 가요.', bangla: 'ঠিক আছে! চলুন একসাথে যাই।', english: 'Okay! Let’s go together.' },
      { korean: '맞아요. 그래요?', bangla: 'ঠিক বলেছেন। তাই নাকি?', english: 'That is right. Really?' },
      { korean: '아니에요. 괜찮아요.', bangla: 'না, ঠিক আছে।', english: 'No, it is okay.' },
    ],
    realLife: [
      'Agreeing with a friend: 네, 좋아요! (Yes, good!)',
      'Saying you are not sure: 모르겠어요. (I am not sure.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '내일 같이 점심 먹을래요?', english: 'Shall we have lunch together tomorrow?' },
      { speaker: 'B', korean: '네, 좋아요!', english: 'Yes, great!' },
      { speaker: 'A', korean: '열두 시 괜찮아요?', english: 'Is twelve o’clock okay?' },
      { speaker: 'B', korean: '네, 괜찮아요. 알겠어요.', english: 'Yes, it is okay. Got it.' },
    ],
    listeningQuestions: [
      {
        speak: '좋아요!',
        question: 'What does the speaker say?',
        options: ['No', 'Okay', 'Wait', 'Goodbye'],
        answer: 1,
      },
      {
        speak: '아니요, 괜찮아요.',
        question: 'What does the speaker mean?',
        options: ['Yes, it is okay', 'No, it is not okay', 'No, it is fine', 'Maybe'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Agreeing to meet a friend for lunch',
      prompt: 'Accept an invitation with 네, check the time with 괜찮아요?, and confirm with 알겠어요.',
    },
    challenge: { prompt: 'Say “Yes, I understand.”', target: '네, 알겠어요' },
    writing: {
      prompt: 'Write “That is right.” in Korean.',
      answers: ['맞아요'],
      hint: '맞다 → 맞아요',
    },
    homework: {
      vocabulary: 'Write each short reply in a full sentence.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Have a short chat with a partner using only 네, 아니요, 좋아요 and 그래요.',
    },
  },
  {
    day: 45,
    module: 7,
    title: 'Listening: phone calls',
    description: 'Answer a call, ask who is calling, and ask someone to wait.',
    objectives: [
      'Answer the phone with 여보세요',
      'Ask who is calling with 누구세요?',
      'Ask someone to wait with 잠시만요',
    ],
    explainEn:
      'On the phone, say 여보세요 (Hello) to answer. To ask who is calling, say 누구세요? (Who is it?). To ask someone to hold on, say 잠시만요 (Just a moment). To ask someone to answer or come to the phone, use 받으세요 (Please answer) from 받다 (to receive). To say the person is not there, you can say 지금 없어요 (He or she is not here now).',
    explainBn:
      'ফোনে কথা শুরু করতে বলুন 여보세요 (হ্যালো)। কে ফোন করছেন জিজ্ঞেস করতে বলুন 누구세요? (কে?)। অপেক্ষা করতে বলতে 잠시만요 (একটু অপেক্ষা করুন)। ফোন ধরতে বলতে 받으세요 (ধরুন), 받다 থেকে। কেউ না থাকলে বলুন 지금 없어요 (এখন নেই)।',
    vocabulary: [
      { korean: '여보세요', romanization: 'yeoboseyo', bangla: 'ইয়োবোসেইও', english: 'hello (on the phone)' },
      { korean: '누구', romanization: 'nugu', bangla: 'নুগু', english: 'who' },
      { korean: '잠시만요', romanization: 'jamsimanyo', bangla: 'জামসিমানইও', english: 'just a moment' },
      { korean: '전화', romanization: 'jeonhwa', bangla: 'জনহোয়া', english: 'phone call' },
      { korean: '받다', romanization: 'batda', bangla: 'বাতদা', english: 'to receive / to answer' },
      { korean: '지금', romanization: 'jigeum', bangla: 'জিগুম', english: 'now' },
      { korean: '없다', romanization: 'eopda', bangla: 'ওপদা', english: 'to not be there' },
      { korean: '나중에', romanization: 'najunge', bangla: 'নাজুংয়ে', english: 'later' },
      { korean: '다시', romanization: 'dasi', bangla: 'দাসি', english: 'again' },
      { korean: '끊다', romanization: 'kkeunta', bangla: 'কিউনতা', english: 'to hang up' },
    ],
    examples: [
      { korean: '여보세요?', bangla: 'হ্যালো?', english: 'Hello?' },
      { korean: '누구세요?', bangla: 'কে বলছেন?', english: 'Who is this?' },
      { korean: '잠시만요.', bangla: 'একটু অপেক্ষা করুন।', english: 'Just a moment.' },
      { korean: '지금 없어요.', bangla: 'এখন নেই।', english: 'He / she is not here now.' },
      { korean: '나중에 다시 전화할게요.', bangla: 'পরে আবার ফোন করব।', english: 'I will call again later.' },
    ],
    realLife: [
      'Answering a call: 여보세요? (Hello?)',
      'Asking to wait: 잠시만요. (Just a moment.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '여보세요?', english: 'Hello?' },
      { speaker: 'B', korean: '여보세요. 누구세요?', english: 'Hello. Who is this?' },
      { speaker: 'A', korean: '저 사미예요. 민수 씨 계세요?', english: 'It is Sami. Is Minsu there?' },
      { speaker: 'B', korean: '잠시만요. 지금 없어요. 나중에 다시 전화하세요.', english: 'Just a moment. He is not here now. Please call again later.' },
    ],
    listeningQuestions: [
      {
        speak: '여보세요?',
        question: 'What is the speaker doing?',
        options: ['Eating', 'Answering a phone call', 'Sleeping', 'Paying'],
        answer: 1,
      },
      {
        speak: '잠시만요.',
        question: 'What does the speaker ask?',
        options: ['To leave', 'To wait', 'To pay', 'To sit'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'A friend calls and the person you want to talk to is not there',
      prompt: 'Answer with 여보세요, ask who is calling, say the person is not there, and offer to call again later.',
    },
    challenge: { prompt: 'Say “Hello?” on the phone.', target: '여보세요' },
    writing: {
      prompt: 'Write “Who is this?” in Korean.',
      answers: ['누구세요', '누구세요?'],
      hint: '누구 + 세요',
    },
    homework: {
      vocabulary: 'Write one phone sentence for each word in this lesson.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Act out a phone call with a partner, aloud, once as the caller and once as the receiver.',
    },
  },
  {
    day: 46,
    module: 7,
    title: 'Speaking: small talk',
    description: 'Greet people, talk about the weather and ask about someone’s weekend.',
    objectives: [
      'Ask how someone is with 어떻게 지내요?',
      'Answer with 잘 지내요',
      'Make small talk about the weather and the weekend',
    ],
    explainEn:
      'Small talk keeps a conversation friendly. Ask 어떻게 지내요? (How are you doing?) and answer 잘 지내요 (I am doing well). To talk about the weather, use 날씨가 좋아요 (The weather is nice) or 날씨가 나빠요 (The weather is bad). To ask about someone’s weekend, use 주말 잘 보냈어요? (Did you have a good weekend?). Replies can use 덕분에 (thanks to you), 좋았어요 (it was good) or 그냥 그래요 (so-so).',
    explainBn:
      'ছোট আলাপ কথোপকথনকে বন্ধুত্বপূর্ণ রাখে। জিজ্ঞেস করুন 어떻게 지내요? (কেমন আছেন?), উত্তর দিন 잘 지내요 (ভালো আছি)। আবহাওয়া নিয়ে বলতে 날씨가 좋아요 (আবহাওয়া ভালো) বা 날씨가 나빠요 (আবহাওয়া খারাপ)। সপ্তাহান্ত কেমন ছিল জিজ্ঞেস করতে 주말 잘 보냈어요? (সপ্তাহান্ত ভালো কেটেছে?)। উত্তরে বলতে পারেন 좋았어요 (ভালো ছিল) বা 그냥 그래요 (এমনিতেই)।',
    vocabulary: [
      { korean: '어떻게', romanization: 'eotteoke', bangla: 'ওত্তোকে', english: 'how' },
      { korean: '지내다', romanization: 'jinaeda', bangla: 'জিনেদা', english: 'to get along / to spend time' },
      { korean: '날씨', romanization: 'nalssi', bangla: 'নালসসি', english: 'weather' },
      { korean: '좋다', romanization: 'jota', bangla: 'জোতা', english: 'to be good / nice' },
      { korean: '나쁘다', romanization: 'nappeuda', bangla: 'ন্যাপ্পুদা', english: 'to be bad' },
      { korean: '주말', romanization: 'jumal', bangla: 'জুমাল', english: 'weekend' },
      { korean: '보내다', romanization: 'bonaeda', bangla: 'বোনেদা', english: 'to spend (time)' },
      { korean: '덕분에', romanization: 'deokbune', bangla: 'দোক্বুনে', english: 'thanks to you / thanks to it' },
      { korean: '그냥', romanization: 'geunyang', bangla: 'গুনিয়াং', english: 'just / so-so' },
      { korean: '오랜만이에요', romanization: 'oraenmanieyo', bangla: 'ওরেনমানিয়েইও', english: 'long time no see' },
    ],
    examples: [
      { korean: '어떻게 지내요?', bangla: 'কেমন আছেন?', english: 'How are you?' },
      { korean: '덕분에 잘 지내요.', bangla: 'আপনার দয়ায় ভালো আছি।', english: 'I am doing well, thanks to you.' },
      { korean: '날씨가 좋아요.', bangla: 'আবহাওয়া ভালো।', english: 'The weather is nice.' },
      { korean: '주말 잘 보냈어요?', bangla: 'সপ্তাহান্ত ভালো কেটেছে?', english: 'Did you have a good weekend?' },
      { korean: '오랜만이에요!', bangla: 'অনেকদিন পর দেখা!', english: 'Long time no see!' },
    ],
    realLife: [
      'Greeting a colleague: 안녕하세요, 어떻게 지내요? (Hello, how are you?)',
      'Talking about the weather: 오늘 날씨가 좋아요. (The weather is nice today.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '오랜만이에요! 어떻게 지내요?', english: 'Long time no see! How are you?' },
      { speaker: 'B', korean: '잘 지내요. 주말 잘 보냈어요?', english: 'I am doing well. Did you have a good weekend?' },
      { speaker: 'A', korean: '네, 날씨가 좋아서 공원에 갔어요.', english: 'Yes, the weather was nice, so I went to the park.' },
      { speaker: 'B', korean: '좋았겠어요!', english: 'That must have been nice!' },
    ],
    listeningQuestions: [
      {
        speak: '어떻게 지내요?',
        question: 'What does the speaker ask?',
        options: ['Where is the bus?', 'How are you?', 'How much is it?', 'What time is it?'],
        answer: 1,
      },
      {
        speak: '날씨가 좋아요.',
        question: 'What does the speaker say about the weather?',
        options: ['It is bad', 'It is nice', 'It is cold', 'It is raining'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'Meeting a Korean colleague on Monday morning',
      prompt: 'Greet them, ask how they are, comment on the weather, and ask about their weekend.',
    },
    challenge: { prompt: 'Ask “How are you?”', target: '어떻게 지내요' },
    writing: {
      prompt: 'Write “The weather is nice.” in Korean.',
      answers: ['날씨가 좋아요'],
      hint: '날씨 + 가 + 좋아요',
    },
    homework: {
      vocabulary: 'Write one small-talk sentence for each word.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Have a 1-minute small-talk chat with a partner, aloud, using at least 3 phrases.',
    },
  },
  {
    day: 47,
    module: 7,
    title: 'Listening: instructions and polite commands',
    description: 'Understand when someone asks you to come in, sit down or wait.',
    objectives: [
      'Understand -세요 commands: 들어오세요, 앉으세요, 기다리세요',
      'Know that 세요 here means please do',
      'Respond with 네, 알겠어요',
    ],
    explainEn:
      'Polite commands end with -세요 (please do). For verbs ending in a vowel, add 세요: 가다 → 가세요 (please go), 기다리다 → 기다리세요 (please wait), 오다 → 오세요 (please come). For verbs ending in a consonant, add 으세요: 앉다 → 앉으세요 (please sit), 읽다 → 읽으세요 (please read). Answer with 네 or 알겠어요 (I understand). Do not confuse this with the 세요 in 어떻게 지내세요?, which also shows respect.',
    explainBn:
      'ভদ্র নির্দেশ শেষ হয় -세요 দিয়ে (অনুগ্রহ করে করুন)। স্বরে শেষ হলে 세요: 가다 → 가세요 (যান), 기다리다 → 기다리세요 (অপেক্ষা করুন), 오다 → 오세요 (আসুন)। ব্যঞ্জনে শেষ হলে 으세요: 앉다 → 앉으세요 (বসুন), 읽다 → 읽으세요 (পড়ুন)। উত্তরে বলুন 네 বা 알겠어요। মনে রাখবেন, 어떻게 지내세요?-এর 세요-ও সম্মান দেখায়।',
    vocabulary: [
      { korean: '들어오다', romanization: 'deureoda', bangla: 'দিউরোদা', english: 'to come in' },
      { korean: '앉다', romanization: 'anjda', bangla: 'আনজ্দা', english: 'to sit' },
      { korean: '기다리다', romanization: 'gidarida', bangla: 'গিদারিদা', english: 'to wait' },
      { korean: '오다', romanization: 'oda', bangla: 'ওদা', english: 'to come' },
      { korean: '가다', romanization: 'gada', bangla: 'গাদা', english: 'to go' },
      { korean: '읽다', romanization: 'ikda', bangla: 'ইকদা', english: 'to read' },
      { korean: '쓰다', romanization: 'sseuda', bangla: 'সসুদা', english: 'to write' },
      { korean: '잠깐', romanization: 'jamkkan', bangla: 'জামকান', english: 'a moment' },
      { korean: '여기', romanization: 'yeogi', bangla: 'ইয়োগি', english: 'here' },
      { korean: '저기', romanization: 'jeogi', bangla: 'জেগি', english: 'over there' },
    ],
    examples: [
      { korean: '들어오세요.', bangla: 'ভেতরে আসুন।', english: 'Please come in.' },
      { korean: '여기에 앉으세요.', bangla: 'এখানে বসুন।', english: 'Please sit here.' },
      { korean: '잠깐 기다리세요.', bangla: 'একটু অপেক্ষা করুন।', english: 'Please wait a moment.' },
      { korean: '여기에 이름을 쓰세요.', bangla: 'এখানে নাম লিখুন।', english: 'Please write your name here.' },
      { korean: '저기에 가세요.', bangla: 'ওখানে যান।', english: 'Please go over there.' },
    ],
    realLife: [
      'At a clinic: 들어오세요. 여기에 앉으세요. (Please come in. Please sit here.)',
      'At a bank: 이 종이에 쓰세요. (Please write on this paper.)',
    ],
    dialogue: [
      { speaker: 'A', korean: '안녕하세요. 들어오세요.', english: 'Hello. Please come in.' },
      { speaker: 'B', korean: '감사합니다.', english: 'Thank you.' },
      { speaker: 'A', korean: '여기에 앉으세요. 잠깐 기다리세요.', english: 'Please sit here. Please wait a moment.' },
      { speaker: 'B', korean: '네, 알겠어요.', english: 'Yes, I understand.' },
    ],
    listeningQuestions: [
      {
        speak: '들어오세요.',
        question: 'What does the speaker ask you to do?',
        options: ['Leave', 'Come in', 'Wait outside', 'Pay'],
        answer: 1,
      },
      {
        speak: '여기에 앉으세요.',
        question: 'What does the speaker ask you to do?',
        options: ['Stand', 'Run', 'Sit here', 'Go home'],
        answer: 2,
      },
    ],
    roleplay: {
      scenario: 'Waiting at a clinic reception',
      prompt: 'Listen to the nurse. Respond with 네 and 알겠어요 after each instruction.',
    },
    challenge: { prompt: 'Say “Please sit here.”', target: '여기에 앉으세요' },
    writing: {
      prompt: 'Write “Please wait.” in Korean.',
      answers: ['기다리세요'],
      hint: '기다리다 → 기다리세요',
    },
    homework: {
      vocabulary: 'Write each verb in its polite command form (-세요 or -으세요).',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Give 3 polite instructions to a partner, aloud, using -세요.',
    },
  },
  {
    day: 48,
    module: 7,
    title: 'Speaking: opinions and feelings',
    description: 'Say what you like, what you do not like, and what you think.',
    objectives: [
      'Say you like or dislike with 좋아요 and 싫어요',
      'Describe something with 재미있어요 (fun) and 맛없어요 (not tasty)',
      'Give an opinion with 것 같아요 (I think / it seems)',
    ],
    explainEn:
      'To say what you like, use 좋아요 (I like it / it is good). To say you dislike something, use 싫어요 (I dislike it). To describe something, use adjectives like 재미있어요 (it is fun) and 맛없어요 (it is not tasty). To give your opinion, use 것 같아요 (I think / it seems), with the verb or adjective before 것: 좋은 것 같아요 (I think it is good), 재미있는 것 같아요 (I think it is fun). For a question, ask 어때요? (How is it?).',
    explainBn:
      'কোনো কিছু পছন্দ হলে বলুন 좋아요 (ভালো লাগে)। পছন্দ না হলে 싫어요 (ভালো লাগে না)। কোনো কিছু বর্ণনা করতে বিশেষণ: 재미있어요 (মজার), 맛없어요 (স্বাদ নেই)। মতামত দিতে 것 같아요 (মনে হয়): 좋은 것 같아요 (মনে হয় ভালো), 재미있는 것 같아요 (মনে হয় মজার)। প্রশ্ন করতে বলুন 어때요? (কেমন?)।',
    vocabulary: [
      { korean: '좋아요', romanization: 'joayo', bangla: 'জোআইও', english: 'I like it' },
      { korean: '싫어요', romanization: 'sireoyo', bangla: 'শিরোইও', english: 'I dislike it' },
      { korean: '재미있어요', romanization: 'jaemiisseoyo', bangla: 'জেমিইসসোইও', english: 'it is fun / interesting' },
      { korean: '어때요', romanization: 'eottaeyo', bangla: 'ওত্তেইও', english: 'how is it?' },
      { korean: '것 같아요', romanization: 'geot gatayo', bangla: 'মনে হয়', english: 'it seems / I think' },
      { korean: '영화', romanization: 'yeonghwa', bangla: 'ইয়ংহোয়া', english: 'movie' },
      { korean: '음악', romanization: 'eumak', bangla: 'উমাক', english: 'music' },
      { korean: '음식', romanization: 'eumsik', bangla: 'উমশিক', english: 'food' },
      { korean: '쉬운', romanization: 'swiun', bangla: 'সুইউন', english: 'easy' },
      { korean: '어려운', romanization: 'eoryeoun', bangla: 'ওরিওউন', english: 'difficult' },
    ],
    examples: [
      { korean: '저는 음악을 좋아해요.', bangla: 'আমি গান পছন্দ করি।', english: 'I like music.' },
      { korean: '저는 매운 음식을 싫어해요.', bangla: 'আমি ঝাল খাবার পছন্দ করি না।', english: 'I dislike spicy food.' },
      { korean: '이 영화는 재미있어요.', bangla: 'এই সিনেমাটা মজার।', english: 'This movie is fun.' },
      { korean: '한국어는 어때요?', bangla: 'কোরিয়ান ভাষা কেমন লাগে?', english: 'How is Korean?' },
      { korean: '좀 어려운 것 같아요.', bangla: 'একটু কঠিন মনে হচ্ছে।', english: 'I think it is a bit difficult.' },
    ],
    realLife: [
      'Giving your opinion about a film: 재미있는 것 같아요. (I think it is fun.)',
      'Asking a friend’s opinion: 음식은 어때요? (How is the food?)',
    ],
    dialogue: [
      { speaker: 'A', korean: '이 영화 어때요?', english: 'How is this movie?' },
      { speaker: 'B', korean: '재미있어요. 저는 액션 영화를 좋아해요.', english: 'It is fun. I like action movies.' },
      { speaker: 'A', korean: '저는 조금 싫어해요. 너무 시끄러워요.', english: 'I dislike it a bit. It is too noisy.' },
      { speaker: 'B', korean: '그렇군요. 좋은 것 같아요, 다음에 다른 영화 봐요.', english: 'I see. I think it is good. Let’s watch another movie next time.' },
    ],
    listeningQuestions: [
      {
        speak: '이 영화는 재미있어요.',
        question: 'What does the speaker say about the movie?',
        options: ['It is boring', 'It is fun', 'It is long', 'It is expensive'],
        answer: 1,
      },
      {
        speak: '저는 매운 음식을 싫어해요.',
        question: 'What does the speaker dislike?',
        options: ['Spicy food', 'Sweet food', 'Cold food', 'Fresh fruit'],
        answer: 0,
      },
    ],
    roleplay: {
      scenario: 'Choosing a movie with a Korean friend',
      prompt: 'Ask how a movie is, say what you like, say what you dislike, and give your opinion with 같아요.',
    },
    challenge: { prompt: 'Say “I like music.”', target: '음악을 좋아해요' },
    writing: {
      prompt: 'Write “This movie is fun.” in Korean.',
      answers: ['이 영화는 재미있어요'],
      hint: '이 영화 + 는 + 재미있어요',
    },
    homework: {
      vocabulary: 'Write one opinion sentence for each word, using 좋아요, 싫어요 or 재미있어요.',
      reading: 'Read the 5 examples aloud and translate each into Bangla.',
      listening: 'Listen to the two clips and answer the questions.',
      speaking: 'Give your opinion on 3 topics to a partner, aloud, using 같아요.',
    },
  },
  {
    day: 49,
    module: 7,
    title: 'Listening and speaking assessment',
    description: 'Review Days 43–48: repeating, short replies, phone calls, small talk, commands and opinions.',
    objectives: [
      'Ask someone to repeat and reply with short answers',
      'Handle a phone call and make small talk',
      'Understand polite commands and give an opinion',
    ],
    explainEn:
      'This is a review lesson for Module 7. Check each skill with one sentence: 다시 한 번 말해 주세요 (repeat), 네, 알겠어요 (short reply), 여보세요 (phone), 어떻게 지내요? (small talk), 들어오세요 (command), 재미있어요 (opinion). A score of 70% or more passes this lesson.',
    explainBn:
      'এটি Module 7-এর রিভিশন পাঠ। প্রতিটি দক্ষতা একটি বাক্য দিয়ে মিলিয়ে দেখুন: 다시 한 번 말해 주세요 (আবার বলুন), 네, 알겠어요 (সংক্ষিপ্ত উত্তর), 여보세요 (ফোন), 어떻게 지내요? (ছোট আলাপ), 들어오세요 (নির্দেশ), 재미있어요 (মতামত)। ৭০% বা তার বেশি স্কোর করলে এই পাঠ পাস।',
    vocabulary: [
      { korean: '다시', romanization: 'dasi', bangla: 'দাসি', english: 'again' },
      { korean: '네', romanization: 'ne', bangla: 'নে', english: 'yes' },
      { korean: '여보세요', romanization: 'yeoboseyo', bangla: 'ইয়োবোসেইও', english: 'hello (on the phone)' },
      { korean: '어떻게', romanization: 'eotteoke', bangla: 'ওত্তোকে', english: 'how' },
      { korean: '날씨', romanization: 'nalssi', bangla: 'নালসসি', english: 'weather' },
      { korean: '들어오세요', romanization: 'deureoseyo', bangla: 'দিউরোসেইও', english: 'please come in' },
      { korean: '앉으세요', romanization: 'anjeuseyo', bangla: 'আনজুসেইও', english: 'please sit' },
      { korean: '재미있어요', romanization: 'jaemiisseoyo', bangla: 'জেমিইসসোইও', english: 'it is fun' },
      { korean: '좋아요', romanization: 'joayo', bangla: 'জোআইও', english: 'I like it' },
      { korean: '같아요', romanization: 'gatayo', bangla: 'গাতাইও', english: 'I think' },
    ],
    examples: [
      { korean: '다시 한 번 말해 주세요.', bangla: 'আরেকবার বলুন।', english: 'Please say it once more.' },
      { korean: '여보세요? 누구세요?', bangla: 'হ্যালো? কে বলছেন?', english: 'Hello? Who is this?' },
      { korean: '어떻게 지내요?', bangla: 'কেমন আছেন?', english: 'How are you?' },
      { korean: '들어오세요.', bangla: 'ভেতরে আসুন।', english: 'Please come in.' },
      { korean: '이 영화는 재미있는 것 같아요.', bangla: 'এই সিনেমাটা মজার মনে হচ্ছে।', english: 'I think this movie is fun.' },
    ],
    dialogue: [
      { speaker: 'A', korean: '여보세요? 누구세요?', english: 'Hello? Who is this?' },
      { speaker: 'B', korean: '저 사미예요. 어떻게 지내요?', english: 'It is Sami. How are you?' },
      { speaker: 'A', korean: '잘 지내요. 잠깐만요... 죄송하지만, 다시 한 번 말해 주세요.', english: 'I am doing well. Just a moment... Sorry, please say it once more.' },
      { speaker: 'B', korean: '네, 저녁에 같이 영화 볼래요? 재미있는 것 같아요.', english: 'Yes, shall we watch a movie together tonight? I think it is fun.' },
    ],
    listeningQuestions: [
      {
        speak: '다시 한 번 말해 주세요.',
        question: 'What does the speaker ask for?',
        options: ['A bill', 'Repetition', 'A seat', 'A map'],
        answer: 1,
      },
      {
        speak: '들어오세요.',
        question: 'What does the speaker ask you to do?',
        options: ['Leave', 'Come in', 'Pay', 'Run'],
        answer: 1,
      },
    ],
    roleplay: {
      scenario: 'A phone call with a friend about watching a movie',
      prompt: 'Answer the phone, ask how your friend is, ask them to repeat, then give your opinion about the film.',
    },
    challenge: { prompt: 'Say “Please say it once more.”', target: '다시 한 번 말해 주세요' },
    writing: {
      prompt: 'Write “How are you?” in Korean.',
      answers: ['어떻게 지내요', '어떻게 지내요?'],
      hint: '어떻게 + 지내요',
    },
    homework: {
      vocabulary: 'Revise all words from Days 43–48. Use the revision list for any you missed.',
      reading: 'Read the examples aloud and translate them into Bangla.',
      listening: 'Listen to the two clips and answer without looking.',
      speaking: 'Hold a 2-minute phone-style conversation with a partner, aloud, covering all six skills.',
    },
  },
];
