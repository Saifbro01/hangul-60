export interface SyllableDrill { syllable: string; romanization: string }
export interface WordDrill { korean: string; romanization: string; bangla: string; english: string }
export interface ReadingQuestion { question: string; options: string[]; answer: number; explanation: string }
export interface PassageVocab { korean: string; romanization: string; bangla: string }
export interface ReadingPassage { id: string; title: string; body: string; banglaSummary: string; vocab: PassageVocab[]; questions: ReadingQuestion[] }

export const SYLLABLE_DRILLS: SyllableDrill[] = [
  { syllable: '가', romanization: 'ga' }, { syllable: '나', romanization: 'na' }, { syllable: '다', romanization: 'da' }, { syllable: '라', romanization: 'ra' },
  { syllable: '마', romanization: 'ma' }, { syllable: '바', romanization: 'ba' }, { syllable: '사', romanization: 'sa' }, { syllable: '아', romanization: 'a' },
  { syllable: '자', romanization: 'ja' }, { syllable: '차', romanization: 'cha' }, { syllable: '카', romanization: 'ka' }, { syllable: '타', romanization: 'ta' },
  { syllable: '파', romanization: 'pa' }, { syllable: '하', romanization: 'ha' },
  { syllable: '고', romanization: 'go' }, { syllable: '구', romanization: 'gu' }, { syllable: '기', romanization: 'gi' }, { syllable: '게', romanization: 'ge' },
  { syllable: '과', romanization: 'gwa' }, { syllable: '귀', romanization: 'gwi' },
  { syllable: '너', romanization: 'neo' }, { syllable: '더', romanization: 'deo' }, { syllable: '머', romanization: 'meo' }, { syllable: '버', romanization: 'beo' },
  { syllable: '서', romanization: 'seo' }, { syllable: '어', romanization: 'eo' }, { syllable: '저', romanization: 'jeo' }, { syllable: '처', romanization: 'cheo' },
  { syllable: '커', romanization: 'keo' }, { syllable: '터', romanization: 'teo' }, { syllable: '퍼', romanization: 'peo' }, { syllable: '거', romanization: 'geo' },
  { syllable: '안', romanization: 'an' }, { syllable: '앉', romanization: 'anj' }, { syllable: '많', romanization: 'manh' }, { syllable: '값', romanization: 'gaps' },
  { syllable: '삶', romanization: 'salm' }, { syllable: '닭', romanization: 'dak' }, { syllable: '밥', romanization: 'bap' }, { syllable: '집', romanization: 'jip' },
  { syllable: '옷', romanization: 'ot' }, { syllable: '꽃', romanization: 'kkot' }, { syllable: '있', romanization: 'it' }, { syllable: '없', romanization: 'eop' },
  { syllable: '노', romanization: 'no' }, { syllable: '도', romanization: 'do' }, { syllable: '모', romanization: 'mo' }, { syllable: '보', romanization: 'bo' },
];

export const WORD_DRILLS: WordDrill[] = [
  { korean: '학교', romanization: 'hakgyo', bangla: 'স্কুল', english: 'school' },
  { korean: '학생', romanization: 'haksaeng', bangla: 'শিক্ষার্থী', english: 'student' },
  { korean: '선생님', romanization: 'seonsaengnim', bangla: 'শিক্ষক', english: 'teacher' },
  { korean: '친구', romanization: 'chingu', bangla: 'বন্ধু', english: 'friend' },
  { korean: '가족', romanization: 'gajok', bangla: 'পরিবার', english: 'family' },
  { korean: '집', romanization: 'jip', bangla: 'বাড়ি', english: 'house / home' },
  { korean: '방', romanization: 'bang', bangla: 'ঘর', english: 'room' },
  { korean: '책', romanization: 'chaek', bangla: 'বই', english: 'book' },
  { korean: '물', romanization: 'mul', bangla: 'পানি', english: 'water' },
  { korean: '밥', romanization: 'bap', bangla: 'ভাত / খাবার', english: 'rice / meal' },
  { korean: '음식', romanization: 'eumsik', bangla: 'খাবার', english: 'food' },
  { korean: '커피', romanization: 'keopi', bangla: 'কফি', english: 'coffee' },
  { korean: '우유', romanization: 'uyu', bangla: 'দুধ', english: 'milk' },
  { korean: '사과', romanization: 'sagwa', bangla: 'আপেল', english: 'apple' },
  { korean: '빵', romanization: 'ppang', bangla: 'রুটি / পাউরুটি', english: 'bread' },
  { korean: '가게', romanization: 'gage', bangla: 'দোকান', english: 'shop' },
  { korean: '시장', romanization: 'sijang', bangla: 'বাজার', english: 'market' },
  { korean: '돈', romanization: 'don', bangla: 'টাকা', english: 'money' },
  { korean: '카드', romanization: 'kadeu', bangla: 'কার্ড', english: 'card' },
  { korean: '전화', romanization: 'jeonhwa', bangla: 'ফোন', english: 'phone / call' },
  { korean: '시간', romanization: 'sigan', bangla: 'সময়', english: 'time' },
  { korean: '오늘', romanization: 'oneul', bangla: 'আজ', english: 'today' },
  { korean: '내일', romanization: 'naeil', bangla: 'আগামীকাল', english: 'tomorrow' },
  { korean: '아침', romanization: 'achim', bangla: 'সকাল', english: 'morning' },
  { korean: '저녁', romanization: 'jeonyeok', bangla: 'সন্ধ্যা', english: 'evening' },
  { korean: '버스', romanization: 'beoseu', bangla: 'বাস', english: 'bus' },
  { korean: '지하철', romanization: 'jihacheol', bangla: 'মেট্রো / পাতাল রেল', english: 'subway' },
  { korean: '역', romanization: 'yeok', bangla: 'স্টেশন', english: 'station' },
  { korean: '학교에', romanization: 'hakgyoe', bangla: 'স্কুলে', english: 'to school / at school' },
  { korean: '한국어', romanization: 'hangugeo', bangla: 'কোরিয়ান ভাষা', english: 'Korean language' },
  { korean: '공부하다', romanization: 'gongbuhada', bangla: 'পড়াশোনা করা', english: 'to study' },
  { korean: '가다', romanization: 'gada', bangla: 'যাওয়া', english: 'to go' },
  { korean: '오다', romanization: 'oda', bangla: 'আসা', english: 'to come' },
  { korean: '먹다', romanization: 'meokda', bangla: 'খাওয়া', english: 'to eat' },
  { korean: '마시다', romanization: 'masida', bangla: 'পান করা', english: 'to drink' },
  { korean: '보다', romanization: 'boda', bangla: 'দেখা', english: 'to see / watch' },
  { korean: '읽다', romanization: 'ikda', bangla: 'পড়া', english: 'to read' },
  { korean: '쓰다', romanization: 'sseuda', bangla: 'লেখা', english: 'to write' },
  { korean: '좋다', romanization: 'jota', bangla: 'ভালো হওয়া', english: 'to be good' },
  { korean: '있다', romanization: 'itda', bangla: 'থাকা / থাকা আছে', english: 'to exist / have' },
];

export const PASSAGES: ReadingPassage[] = [
  {
    id: 'intro', title: '자기소개',
    body: '안녕하세요, 저는 사이프이고 방글라데시에서 왔습니다. 지금 한국어를 공부하며 한국에서 친구들과 자연스럽게 이야기하는 것이 제 목표입니다. 제 가족은 부모님과 형제자매로 이루어져 있고 저는 가족과 함께 시간을 보내는 것을 좋아합니다. 아침에는 일찍 일어나 물을 마시고 학교나 도서관에 가서 새로운 단어와 짧은 문장을 읽고 씁니다. 모르는 표현이 나오면 노트에 적고 선생님께 질문한 다음 집에서 다시 연습합니다. 수업이 끝나면 친구와 이야기하고 집으로 돌아와 저녁에 배운 내용을 복습합니다.',
    banglaSummary: 'সাইফ বাংলাদেশ থেকে এসেছে এবং কোরিয়ান ভাষা শিখছে। সে প্রতিদিন নতুন শব্দ পড়ে, প্রশ্ন করে এবং বন্ধুদের সঙ্গে কথা বলার অনুশীলন করে।',
    vocab: [
      { korean: '방글라데시', romanization: 'banggeulladesi', bangla: 'বাংলাদেশ' }, { korean: '가족', romanization: 'gajok', bangla: 'পরিবার' },
      { korean: '형제자매', romanization: 'hyeongjejeamae', bangla: 'ভাইবোন' }, { korean: '도서관', romanization: 'doseogwan', bangla: 'লাইব্রেরি' },
      { korean: '질문하다', romanization: 'jilmunhada', bangla: 'প্রশ্ন করা' }, { korean: '연습하다', romanization: 'yeonseuphada', bangla: 'অনুশীলন করা' },
    ],
    questions: [
      { question: 'সাইফ কোথা থেকে এসেছে?', options: ['বাংলাদেশ থেকে', 'জাপান থেকে', 'কোরিয়া থেকে', 'চীন থেকে'], answer: 0, explanation: 'সে বলেছে, 방글라데시에서 왔어요 — বাংলাদেশ থেকে এসেছে।' },
      { question: 'ক্লাসে সে কী করে?', options: ['শুধু গান শোনে', 'নতুন শব্দ পড়ে ও বাক্য লেখে', 'খেলা দেখে', 'ঘুমায়'], answer: 1, explanation: 'সে নতুন শব্দ পড়ে এবং ছোট বাক্য লেখে।' },
      { question: 'সে কেন প্রতিদিন অনুশীলন করে?', options: ['দ্রুত দৌড়াতে', 'রান্না শিখতে', 'কোরিয়ান বন্ধুদের সঙ্গে স্বাভাবিকভাবে কথা বলতে', 'বাস চালাতে'], answer: 2, explanation: 'শেষ বাক্যে বন্ধুদের সঙ্গে স্বাভাবিকভাবে কথা বলার ইচ্ছা বলা হয়েছে।' },
    ],
  },
  {
    id: 'routine', title: '하루 일과',
    body: '저는 평일에 보통 아침 일곱 시에 일어나 먼저 창문을 열고 물을 한 잔 마신 다음 세수를 합니다. 아침으로 빵과 달걀을 먹고 가방에 책과 공책을 넣은 뒤 여덟 시쯤 집에서 나옵니다. 버스 정류장까지 걸어가 버스를 타고 학교에 가는 동안 휴대전화로 한국어 단어를 복습합니다. 수업은 아홉 시에 시작해서 오후 세 시쯤 끝나며 쉬는 시간에는 친구들과 이야기를 나눕니다. 집에 돌아오면 조금 쉬고 숙제를 한 다음 저녁에는 가족과 함께 밥을 먹습니다. 잠자리에 들기 전에 내일 할 일을 준비하고 오늘 배운 표현을 다시 읽은 뒤 열한 시 전에 잡니다.',
    banglaSummary: 'সে প্রতিদিন সকালে উঠে নাশতা করে বাসে স্কুলে যায়। বিকেলে বাড়ি ফিরে পড়াশোনা করে, পরিবারের সঙ্গে রাতের খাবার খায় এবং সময়মতো ঘুমায়।',
    vocab: [
      { korean: '평일', romanization: 'pyeongil', bangla: 'কর্মদিবস' }, { korean: '일어나다', romanization: 'ireonada', bangla: 'ঘুম থেকে ওঠা' },
      { korean: '세수하다', romanization: 'sesuhada', bangla: 'মুখ ধোয়া' }, { korean: '정류장', romanization: 'jeongnyujang', bangla: 'বাস স্টপ' },
      { korean: '복습하다', romanization: 'bokseuphada', bangla: 'পুনরাবৃত্তি করা' }, { korean: '준비하다', romanization: 'junbihada', bangla: 'প্রস্তুতি নেওয়া' },
    ],
    questions: [
      { question: 'সে সাধারণত কয়টায় ঘুম থেকে ওঠে?', options: ['সকাল ৬টায়', 'সকাল ৭টায়', 'সকাল ৮টায়', 'সকাল ৯টায়'], answer: 1, explanation: 'প্রথম বাক্যে 아침 일곱 시라고 বলা হয়েছে।' },
      { question: 'স্কুলে যাওয়ার পথে সে কী করে?', options: ['কোরিয়ান শব্দ ঝালাই করে', 'সিনেমা দেখে', 'বন্ধুর বাড়ি যায়', 'ঘুমায়'], answer: 0, explanation: 'বাসে যাওয়ার সময় সে 한국어 단어를 복습합니다।' },
      { question: 'রাতে সে কার সঙ্গে খাবার খায়?', options: ['শিক্ষকের সঙ্গে', 'সহকর্মীর সঙ্গে', 'পরিবারের সঙ্গে', 'একা'], answer: 2, explanation: '저녁에는 가족과 함께 밥을 먹는다고 বলা হয়েছে।' },
    ],
  },
  {
    id: 'restaurant', title: '식당에서',
    body: '오늘 점심에 저는 친구와 학교 근처에 있는 작은 식당에 갔습니다. 식당에 들어가 직원에게 메뉴판을 부탁하니 김치찌개와 비빔밥, 불고기 사진이 보였습니다. 친구는 비빔밥을 주문했고 저는 김치찌개와 밥을 주문했으며 직원은 먼저 물을 가져다주었습니다. 음식이 준비되는 동안 우리는 오늘 수업에서 배운 단어와 주말 계획에 대해 천천히 이야기했습니다. 음식은 조금 뒤에 나왔고 맛이 좋아서 기분 좋게 점심을 먹었습니다. 계산할 때 저는 카드로 결제하고 친구에게 다음에는 제가 커피를 사겠다고 말했습니다.',
    banglaSummary: 'সে দুপুরে বন্ধুর সঙ্গে রেস্টুরেন্টে গিয়ে মেনু দেখে খাবার অর্ডার করে। খাবার খেয়ে সে কার্ড দিয়ে বিল দেয় এবং পরেরবার বন্ধুকে কফি খাওয়ানোর কথা বলে।',
    vocab: [
      { korean: '근처', romanization: 'geuncheo', bangla: 'কাছাকাছি' }, { korean: '직원', romanization: 'jigwon', bangla: 'কর্মচারী' },
      { korean: '메뉴판', romanization: 'menyupan', bangla: 'মেনু কার্ড' }, { korean: '주문하다', romanization: 'jumunhada', bangla: 'অর্ডার করা' },
      { korean: '계산하다', romanization: 'gyesanhada', bangla: 'বিল দেওয়া' }, { korean: '결제하다', romanization: 'gyeoljehada', bangla: 'পেমেন্ট করা' },
    ],
    questions: [
      { question: 'তারা কোথায় গিয়েছিল?', options: ['হাসপাতালে', 'স্টেশনে', 'স্কুলের কাছের রেস্টুরেন্টে', 'বইয়ের দোকানে'], answer: 2, explanation: '본문에 학교 근처 식당에 갔다고 আছে।' },
      { question: 'বন্ধু কী অর্ডার করেছিল?', options: ['বিবিমবাপ', 'কিমচি জিগে', 'কফি', 'রুটি'], answer: 0, explanation: '친구는 비빔밥을 주문했습니다।' },
      { question: 'সে কীভাবে বিল দেয়?', options: ['নগদে', 'কার্ড দিয়ে', 'ফোন করে', 'বন্ধু দেয়'], answer: 1, explanation: '계산할 때 카드로 결제했다고 বলা হয়েছে।' },
    ],
  },
  {
    id: 'subway', title: '지하철 타기',
    body: '저는 처음으로 혼자 지하철을 타고 시내에 가려고 아침에 집에서 일찍 나왔습니다. 역에 도착한 뒤 안내 표지판에서 가고 싶은 역의 이름을 찾고 교통카드에 돈을 충전했습니다. 개찰구에 카드를 대고 전광판을 확인한 다음 몇 번 승강장으로 가야 하는지 천천히 살펴보았습니다. 열차가 도착하자 먼저 사람들이 내리도록 기다린 뒤 차례대로 탔고 안에서는 큰 소리로 전화하지 않았습니다. 노약자석을 비워 두고 안내 방송을 잘 들으면서 내릴 역을 놓치지 않으려고 했습니다. 목적지에 도착한 후 출구 번호를 확인하고 약속 장소까지 걸어가 친구를 만났습니다.',
    banglaSummary: 'সে প্রথমবার একা সাবওয়েতে শহরে যাচ্ছে। স্টেশনে দিকনির্দেশনা দেখে, ট্রান্সপোর্ট কার্ড ব্যবহার করে এবং ঘোষণার শব্দ শুনে সঠিক স্টেশনে নামে।',
    vocab: [
      { korean: '안내 표지판', romanization: 'annae pyojipan', bangla: 'দিকনির্দেশনা বোর্ড' }, { korean: '교통카드', romanization: 'gyotongkadeu', bangla: 'পরিবহন কার্ড' },
      { korean: '충전하다', romanization: 'chungjeonhada', bangla: 'রিচার্জ করা' }, { korean: '개찰구', romanization: 'gaechalgu', bangla: 'টিকিট গেট' },
      { korean: '승강장', romanization: 'seunggangjang', bangla: 'প্ল্যাটফর্ম' }, { korean: '출구', romanization: 'chulgu', bangla: 'বের হওয়ার পথ' },
    ],
    questions: [
      { question: 'স্টেশনে পৌঁছে সে প্রথমে কী দেখে?', options: ['রেস্টুরেন্টের মেনু', 'আবহাওয়ার খবর', 'বন্ধুর ছবি', 'দিকনির্দেশনা বোর্ড'], answer: 3, explanation: 'সে 안내 표지판에서 স্টেশনের নাম খোঁজে।' },
      { question: 'গেটে সে কী করে?', options: ['কার্ড ট্যাপ করে', 'জুতা খুলে', 'ফোন বন্ধ করে', 'টিকিট ছিঁড়ে ফেলে'], answer: 0, explanation: '개찰구에 교통카드를 댄다고 বলা হয়েছে।' },
      { question: 'সঠিক স্টেশনে নামার জন্য সে কী শোনে?', options: ['গান', 'ঘোষণা', 'বন্ধুর কথা', 'রেডিও নাটক'], answer: 1, explanation: '안내 방송을 잘 듣는다고 বলা হয়েছে।' },
    ],
  },
  {
    id: 'weather', title: '주말 날씨',
    body: '이번 주말에는 친구와 함께 집 근처 공원에 가기로 해서 금요일 저녁에 날씨를 확인했습니다. 일기예보에 따르면 토요일 오전에는 맑고 오후에는 조금 흐리지만 비가 올 가능성은 낮다고 합니다. 그래서 우리는 아침 일찍 만나 공원 길을 천천히 산책하고 꽃과 나무를 사진으로 찍기로 했습니다. 저는 편한 운동화를 신고 물과 작은 간식을 가방에 넣을 것이며 친구는 사진기를 가져오기로 했습니다. 점심에는 공원 근처 식당에서 간단히 먹고 시간이 있으면 작은 호수 주변도 걸을 생각입니다. 만약 갑자기 비가 오면 야외 활동을 멈추고 가까운 카페에서 따뜻한 차를 마시며 이야기할 것입니다.',
    banglaSummary: 'বন্ধুর সঙ্গে সপ্তাহান্তে পার্কে যাওয়ার পরিকল্পনা করেছে তারা। বৃষ্টি হলে বাইরে না গিয়ে কাছের ক্যাফেতে বসবে।',
    vocab: [
      { korean: '주말', romanization: 'jumal', bangla: 'সপ্তাহান্ত' }, { korean: '공원', romanization: 'gongwon', bangla: 'পার্ক' },
      { korean: '맑다', romanization: 'maktta', bangla: 'পরিষ্কার / রৌদ্রোজ্জ্বল' }, { korean: '흐리다', romanization: 'heurida', bangla: 'মেঘলা' },
      { korean: '산책하다', romanization: 'sanchaekhada', bangla: 'হাঁটতে বের হওয়া' }, { korean: '기대되다', romanization: 'gidaedoeda', bangla: 'অপেক্ষায় আনন্দ লাগা' },
    ],
    questions: [
      { question: 'তারা কখন পার্কে যাওয়ার সিদ্ধান্ত নিয়েছে?', options: ['রবিবার রাতে', 'সোমবার সকালে', 'শনিবার সকালে', 'শুক্রবার দুপুরে'], answer: 2, explanation: '토요일 오전에 만나기로 했습니다।' },
      { question: 'বৃষ্টি হলে তারা কী করবে?', options: ['ক্যাফেতে যাবে', 'সমুদ্রে যাবে', 'বাড়ি বদলাবে', 'বাসে ঘুরবে'], answer: 0, explanation: '비가 오면 가까운 카페에서 이야기한다고 বলা হয়েছে।' },
      { question: 'বন্ধু কী সঙ্গে আনবে?', options: ['ফুটবল', 'ছাতা', 'বই', 'ক্যামেরা'], answer: 3, explanation: '친구는 사진기를 가져온다고 বলা হয়েছে।' },
    ],
  },
  {
    id: 'busan', title: '부산 여행',
    body: '지난달에 저는 친구와 함께 기차를 타고 부산으로 짧은 여행을 갔습니다. 부산역에 도착한 뒤 지하철을 타고 해운대에 가서 넓고 푸른 바다를 보며 해변을 천천히 걸었습니다. 점심에는 시장에 들러 따뜻한 국수와 생선 요리를 먹었고 가게 주인은 친절하게 길과 버스 정류장 위치를 알려 주었습니다. 오후에는 버스를 타고 바다가 잘 보이는 전망대에 올라가 사진을 찍은 다음 주변 상점도 구경했습니다. 저녁에는 숙소 근처에서 친구와 차를 마시며 다음 날 갈 장소와 기차 시간을 함께 확인했습니다. 짧은 여행이었지만 새로운 장소를 보고 맛있는 음식을 먹어서 정말 즐거웠습니다.',
    banglaSummary: 'সে বন্ধুর সঙ্গে ট্রেনে বুসানে যায়, হেউন্দে সমুদ্রসৈকত ঘুরে এবং বাজারে খাবার খায়। সন্ধ্যায় পরের দিনের পরিকল্পনা করে আনন্দ নিয়ে ফিরে আসে।',
    vocab: [
      { korean: '여행', romanization: 'yeohaeng', bangla: 'ভ্রমণ' }, { korean: '부산역', romanization: 'busanyeok', bangla: 'বুসান স্টেশন' },
      { korean: '해변', romanization: 'haebyeon', bangla: 'সমুদ্রসৈকত' }, { korean: '시장', romanization: 'sijang', bangla: 'বাজার' },
      { korean: '전망대', romanization: 'jeonmangdae', bangla: 'ভিউ পয়েন্ট' }, { korean: '숙소', romanization: 'sukso', bangla: 'থাকার জায়গা' },
    ],
    questions: [
      { question: 'সে কীভাবে বুসানে পৌঁছায়?', options: ['বিমানে', 'ট্রেনে', 'ট্যাক্সিতে', 'সাইকেলে'], answer: 1, explanation: '아침에 기차를 타고 부산역에 도착했다고 বলা হয়েছে।' },
      { question: 'দুপুরে তারা কোথায় খেয়েছিল?', options: ['স্কুলে', 'হোটেলে', 'বাজারে', 'স্টেশনে'], answer: 2, explanation: '점심에는 시장에서 음식을 먹었습니다।' },
      { question: 'সন্ধ্যায় তারা কী করেছিল?', options: ['চা খেয়ে পরের দিনের পরিকল্পনা করেছিল', 'বাড়ি ফিরে গিয়েছিল', 'ক্লাস করেছিল', 'কেনাকাটা বন্ধ করেছিল'], answer: 0, explanation: '숙소 근처에서 차를 마시며 다음 날 일정을 정했습니다।' },
    ],
  },
];

export const READING_TIPS = [
  'একটি হাঙ্গুল ব্লককে আলাদা অক্ষর নয়, একটি সম্পূর্ণ সিলেবল হিসেবে পড়ুন।',
  '받침 (batchim) শব্দের শেষে থাকে; পরের শব্দের সঙ্গে যুক্ত হলে উচ্চারণ বদলাতে পারে।',
  'শব্দের মাঝে স্পেস লক্ষ্য করুন—কোরিয়ান ভাষায় spacing অর্থ বুঝতে সাহায্য করে।',
  'প্রতিটি বাক্য ধীরে জোরে পড়ুন, তারপর স্বাভাবিক গতিতে আবার পড়ুন।',
  'অজানা শব্দ দেখেই থামবেন না; আগে বাক্যের সামগ্রিক অর্থ বোঝার চেষ্টা করুন।',
  'প্রতিদিন মাত্র ১০ মিনিট পড়ুন: ৩ মিনিট সিলেবল, ৪ মিনিট passage, ৩ মিনিট পুনরাবৃত্তি।',
];
