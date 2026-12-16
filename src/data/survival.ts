export interface SurvivalPhrase { korean: string; romanization: string; bangla: string; english: string; note?: string; }
export interface SurvivalDialogueLine extends SurvivalPhrase { speaker: string; }
export interface SurvivalQuiz { question: string; options: string[]; answer: number; explanation: string; }
export interface SurvivalScenario {
  id: string; emoji: string; titleKo: string; titleEn: string; summary: string;
  phrases: SurvivalPhrase[]; dialogue: SurvivalDialogueLine[]; tips: string[]; quiz: SurvivalQuiz[];
}
export interface BusanExpression {
  expression: string; standard: string; bangla: string; english: string;
  example: { korean: string; bangla: string; english: string }[];
}
const content ={
  "scenarios": [
    {
      "id": "greetings",
      "emoji": "👋",
      "titleKo": "인사와 자기소개",
      "titleEn": "Greetings & introductions",
      "summary": "ভদ্রভাবে পরিচিত হওয়া ও সাধারণ শুভেচ্ছা",
      "phrases": [
        {
          "korean": "안녕하세요.",
          "romanization": "annyeonghaseyo",
          "bangla": "নমস্কার। / আসসালামু আলাইকুম।",
          "english": "Hello.",
          "note": "Polite greeting; suitable in most situations."
        },
        {
          "korean": "처음 뵙겠습니다.",
          "romanization": "cheoeum boepgetseumnida",
          "bangla": "আপনার সঙ্গে প্রথম দেখা হয়ে ভালো লাগছে।",
          "english": "Nice to meet you.",
          "note": "Formal; useful at a first meeting."
        },
        {
          "korean": "저는 라힘이라고 합니다.",
          "romanization": "jeoneun saipeurago hamnida",
          "bangla": "আমার নাম রহিম।",
          "english": "My name is Rahim.",
          "note": "Replace 라힘 with your own name."
        },
        {
          "korean": "방글라데시에서 왔어요.",
          "romanization": "banggeulladesieseo wasseoyo",
          "bangla": "আমি বাংলাদেশ থেকে এসেছি।",
          "english": "I’m from Bangladesh.",
          "note": "Polite conversational style."
        },
        {
          "korean": "한국어를 조금 할 수 있어요.",
          "romanization": "hangugeoreul jogeum hal su isseoyo",
          "bangla": "আমি অল্প একটু কোরিয়ান বলতে পারি।",
          "english": "I can speak a little Korean.",
          "note": "A useful way to set expectations."
        },
        {
          "korean": "천천히 말씀해 주세요.",
          "romanization": "cheoncheonhi malsseumhae juseyo",
          "bangla": "দয়া করে একটু ধীরে কথা বলবেন?",
          "english": "Please speak slowly.",
          "note": "Polite request."
        },
        {
          "korean": "다시 한 번 말해 주세요.",
          "romanization": "dasi han beon malhae juseyo",
          "bangla": "দয়া করে আরেকবার বলবেন?",
          "english": "Please say that one more time.",
          "note": "Polite request."
        },
        {
          "korean": "만나서 반가워요.",
          "romanization": "mannaseo bangawoyo",
          "bangla": "আপনার সঙ্গে দেখা হয়ে ভালো লাগল।",
          "english": "Nice to meet you.",
          "note": "Polite, friendly expression."
        }
      ],
      "dialogue": [
        {
          "speaker": "Visitor",
          "korean": "안녕하세요.",
          "romanization": "annyeonghaseyo",
          "bangla": "নমস্কার।",
          "english": "Hello."
        },
        {
          "speaker": "Local",
          "korean": "안녕하세요. 처음 뵙겠습니다.",
          "romanization": "annyeonghaseyo. cheoeum boepgetseumnida",
          "bangla": "নমস্কার। আপনার সঙ্গে প্রথম দেখা হয়ে ভালো লাগছে।",
          "english": "Hello. Nice to meet you."
        },
        {
          "speaker": "Visitor",
          "korean": "저는 라힘이라고 합니다.",
          "romanization": "jeoneun saipeurago hamnida",
          "bangla": "আমার নাম রহিম।",
          "english": "My name is Rahim."
        },
        {
          "speaker": "Local",
          "korean": "만나서 반가워요.",
          "romanization": "mannaseo bangawoyo",
          "bangla": "আপনার সঙ্গে দেখা হয়ে ভালো লাগল।",
          "english": "Nice to meet you."
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“안녕하세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "নমস্কার। / আসসালামু আলাইকুম।",
            "আমি বাংলাদেশ থেকে এসেছি।",
            "আমি অল্প একটু কোরিয়ান বলতে পারি।",
            "দয়া করে একটু ধীরে কথা বলবেন?"
          ],
          "answer": 0,
          "explanation": "“안녕하세요.” means “Hello.” — নমস্কার। / আসসালামু আলাইকুম।"
        },
        {
          "question": "“처음 뵙겠습니다.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "আমি অল্প একটু কোরিয়ান বলতে পারি।",
            "আপনার সঙ্গে প্রথম দেখা হয়ে ভালো লাগছে।",
            "দয়া করে একটু ধীরে কথা বলবেন?",
            "দয়া করে আরেকবার বলবেন?"
          ],
          "answer": 1,
          "explanation": "“처음 뵙겠습니다.” means “Nice to meet you.” — আপনার সঙ্গে প্রথম দেখা হয়ে ভালো লাগছে।"
        },
        {
          "question": "“저는 라힘이라고 합니다.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "দয়া করে একটু ধীরে কথা বলবেন?",
            "দয়া করে আরেকবার বলবেন?",
            "আমার নাম রহিম।",
            "আপনার সঙ্গে দেখা হয়ে ভালো লাগল।"
          ],
          "answer": 2,
          "explanation": "“저는 라힘이라고 합니다.” means “My name is Rahim.” — আমার নাম রহিম।"
        }
      ]
    },
    {
      "id": "convenience-store",
      "emoji": "🏪",
      "titleKo": "편의점",
      "titleEn": "Convenience store",
      "summary": "কনভিনিয়েন্স স্টোরে কেনাকাটা",
      "phrases": [
        {
          "korean": "이거 얼마예요?",
          "romanization": "igeo eolmayeyo",
          "bangla": "এটার দাম কত?",
          "english": "How much is this?",
          "note": "Polite shopping question."
        },
        {
          "korean": "봉투 하나 주세요.",
          "romanization": "bongtu hana juseyo",
          "bangla": "একটা ব্যাগ দিন, দয়া করে।",
          "english": "A bag, please.",
          "note": "봉투 may cost extra in Korea."
        },
        {
          "korean": "카드로 결제할게요.",
          "romanization": "kadeuro gyeoljehalgeyo",
          "bangla": "কার্ডে পেমেন্ট করব।",
          "english": "I’ll pay by card.",
          "note": "Natural at checkout."
        },
        {
          "korean": "현금으로 할게요.",
          "romanization": "hyeongeumeuro halgeyo",
          "bangla": "নগদে দেব।",
          "english": "I’ll pay in cash.",
          "note": "Natural at checkout."
        },
        {
          "korean": "영수증 주세요.",
          "romanization": "yeongsujeung juseyo",
          "bangla": "রসিদ দিন, দয়া করে।",
          "english": "A receipt, please.",
          "note": "Polite request."
        },
        {
          "korean": "전자레인지에 데워 주세요.",
          "romanization": "jeonjareinjie dewo juseyo",
          "bangla": "মাইক্রোওয়েভে গরম করে দিন।",
          "english": "Please heat this in the microwave.",
          "note": "Ask staff to heat food."
        },
        {
          "korean": "젓가락 있어요?",
          "romanization": "jeotgarage isseoyo",
          "bangla": "চপস্টিক আছে?",
          "english": "Do you have chopsticks?",
          "note": "Polite question."
        },
        {
          "korean": "이것도 같이 계산해 주세요.",
          "romanization": "igeotdo gachi gyesanhae juseyo",
          "bangla": "এটাও একসঙ্গে হিসাব করে দিন।",
          "english": "Please ring this up too.",
          "note": "Polite request."
        }
      ],
      "dialogue": [
        {
          "speaker": "Staff",
          "korean": "어서 오세요.",
          "romanization": "eoseo oseyo",
          "bangla": "স্বাগতম।",
          "english": "Welcome."
        },
        {
          "speaker": "Customer",
          "korean": "삼각김밥 하나 주세요.",
          "romanization": "samgakgimbap hana juseyo",
          "bangla": "একটা ত্রিভুজ আকৃতির কিমবাপ দিন, দয়া করে।",
          "english": "One triangle kimbap, please."
        },
        {
          "speaker": "Staff",
          "korean": "데워 드릴까요?",
          "romanization": "dewo deurilkkayo",
          "bangla": "গরম করে দেব?",
          "english": "Would you like me to heat it?"
        },
        {
          "speaker": "Customer",
          "korean": "네, 부탁드려요.",
          "romanization": "ne, butakdeuryeoyo",
          "bangla": "জি, দয়া করে গরম করে দিন।",
          "english": "Yes, please."
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“이거 얼마예요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "নগদে দেব।",
            "এটার দাম কত?",
            "রসিদ দিন, দয়া করে।",
            "মাইক্রোওয়েভে গরম করে দিন।"
          ],
          "answer": 1,
          "explanation": "“이거 얼마예요?” means “How much is this?” — এটার দাম কত?"
        },
        {
          "question": "“봉투 하나 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "রসিদ দিন, দয়া করে।",
            "মাইক্রোওয়েভে গরম করে দিন।",
            "একটা ব্যাগ দিন, দয়া করে।",
            "চপস্টিক আছে?"
          ],
          "answer": 2,
          "explanation": "“봉투 하나 주세요.” means “A bag, please.” — একটা ব্যাগ দিন, দয়া করে।"
        },
        {
          "question": "“카드로 결제할게요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "মাইক্রোওয়েভে গরম করে দিন।",
            "চপস্টিক আছে?",
            "এটাও একসঙ্গে হিসাব করে দিন।",
            "কার্ডে পেমেন্ট করব।"
          ],
          "answer": 3,
          "explanation": "“카드로 결제할게요.” means “I’ll pay by card.” — কার্ডে পেমেন্ট করব।"
        }
      ]
    },
    {
      "id": "transit",
      "emoji": "🚇",
      "titleKo": "지하철과 버스",
      "titleEn": "Subway & bus",
      "summary": "সাবওয়ে ও বাসে চলাচল",
      "phrases": [
        {
          "korean": "이 역은 몇 호선이에요?",
          "romanization": "i yeogeun myeot hoseonieyo",
          "bangla": "এই স্টেশনটি কোন লাইনে?",
          "english": "Which subway line is this station on?",
          "note": "Polite question."
        },
        {
          "korean": "시청역에 가려면 어디에서 갈아타요?",
          "romanization": "sicheongyeoge garyeomyeon eodieseo garatayo",
          "bangla": "সিটি হল স্টেশনে যেতে কোথায় লাইন বদলাব?",
          "english": "Where should I transfer to get to City Hall Station?",
          "note": "Replace the destination as needed."
        },
        {
          "korean": "이 버스는 부산역에 가요?",
          "romanization": "i beoseuneun busanyeoge gayo",
          "bangla": "এই বাস কি বুসান স্টেশনে যায়?",
          "english": "Does this bus go to Busan Station?",
          "note": "Polite question."
        },
        {
          "korean": "교통카드 충전하고 싶어요.",
          "romanization": "gyotongkadeu chungjeonhago sipeoyo",
          "bangla": "আমি ট্রান্সপোর্ট কার্ডে টাকা ভরতে চাই।",
          "english": "I’d like to top up my transit card.",
          "note": "Useful at a station kiosk."
        },
        {
          "korean": "내릴 곳을 놓쳤어요.",
          "romanization": "naeril goseul nochyeosseoyo",
          "bangla": "আমি নামার জায়গাটা মিস করেছি।",
          "english": "I missed my stop.",
          "note": "Polite, natural statement."
        },
        {
          "korean": "출구가 몇 번이에요?",
          "romanization": "chulguga myeot beonieyo",
          "bangla": "কোন নম্বর এক্সিট?",
          "english": "Which exit number is it?",
          "note": "Polite question."
        },
        {
          "korean": "여기서 내려 주세요.",
          "romanization": "yeogiseo naeryeo juseyo",
          "bangla": "দয়া করে আমাকে এখানে নামিয়ে দিন।",
          "english": "Please let me off here.",
          "note": "Also useful in a taxi; polite request."
        },
        {
          "korean": "이 방향이 맞아요?",
          "romanization": "i banghyangi majayo",
          "bangla": "এটাই কি সঠিক দিক?",
          "english": "Is this the right direction?",
          "note": "Polite question."
        }
      ],
      "dialogue": [
        {
          "speaker": "Passenger",
          "korean": "부산역에 가려면 어디로 가야 해요?",
          "romanization": "busanyeoge garyeomyeon eodiro gaya haeyo",
          "bangla": "বুসান স্টেশনে যেতে কোন দিকে যেতে হবে?",
          "english": "Which way should I go to Busan Station?"
        },
        {
          "speaker": "Local",
          "korean": "1호선을 타시면 돼요.",
          "romanization": "il-hoseoneul tasimyeon dwaeyo",
          "bangla": "১ নম্বর লাইন ধরলেই হবে।",
          "english": "Take Line 1."
        },
        {
          "speaker": "Passenger",
          "korean": "몇 번 출구로 나가야 해요?",
          "romanization": "myeot beon chulguro nagaya haeyo",
          "bangla": "কোন নম্বর এক্সিট দিয়ে বের হব?",
          "english": "Which exit should I use?"
        },
        {
          "speaker": "Local",
          "korean": "3번 출구로 나가세요.",
          "romanization": "sam-beon chulguro nagaseyo",
          "bangla": "৩ নম্বর এক্সিট দিয়ে বের হন।",
          "english": "Use Exit 3."
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“이 역은 몇 호선이에요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "আমি ট্রান্সপোর্ট কার্ডে টাকা ভরতে চাই।",
            "আমি নামার জায়গাটা মিস করেছি।",
            "এই স্টেশনটি কোন লাইনে?",
            "কোন নম্বর এক্সিট?"
          ],
          "answer": 2,
          "explanation": "“이 역은 몇 호선이에요?” means “Which subway line is this station on?” — এই স্টেশনটি কোন লাইনে?"
        },
        {
          "question": "“시청역에 가려면 어디에서 갈아타요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "আমি নামার জায়গাটা মিস করেছি।",
            "কোন নম্বর এক্সিট?",
            "দয়া করে আমাকে এখানে নামিয়ে দিন।",
            "সিটি হল স্টেশনে যেতে কোথায় লাইন বদলাব?"
          ],
          "answer": 3,
          "explanation": "“시청역에 가려면 어디에서 갈아타요?” means “Where should I transfer to get to City Hall Station?” — সিটি হল স্টেশনে যেতে কোথায় লাইন বদলাব?"
        },
        {
          "question": "“이 버스는 부산역에 가요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "এই বাস কি বুসান স্টেশনে যায়?",
            "কোন নম্বর এক্সিট?",
            "দয়া করে আমাকে এখানে নামিয়ে দিন।",
            "এটাই কি সঠিক দিক?"
          ],
          "answer": 0,
          "explanation": "“이 버스는 부산역에 가요?” means “Does this bus go to Busan Station?” — এই বাস কি বুসান স্টেশনে যায়?"
        }
      ]
    },
    {
      "id": "taxi",
      "emoji": "🚕",
      "titleKo": "택시",
      "titleEn": "Taxi",
      "summary": "ট্যাক্সিতে গন্তব্য ও ভাড়া নিয়ে কথা বলা",
      "phrases": [
        {
          "korean": "부산역까지 가 주세요.",
          "romanization": "busanyeokkkaji ga juseyo",
          "bangla": "দয়া করে বুসান স্টেশন পর্যন্ত যাবেন।",
          "english": "Please take me to Busan Station.",
          "note": "Polite instruction to the driver."
        },
        {
          "korean": "여기 주소로 가 주세요.",
          "romanization": "yeogi jusoro ga juseyo",
          "bangla": "দয়া করে এই ঠিকানায় যাবেন।",
          "english": "Please go to this address.",
          "note": "Show the address on your phone."
        },
        {
          "korean": "여기에서 세워 주세요.",
          "romanization": "yeogieseo sewo juseyo",
          "bangla": "দয়া করে এখানে থামাবেন।",
          "english": "Please stop here.",
          "note": "Polite request."
        },
        {
          "korean": "미터로 계산해 주세요.",
          "romanization": "miteoro gyesanhae juseyo",
          "bangla": "দয়া করে মিটার অনুযায়ী যাবেন।",
          "english": "Please use the meter.",
          "note": "Clear, polite request."
        },
        {
          "korean": "현금 말고 카드로 낼게요.",
          "romanization": "hyeongeum malgo kadeuro naelgeyo",
          "bangla": "নগদ নয়, কার্ডে দেব।",
          "english": "I’ll pay by card, not cash.",
          "note": "Polite conversational style."
        },
        {
          "korean": "길이 많이 막히네요.",
          "romanization": "giri mani makhineyo",
          "bangla": "রাস্তায় বেশ যানজট।",
          "english": "There’s a lot of traffic.",
          "note": "Natural small talk."
        },
        {
          "korean": "목적지까지 얼마나 걸려요?",
          "romanization": "mokjeokjikkaji eolmana geollyeoyo",
          "bangla": "গন্তব্যে পৌঁছাতে কতক্ষণ লাগবে?",
          "english": "How long will it take to reach the destination?",
          "note": "Polite question."
        },
        {
          "korean": "영수증 받을 수 있을까요?",
          "romanization": "yeongsujeung badeul su isseulkkayo",
          "bangla": "আমি কি রসিদ পেতে পারি?",
          "english": "Could I get a receipt?",
          "note": "Soft, polite request."
        }
      ],
      "dialogue": [
        {
          "speaker": "Passenger",
          "korean": "부산역까지 가 주세요.",
          "romanization": "busanyeokkkaji ga juseyo",
          "bangla": "দয়া করে বুসান স্টেশন পর্যন্ত যাবেন।",
          "english": "Please take me to Busan Station."
        },
        {
          "speaker": "Driver",
          "korean": "네, 알겠습니다.",
          "romanization": "ne, algesseumnida",
          "bangla": "জি, ঠিক আছে।",
          "english": "Yes, understood."
        },
        {
          "speaker": "Passenger",
          "korean": "큰길로 가 주세요.",
          "romanization": "keun-gillo ga juseyo",
          "bangla": "দয়া করে বড় রাস্তা দিয়ে যাবেন।",
          "english": "Please take the main road."
        },
        {
          "speaker": "Driver",
          "korean": "네. 안전벨트 매 주세요.",
          "romanization": "ne. anjeonbelteu mae juseyo",
          "bangla": "জি। দয়া করে সিটবেল্ট বাঁধুন।",
          "english": "Sure. Please fasten your seat belt."
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“부산역까지 가 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "দয়া করে মিটার অনুযায়ী যাবেন।",
            "নগদ নয়, কার্ডে দেব।",
            "রাস্তায় বেশ যানজট।",
            "দয়া করে বুসান স্টেশন পর্যন্ত যাবেন।"
          ],
          "answer": 3,
          "explanation": "“부산역까지 가 주세요.” means “Please take me to Busan Station.” — দয়া করে বুসান স্টেশন পর্যন্ত যাবেন।"
        },
        {
          "question": "“여기 주소로 가 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "দয়া করে এই ঠিকানায় যাবেন।",
            "নগদ নয়, কার্ডে দেব।",
            "রাস্তায় বেশ যানজট।",
            "গন্তব্যে পৌঁছাতে কতক্ষণ লাগবে?"
          ],
          "answer": 0,
          "explanation": "“여기 주소로 가 주세요.” means “Please go to this address.” — দয়া করে এই ঠিকানায় যাবেন।"
        },
        {
          "question": "“여기에서 세워 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "রাস্তায় বেশ যানজট।",
            "দয়া করে এখানে থামাবেন।",
            "গন্তব্যে পৌঁছাতে কতক্ষণ লাগবে?",
            "আমি কি রসিদ পেতে পারি?"
          ],
          "answer": 1,
          "explanation": "“여기에서 세워 주세요.” means “Please stop here.” — দয়া করে এখানে থামাবেন।"
        }
      ]
    },
    {
      "id": "restaurant",
      "emoji": "🍲",
      "titleKo": "식당에서 주문하기",
      "titleEn": "Restaurant ordering",
      "summary": "রেস্তোরাঁয় খাবার অর্ডার ও অনুরোধ",
      "phrases": [
        {
          "korean": "메뉴판 주세요.",
          "romanization": "menyupan juseyo",
          "bangla": "মেনুটা দিন, দয়া করে।",
          "english": "The menu, please.",
          "note": "Polite request."
        },
        {
          "korean": "이거 하나 주세요.",
          "romanization": "igeo hana juseyo",
          "bangla": "এটা একটা দিন, দয়া করে।",
          "english": "One of these, please.",
          "note": "Point to the dish if needed."
        },
        {
          "korean": "추천 메뉴가 뭐예요?",
          "romanization": "chucheon menyuga mwoyeyo",
          "bangla": "আপনাদের জনপ্রিয় খাবার কোনটা?",
          "english": "What do you recommend?",
          "note": "Polite question."
        },
        {
          "korean": "맵지 않게 해 주세요.",
          "romanization": "maepji anke hae juseyo",
          "bangla": "দয়া করে ঝাল কম দিয়ে বানাবেন।",
          "english": "Please make it not spicy.",
          "note": "A request; kitchens may not always be able to adjust."
        },
        {
          "korean": "물 좀 주세요.",
          "romanization": "mul jom juseyo",
          "bangla": "একটু পানি দিন, দয়া করে।",
          "english": "Some water, please.",
          "note": "Polite request."
        },
        {
          "korean": "고기 안 들어간 음식 있어요?",
          "romanization": "gogi an deureogan eumsik isseoyo",
          "bangla": "মাংস ছাড়া কোনো খাবার আছে?",
          "english": "Do you have a dish without meat?",
          "note": "Ask clearly about ingredients."
        },
        {
          "korean": "계산해 주세요.",
          "romanization": "gyesanhae juseyo",
          "bangla": "বিলটা করে দিন, দয়া করে।",
          "english": "The bill, please.",
          "note": "Polite request."
        },
        {
          "korean": "포장해 주세요.",
          "romanization": "pojanghae juseyo",
          "bangla": "প্যাক করে দিন, দয়া করে।",
          "english": "Please pack it to go.",
          "note": "Polite request."
        }
      ],
      "dialogue": [
        {
          "speaker": "Staff",
          "korean": "어서 오세요. 몇 분이세요?",
          "romanization": "eoseo oseyo. myeot bun-iseyo",
          "bangla": "স্বাগতম। আপনারা কয়জন?",
          "english": "Welcome. How many people?"
        },
        {
          "speaker": "Customer",
          "korean": "두 명이에요.",
          "romanization": "du myeong-ieyo",
          "bangla": "আমরা দুজন।",
          "english": "There are two of us."
        },
        {
          "speaker": "Staff",
          "korean": "이쪽으로 앉으세요.",
          "romanization": "ijjogeuro anjeuseyo",
          "bangla": "এদিকে বসুন।",
          "english": "Please sit over here."
        },
        {
          "speaker": "Customer",
          "korean": "불고기 2인분 주세요.",
          "romanization": "bulgogi i-inbun juseyo",
          "bangla": "দুইজনের জন্য বুলগোগি দিন, দয়া করে।",
          "english": "Two servings of bulgogi, please."
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“메뉴판 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "মেনুটা দিন, দয়া করে।",
            "দয়া করে ঝাল কম দিয়ে বানাবেন।",
            "একটু পানি দিন, দয়া করে।",
            "মাংস ছাড়া কোনো খাবার আছে?"
          ],
          "answer": 0,
          "explanation": "“메뉴판 주세요.” means “The menu, please.” — মেনুটা দিন, দয়া করে।"
        },
        {
          "question": "“이거 하나 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "একটু পানি দিন, দয়া করে।",
            "এটা একটা দিন, দয়া করে।",
            "মাংস ছাড়া কোনো খাবার আছে?",
            "বিলটা করে দিন, দয়া করে।"
          ],
          "answer": 1,
          "explanation": "“이거 하나 주세요.” means “One of these, please.” — এটা একটা দিন, দয়া করে।"
        },
        {
          "question": "“추천 메뉴가 뭐예요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "মাংস ছাড়া কোনো খাবার আছে?",
            "বিলটা করে দিন, দয়া করে।",
            "আপনাদের জনপ্রিয় খাবার কোনটা?",
            "প্যাক করে দিন, দয়া করে।"
          ],
          "answer": 2,
          "explanation": "“추천 메뉴가 뭐예요?” means “What do you recommend?” — আপনাদের জনপ্রিয় খাবার কোনটা?"
        }
      ]
    },
    {
      "id": "cafe",
      "emoji": "☕",
      "titleKo": "카페",
      "titleEn": "Cafe",
      "summary": "ক্যাফেতে পানীয় অর্ডার ও বসার জায়গা",
      "phrases": [
        {
          "korean": "아이스 아메리카노 한 잔 주세요.",
          "romanization": "aiseu amerikano han jan juseyo",
          "bangla": "এক কাপ আইস আমেরিকানো দিন।",
          "english": "One iced Americano, please.",
          "note": "잔 is the counter for a cup/glass."
        },
        {
          "korean": "따뜻한 라테로 주세요.",
          "romanization": "ttatteuthan latero juseyo",
          "bangla": "গরম লাতে দিন, দয়া করে।",
          "english": "A hot latte, please.",
          "note": "Polite request."
        },
        {
          "korean": "디카페인으로 가능해요?",
          "romanization": "dikapeineuro ganeunghaeyo",
          "bangla": "ডিক্যাফ কফি পাওয়া যাবে?",
          "english": "Is decaf available?",
          "note": "Polite question."
        },
        {
          "korean": "여기서 마실게요.",
          "romanization": "yeogiseo masilgeyo",
          "bangla": "এখানেই খাব।",
          "english": "I’ll have it here.",
          "note": "At cafés, contrast with takeout."
        },
        {
          "korean": "테이크아웃할게요.",
          "romanization": "teikeuaut halgeyo",
          "bangla": "প্যাক করে নিয়ে যাব।",
          "english": "I’ll take it to go.",
          "note": "Common Konglish expression."
        },
        {
          "korean": "얼음 조금만 넣어 주세요.",
          "romanization": "eoreum jogeumman neoeo juseyo",
          "bangla": "বরফ একটু কম দেবেন, দয়া করে।",
          "english": "Please add just a little ice.",
          "note": "Polite customization."
        },
        {
          "korean": "와이파이 비밀번호가 뭐예요?",
          "romanization": "waipai bimilbeonhoga mwoyeyo",
          "bangla": "ওয়াই-ফাই পাসওয়ার্ড কী?",
          "english": "What’s the Wi-Fi password?",
          "note": "Polite question."
        },
        {
          "korean": "콘센트가 있는 자리가 있어요?",
          "romanization": "konsenteuga inneun jariga isseoyo",
          "bangla": "প্লাগ দেওয়ার মতো আসন আছে?",
          "english": "Is there a seat near an outlet?",
          "note": "Polite question."
        }
      ],
      "dialogue": [
        {
          "speaker": "Customer",
          "korean": "아이스 아메리카노 한 잔 주세요.",
          "romanization": "aiseu amerikano han jan juseyo",
          "bangla": "এক কাপ আইস আমেরিকানো দিন।",
          "english": "One iced Americano, please."
        },
        {
          "speaker": "Staff",
          "korean": "드시고 가세요?",
          "romanization": "deusigo gaseyo",
          "bangla": "এখানে খাবেন, নাকি নিয়ে যাবেন?",
          "english": "For here or to go?"
        },
        {
          "speaker": "Customer",
          "korean": "테이크아웃할게요.",
          "romanization": "teikeuaut halgeyo",
          "bangla": "প্যাক করে নিয়ে যাব।",
          "english": "I’ll take it to go."
        },
        {
          "speaker": "Staff",
          "korean": "네, 잠시만 기다려 주세요.",
          "romanization": "ne, jamsiman gidaryeo juseyo",
          "bangla": "জি, একটু অপেক্ষা করুন।",
          "english": "Okay, please wait a moment."
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“아이스 아메리카노 한 잔 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "এখানেই খাব।",
            "এক কাপ আইস আমেরিকানো দিন।",
            "প্যাক করে নিয়ে যাব।",
            "বরফ একটু কম দেবেন, দয়া করে।"
          ],
          "answer": 1,
          "explanation": "“아이스 아메리카노 한 잔 주세요.” means “One iced Americano, please.” — এক কাপ আইস আমেরিকানো দিন।"
        },
        {
          "question": "“따뜻한 라테로 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "প্যাক করে নিয়ে যাব।",
            "বরফ একটু কম দেবেন, দয়া করে।",
            "গরম লাতে দিন, দয়া করে।",
            "ওয়াই-ফাই পাসওয়ার্ড কী?"
          ],
          "answer": 2,
          "explanation": "“따뜻한 라테로 주세요.” means “A hot latte, please.” — গরম লাতে দিন, দয়া করে।"
        },
        {
          "question": "“디카페인으로 가능해요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "বরফ একটু কম দেবেন, দয়া করে।",
            "ওয়াই-ফাই পাসওয়ার্ড কী?",
            "প্লাগ দেওয়ার মতো আসন আছে?",
            "ডিক্যাফ কফি পাওয়া যাবে?"
          ],
          "answer": 3,
          "explanation": "“디카페인으로 가능해요?” means “Is decaf available?” — ডিক্যাফ কফি পাওয়া যাবে?"
        }
      ]
    },
    {
      "id": "shopping",
      "emoji": "🛍️",
      "titleKo": "쇼핑과 자갈치시장",
      "titleEn": "Shopping & Jagalchi Market",
      "summary": "দোকান ও জগালচি বাজারে দরদাম/কেনাকাটা",
      "phrases": [
        {
          "korean": "이거 입어 봐도 돼요?",
          "romanization": "igeo ibeobwado dwaeyo",
          "bangla": "এটা পরে দেখতে পারি?",
          "english": "Can I try this on?",
          "note": "Polite permission question."
        },
        {
          "korean": "다른 색상 있어요?",
          "romanization": "dareun saeksang isseoyo",
          "bangla": "অন্য রং আছে?",
          "english": "Do you have another colour?",
          "note": "Polite question."
        },
        {
          "korean": "더 작은 사이즈 있어요?",
          "romanization": "deo jageun saijeu isseoyo",
          "bangla": "আরও ছোট সাইজ আছে?",
          "english": "Do you have a smaller size?",
          "note": "Polite question."
        },
        {
          "korean": "조금 깎아 주실 수 있어요?",
          "romanization": "jogeum kkakka jusil su isseoyo",
          "bangla": "একটু দাম কমাতে পারবেন?",
          "english": "Could you lower the price a little?",
          "note": "Soft bargaining; not suitable everywhere."
        },
        {
          "korean": "이거 1킬로에 얼마예요?",
          "romanization": "igeo il-killoe eolmayeyo",
          "bangla": "এটা কত কেজি?",
          "english": "How many kilograms is this?",
          "note": "Useful at a market."
        },
        {
          "korean": "손질해 주실 수 있어요?",
          "romanization": "sonjilhae jusil su isseoyo",
          "bangla": "এটা পরিষ্কার/কেটে দিতে পারবেন?",
          "english": "Could you clean/prepare this for me?",
          "note": "Useful when buying seafood; confirm what preparation is included."
        },
        {
          "korean": "카드 돼요?",
          "romanization": "kadeu dwaeyo",
          "bangla": "কার্ডে পেমেন্ট করা যাবে?",
          "english": "Can I pay by card?",
          "note": "Casual-polite spoken question."
        },
        {
          "korean": "포장해 주세요.",
          "romanization": "pojanghae juseyo",
          "bangla": "প্যাক করে দিন, দয়া করে।",
          "english": "Please pack it.",
          "note": "Polite request."
        }
      ],
      "dialogue": [
        {
          "speaker": "Customer",
          "korean": "이거 얼마예요?",
          "romanization": "igeo eolmayeyo",
          "bangla": "এটার দাম কত?",
          "english": "How much is this?"
        },
        {
          "speaker": "Seller",
          "korean": "한 개에 만 원이에요.",
          "romanization": "han gaee man won-ieyo",
          "bangla": "একটার দাম ১০,০০০ ওন।",
          "english": "It’s 10,000 won each."
        },
        {
          "speaker": "Customer",
          "korean": "조금 깎아 주실 수 있어요?",
          "romanization": "jogeum kkakka jusil su isseoyo",
          "bangla": "একটু দাম কমাতে পারবেন?",
          "english": "Could you lower the price a little?"
        },
        {
          "speaker": "Seller",
          "korean": "네, 구천 원에 드릴게요.",
          "romanization": "ne, gucheon wone deurilgeyo",
          "bangla": "জি, ৯,০০০ ওনে দিয়ে দেব।",
          "english": "Sure, I can do 9,000 won."
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“이거 입어 봐도 돼요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "একটু দাম কমাতে পারবেন?",
            "এটা কত কেজি?",
            "এটা পরে দেখতে পারি?",
            "এটা পরিষ্কার/কেটে দিতে পারবেন?"
          ],
          "answer": 2,
          "explanation": "“이거 입어 봐도 돼요?” means “Can I try this on?” — এটা পরে দেখতে পারি?"
        },
        {
          "question": "“다른 색상 있어요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "এটা কত কেজি?",
            "এটা পরিষ্কার/কেটে দিতে পারবেন?",
            "কার্ডে পেমেন্ট করা যাবে?",
            "অন্য রং আছে?"
          ],
          "answer": 3,
          "explanation": "“다른 색상 있어요?” means “Do you have another colour?” — অন্য রং আছে?"
        },
        {
          "question": "“더 작은 사이즈 있어요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "আরও ছোট সাইজ আছে?",
            "এটা পরিষ্কার/কেটে দিতে পারবেন?",
            "কার্ডে পেমেন্ট করা যাবে?",
            "প্যাক করে দিন, দয়া করে।"
          ],
          "answer": 0,
          "explanation": "“더 작은 사이즈 있어요?” means “Do you have a smaller size?” — আরও ছোট সাইজ আছে?"
        }
      ]
    },
    {
      "id": "health",
      "emoji": "💊",
      "titleKo": "약국과 병원",
      "titleEn": "Pharmacy & hospital",
      "summary": "ওষুধের দোকান ও হাসপাতালে প্রয়োজনীয় কথা",
      "phrases": [
        {
          "korean": "감기약이 필요해요.",
          "romanization": "gamgiyak-i piryohaeyo",
          "bangla": "আমার সর্দি-কাশির ওষুধ দরকার।",
          "english": "I need cold medicine.",
          "note": "Tell the pharmacist your symptoms and allergies."
        },
        {
          "korean": "두통이 있어요.",
          "romanization": "dutongi isseoyo",
          "bangla": "আমার মাথাব্যথা করছে।",
          "english": "I have a headache.",
          "note": "Polite symptom statement."
        },
        {
          "korean": "목이 아파요.",
          "romanization": "mogi apayo",
          "bangla": "আমার গলা ব্যথা করছে।",
          "english": "I have a sore throat.",
          "note": "Polite symptom statement."
        },
        {
          "korean": "열이 나는 것 같아요.",
          "romanization": "yeori naneun geot gatayo",
          "bangla": "মনে হচ্ছে আমার জ্বর এসেছে।",
          "english": "I think I have a fever.",
          "note": "Polite symptom statement."
        },
        {
          "korean": "하루에 몇 번 먹어요?",
          "romanization": "harue myeot beon meogeoyo",
          "bangla": "দিনে কয়বার খেতে হবে?",
          "english": "How many times a day should I take it?",
          "note": "Ask the pharmacist to explain dosage."
        },
        {
          "korean": "식사 전에 먹어요, 후에 먹어요?",
          "romanization": "siksa jeone meogeoyo, hue meogeoyo",
          "bangla": "খাবারের আগে খাব, নাকি পরে?",
          "english": "Should I take it before or after meals?",
          "note": "Polite question."
        },
        {
          "korean": "알레르기가 있어요.",
          "romanization": "allereugiga isseoyo",
          "bangla": "আমার অ্যালার্জি আছে।",
          "english": "I have an allergy.",
          "note": "Name the allergen if possible."
        },
        {
          "korean": "응급실은 어디예요?",
          "romanization": "eunggeupsireun eodiyeyo",
          "bangla": "জরুরি বিভাগ কোথায়?",
          "english": "Where is the emergency room?",
          "note": "For urgent care; call 119 for emergencies."
        }
      ],
      "dialogue": [
        {
          "speaker": "Pharmacist",
          "korean": "어디가 아프세요?",
          "romanization": "eodiga apeuseyo",
          "bangla": "কোথায় ব্যথা করছে?",
          "english": "Where does it hurt?"
        },
        {
          "speaker": "Customer",
          "korean": "목이 아파요.",
          "romanization": "mogi apayo",
          "bangla": "আমার গলা ব্যথা করছে।",
          "english": "I have a sore throat."
        },
        {
          "speaker": "Pharmacist",
          "korean": "약을 드릴게요.",
          "romanization": "yageul deurilgeyo",
          "bangla": "আমি আপনাকে ওষুধ দিচ্ছি।",
          "english": "I’ll give you some medicine."
        },
        {
          "speaker": "Customer",
          "korean": "하루에 몇 번 먹어요?",
          "romanization": "harue myeot beon meogeoyo",
          "bangla": "দিনে কয়বার খেতে হবে?",
          "english": "How many times a day should I take it?"
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“감기약이 필요해요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "মনে হচ্ছে আমার জ্বর এসেছে।",
            "দিনে কয়বার খেতে হবে?",
            "খাবারের আগে খাব, নাকি পরে?",
            "আমার সর্দি-কাশির ওষুধ দরকার।"
          ],
          "answer": 3,
          "explanation": "“감기약이 필요해요.” means “I need cold medicine.” — আমার সর্দি-কাশির ওষুধ দরকার।"
        },
        {
          "question": "“두통이 있어요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "আমার মাথাব্যথা করছে।",
            "দিনে কয়বার খেতে হবে?",
            "খাবারের আগে খাব, নাকি পরে?",
            "আমার অ্যালার্জি আছে।"
          ],
          "answer": 0,
          "explanation": "“두통이 있어요.” means “I have a headache.” — আমার মাথাব্যথা করছে।"
        },
        {
          "question": "“목이 아파요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "খাবারের আগে খাব, নাকি পরে?",
            "আমার গলা ব্যথা করছে।",
            "আমার অ্যালার্জি আছে।",
            "জরুরি বিভাগ কোথায়?"
          ],
          "answer": 1,
          "explanation": "“목이 아파요.” means “I have a sore throat.” — আমার গলা ব্যথা করছে।"
        }
      ]
    },
    {
      "id": "housing",
      "emoji": "🏠",
      "titleKo": "집, 택배와 집주인",
      "titleEn": "Home, delivery & landlord",
      "summary": "বাসা, ডেলিভারি ও বাড়িওয়ালার সঙ্গে কথা",
      "phrases": [
        {
          "korean": "택배가 어디에 있어요?",
          "romanization": "taekbaega eodie isseoyo",
          "bangla": "আমার পার্সেল কোথায় আছে?",
          "english": "Where is my package?",
          "note": "Polite question."
        },
        {
          "korean": "문 앞에 놓아 주세요.",
          "romanization": "mun ape noa juseyo",
          "bangla": "দরজার সামনে রেখে দিন, দয়া করে।",
          "english": "Please leave it in front of the door.",
          "note": "Common delivery instruction."
        },
        {
          "korean": "지금 집에 없어요.",
          "romanization": "jigeum jibe eopseoyo",
          "bangla": "আমি এখন বাসায় নেই।",
          "english": "I’m not home right now.",
          "note": "Polite statement."
        },
        {
          "korean": "몇 시에 오실 수 있어요?",
          "romanization": "myeot sie osil su isseoyo",
          "bangla": "আপনি কয়টায় আসতে পারবেন?",
          "english": "What time can you come?",
          "note": "Honorific 오실 for the visitor."
        },
        {
          "korean": "수도에 문제가 있어요.",
          "romanization": "sudo-e munjega isseoyo",
          "bangla": "পানির লাইনে সমস্যা হয়েছে।",
          "english": "There’s a problem with the water supply.",
          "note": "Polite statement to landlord/manager."
        },
        {
          "korean": "난방이 작동하지 않아요.",
          "romanization": "nanbangi jakdonghaji anayo",
          "bangla": "হিটিং কাজ করছে না।",
          "english": "The heating isn’t working.",
          "note": "Polite maintenance report."
        },
        {
          "korean": "수리해 주실 수 있을까요?",
          "romanization": "surihae jusil su isseulkkayo",
          "bangla": "আপনি কি এটা মেরামত করে দিতে পারবেন?",
          "english": "Could you arrange a repair?",
          "note": "Soft, polite request."
        },
        {
          "korean": "관리비에 뭐가 포함돼요?",
          "romanization": "gwanribi-e mwoga poham dwaeyo",
          "bangla": "বাড়ির ম্যানেজমেন্ট ফি-তে কী কী অন্তর্ভুক্ত?",
          "english": "What is included in the building maintenance fee?",
          "note": "Useful before signing a housing agreement."
        }
      ],
      "dialogue": [
        {
          "speaker": "Delivery worker",
          "korean": "택배가 왔어요.",
          "romanization": "taekbaega wasseoyo",
          "bangla": "আপনার পার্সেল এসেছে।",
          "english": "Your package has arrived."
        },
        {
          "speaker": "Resident",
          "korean": "문 앞에 놓아 주세요.",
          "romanization": "mun ape noa juseyo",
          "bangla": "দরজার সামনে রেখে দিন, দয়া করে।",
          "english": "Please leave it in front of the door."
        },
        {
          "speaker": "Delivery worker",
          "korean": "네, 알겠습니다.",
          "romanization": "ne, algesseumnida",
          "bangla": "জি, ঠিক আছে।",
          "english": "Okay, understood."
        },
        {
          "speaker": "Resident",
          "korean": "감사합니다.",
          "romanization": "gamsahamnida",
          "bangla": "ধন্যবাদ।",
          "english": "Thank you."
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“택배가 어디에 있어요?” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "আমার পার্সেল কোথায় আছে?",
            "আপনি কয়টায় আসতে পারবেন?",
            "পানির লাইনে সমস্যা হয়েছে।",
            "হিটিং কাজ করছে না।"
          ],
          "answer": 0,
          "explanation": "“택배가 어디에 있어요?” means “Where is my package?” — আমার পার্সেল কোথায় আছে?"
        },
        {
          "question": "“문 앞에 놓아 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "পানির লাইনে সমস্যা হয়েছে।",
            "দরজার সামনে রেখে দিন, দয়া করে।",
            "হিটিং কাজ করছে না।",
            "আপনি কি এটা মেরামত করে দিতে পারবেন?"
          ],
          "answer": 1,
          "explanation": "“문 앞에 놓아 주세요.” means “Please leave it in front of the door.” — দরজার সামনে রেখে দিন, দয়া করে।"
        },
        {
          "question": "“지금 집에 없어요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "হিটিং কাজ করছে না।",
            "আপনি কি এটা মেরামত করে দিতে পারবেন?",
            "আমি এখন বাসায় নেই।",
            "বাড়ির ম্যানেজমেন্ট ফি-তে কী কী অন্তর্ভুক্ত?"
          ],
          "answer": 2,
          "explanation": "“지금 집에 없어요.” means “I’m not home right now.” — আমি এখন বাসায় নেই।"
        }
      ]
    },
    {
      "id": "emergency",
      "emoji": "🆘",
      "titleKo": "긴급 상황과 도움 요청",
      "titleEn": "Emergencies & asking for help",
      "summary": "জরুরি অবস্থায় সাহায্য চাওয়া",
      "phrases": [
        {
          "korean": "도와주세요!",
          "romanization": "dowajuseyo",
          "bangla": "দয়া করে সাহায্য করুন!",
          "english": "Please help me!",
          "note": "Polite urgent request."
        },
        {
          "korean": "경찰을 불러 주세요.",
          "romanization": "gyeongchareul bulleo juseyo",
          "bangla": "দয়া করে পুলিশ ডাকুন।",
          "english": "Please call the police.",
          "note": "Polite urgent request."
        },
        {
          "korean": "구급차를 불러 주세요.",
          "romanization": "gugeupchareul bulleo juseyo",
          "bangla": "দয়া করে অ্যাম্বুলেন্স ডাকুন।",
          "english": "Please call an ambulance.",
          "note": "Polite urgent request."
        },
        {
          "korean": "길을 잃어버렸어요.",
          "romanization": "gireul ireobeoryeosseoyo",
          "bangla": "আমি পথ হারিয়ে ফেলেছি।",
          "english": "I’m lost.",
          "note": "Polite statement."
        },
        {
          "korean": "휴대전화를 잃어버렸어요.",
          "romanization": "hyudaejeonhwareul ireobeoryeosseoyo",
          "bangla": "আমার মোবাইল ফোন হারিয়ে গেছে।",
          "english": "I lost my mobile phone.",
          "note": "Polite statement."
        },
        {
          "korean": "여권을 도난당했어요.",
          "romanization": "yeogwoneul donandanghaesseoyo",
          "bangla": "আমার পাসপোর্ট চুরি হয়েছে।",
          "english": "My passport has been stolen.",
          "note": "Report to police/embassy."
        },
        {
          "korean": "영어 할 수 있는 분 계세요?",
          "romanization": "yeongeo hal su inneun bun gyeseyo",
          "bangla": "এখানে কি কেউ ইংরেজি বলতে পারেন?",
          "english": "Is there someone who can speak English?",
          "note": "Polite way to ask for an English speaker."
        },
        {
          "korean": "119에 전화해 주세요.",
          "romanization": "il-il-gu-e jeonhwahae juseyo",
          "bangla": "দয়া করে ১১৯ নম্বরে ফোন করুন।",
          "english": "Please call 119.",
          "note": "119 is Korea’s fire/ambulance emergency number."
        }
      ],
      "dialogue": [
        {
          "speaker": "Person",
          "korean": "도와주세요!",
          "romanization": "dowajuseyo",
          "bangla": "দয়া করে সাহায্য করুন!",
          "english": "Please help me!"
        },
        {
          "speaker": "Local",
          "korean": "무슨 일이에요?",
          "romanization": "museun ir-ieyo",
          "bangla": "কী হয়েছে?",
          "english": "What happened?"
        },
        {
          "speaker": "Person",
          "korean": "길을 잃어버렸어요.",
          "romanization": "gireul ireobeoryeosseoyo",
          "bangla": "আমি পথ হারিয়ে ফেলেছি।",
          "english": "I’m lost."
        },
        {
          "speaker": "Local",
          "korean": "경찰서까지 안내해 드릴게요.",
          "romanization": "gyeongchalseokkaji annaehae deurilgeyo",
          "bangla": "আমি আপনাকে থানায় যাওয়ার পথ দেখিয়ে দিচ্ছি।",
          "english": "I’ll guide you to the police station."
        }
      ],
      "tips": [
        "অপরিচিত ব্যক্তি বা কর্মীদের সঙ্গে 요-সমাপ্ত ভদ্র ভাষা ব্যবহার করুন।",
        "কথা বুঝতে না পারলে হাসিমুখে 다시 한 번 말해 주세요 বলুন।",
        "দরকারি ঠিকানা বা অর্ডার ফোনে লিখে দেখালে ভুল বোঝাবুঝি কমে।"
      ],
      "quiz": [
        {
          "question": "“도와주세요!” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "আমি পথ হারিয়ে ফেলেছি।",
            "দয়া করে সাহায্য করুন!",
            "আমার মোবাইল ফোন হারিয়ে গেছে।",
            "আমার পাসপোর্ট চুরি হয়েছে।"
          ],
          "answer": 1,
          "explanation": "“도와주세요!” means “Please help me!” — দয়া করে সাহায্য করুন!"
        },
        {
          "question": "“경찰을 불러 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "আমার মোবাইল ফোন হারিয়ে গেছে।",
            "আমার পাসপোর্ট চুরি হয়েছে।",
            "দয়া করে পুলিশ ডাকুন।",
            "এখানে কি কেউ ইংরেজি বলতে পারেন?"
          ],
          "answer": 2,
          "explanation": "“경찰을 불러 주세요.” means “Please call the police.” — দয়া করে পুলিশ ডাকুন।"
        },
        {
          "question": "“구급차를 불러 주세요.” — এর সঠিক অর্থ কোনটি?",
          "options": [
            "আমার পাসপোর্ট চুরি হয়েছে।",
            "এখানে কি কেউ ইংরেজি বলতে পারেন?",
            "দয়া করে ১১৯ নম্বরে ফোন করুন।",
            "দয়া করে অ্যাম্বুলেন্স ডাকুন।"
          ],
          "answer": 3,
          "explanation": "“구급차를 불러 주세요.” means “Please call an ambulance.” — দয়া করে অ্যাম্বুলেন্স ডাকুন।"
        }
      ]
    }
  ],
  "dialect": [
    {
      "expression": "뭐하노?",
      "standard": "뭐 해?",
      "bangla": "কী করছ?",
      "english": "What are you doing?",
      "example": [
        {
          "korean": "지금 뭐하노?",
          "bangla": "এখন কী করছ?",
          "english": "What are you doing now?"
        },
        {
          "korean": "친구 기다린다.",
          "bangla": "বন্ধুর জন্য অপেক্ষা করছি।",
          "english": "I’m waiting for a friend."
        }
      ]
    },
    {
      "expression": "밥 뭇나?",
      "standard": "밥 먹었어?",
      "bangla": "খেয়েছ?",
      "english": "Have you eaten?",
      "example": [
        {
          "korean": "니 밥 뭇나?",
          "bangla": "তুই খেয়েছিস?",
          "english": "Have you eaten?"
        },
        {
          "korean": "응, 먹었다.",
          "bangla": "হ্যাঁ, খেয়েছি।",
          "english": "Yes, I have."
        }
      ]
    },
    {
      "expression": "억수로",
      "standard": "아주 많이",
      "bangla": "ভীষণ / খুব বেশি",
      "english": "Very much; a lot",
      "example": [
        {
          "korean": "오늘 억수로 덥다.",
          "bangla": "আজ ভীষণ গরম।",
          "english": "It’s extremely hot today."
        },
        {
          "korean": "사람이 억수로 많네.",
          "bangla": "মানুষ খুব বেশি।",
          "english": "There are so many people."
        }
      ]
    },
    {
      "expression": "마!",
      "standard": "야! / 저기!",
      "bangla": "এই যে! / ওহে!",
      "english": "Hey! (calling someone)",
      "example": [
        {
          "korean": "마, 잠깐 온나.",
          "bangla": "এই যে, একটু এদিকে আয়।",
          "english": "Hey, come here for a moment."
        },
        {
          "korean": "무슨 일이고?",
          "bangla": "কী ব্যাপার?",
          "english": "What’s going on?"
        }
      ]
    },
    {
      "expression": "퍼뜩",
      "standard": "빨리",
      "bangla": "তাড়াতাড়ি",
      "english": "Quickly; right away",
      "example": [
        {
          "korean": "퍼뜩 온나.",
          "bangla": "তাড়াতাড়ি চলে আয়।",
          "english": "Come quickly."
        },
        {
          "korean": "알았다, 간다.",
          "bangla": "আচ্ছা, আসছি।",
          "english": "Okay, I’m coming."
        }
      ]
    },
    {
      "expression": "단디",
      "standard": "단단히 / 제대로",
      "bangla": "ভালো করে / ঠিকমতো",
      "english": "Properly; carefully",
      "example": [
        {
          "korean": "문 단디 잠가라.",
          "bangla": "দরজাটা ভালো করে বন্ধ করিস।",
          "english": "Make sure you lock the door properly."
        },
        {
          "korean": "걱정 마라.",
          "bangla": "চিন্তা করিস না।",
          "english": "Don’t worry."
        }
      ]
    },
    {
      "expression": "와 이라노?",
      "standard": "왜 이래?",
      "bangla": "এমন করছ কেন?",
      "english": "Why are you acting like this?",
      "example": [
        {
          "korean": "와 이라노, 괜찮나?",
          "bangla": "এমন করছ কেন, ঠিক আছিস?",
          "english": "Why are you like this? Are you okay?"
        },
        {
          "korean": "아무 일도 아이다.",
          "bangla": "কিছু হয়নি।",
          "english": "It’s nothing."
        }
      ]
    },
    {
      "expression": "아이가",
      "standard": "우리 친구잖아 / 그렇잖아",
      "bangla": "তাই তো / ঠিক তাই না",
      "english": "Right? / You know that, don’t you?",
      "example": [
        {
          "korean": "우리 친구 아이가.",
          "bangla": "আমরা তো বন্ধু, তাই না?",
          "english": "We’re friends, aren’t we?"
        },
        {
          "korean": "맞다, 친구지.",
          "bangla": "ঠিক, বন্ধু তো।",
          "english": "That’s right, we’re friends."
        }
      ]
    }
  ]
};
export const SURVIVAL_SCENARIOS: SurvivalScenario[] = content.scenarios;
export const BUSAN_EXPRESSIONS: BusanExpression[] = content.dialect;
export const SURVIVAL_PHRASE_COUNT = SURVIVAL_SCENARIOS.reduce((sum, scenario) => sum + scenario.phrases.length, 0);
export const SURVIVAL_QUIZ_COUNT = SURVIVAL_SCENARIOS.reduce((sum, scenario) => sum + scenario.quiz.length, 0);
