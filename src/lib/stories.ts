/**
 * Story mode (feature 8) — short original graded readers built from course
 * vocabulary. Every sentence carries English + Bangla, key words are
 * highlighted with a glossary, and each story ends with comprehension
 * questions. Progress is local, per signed-in user (guest scope otherwise);
 * XP goes through ProgressContext.recordPracticeXp, which caps each award.
 */

export interface StoryVocab {
  ko: string;
  en: string;
  bn: string;
}

export interface StorySentence {
  ko: string;
  en: string;
  bn: string;
  vocab: StoryVocab[];
}

export interface StoryQuestion {
  qEn: string;
  qBn: string;
  /** Options in Korean, with translations shown under the chosen language. */
  options: { ko: string; en: string; bn: string }[];
  answer: number;
  explainEn: string;
  explainBn: string;
}

export interface Story {
  id: string;
  titleKo: string;
  titleEn: string;
  titleBn: string;
  /** 1 = first weeks, 2 = mid-course, 3 = late course / TOPIK I. */
  level: 1 | 2 | 3;
  /** Suggested course day to start this story. */
  fromDay: number;
  minutes: number;
  sentences: StorySentence[];
  questions: StoryQuestion[];
}

type V = [ko: string, en: string, bn: string];
const s = (ko: string, en: string, bn: string, vocab: V[] = []): StorySentence => ({
  ko,
  en,
  bn,
  vocab: vocab.map(([k, e, b]) => ({ ko: k, en: e, bn: b })),
});
const q = (
  qEn: string,
  qBn: string,
  options: V[],
  answer: number,
  explainEn: string,
  explainBn: string,
): StoryQuestion => ({
  qEn,
  qBn,
  options: options.map(([ko, en, bn]) => ({ ko, en, bn })),
  answer,
  explainEn,
  explainBn,
});

export const STORIES: Story[] = [
  {
    id: 'minjun-morning',
    titleKo: '민준의 아침',
    titleEn: "Minjun's Morning",
    titleBn: 'মিনজুনের সকাল',
    level: 1,
    fromDay: 8,
    minutes: 3,
    sentences: [
      s('민준은 학생입니다.', 'Minjun is a student.', 'মিনজুন একজন ছাত্র।', [['학생', 'student', 'ছাত্র']]),
      s('아침 일곱 시에 일어납니다.', 'He gets up at seven in the morning.', 'সে সকাল সাতটায় ওঠে।', [['아침', 'morning', 'সকাল'], ['일어납니다', 'gets up', 'ওঠে']]),
      s('먼저 물을 마십니다.', 'First, he drinks water.', 'প্রথমে সে পানি পান করে।', [['물', 'water', 'পানি'], ['마십니다', 'drinks', 'পান করে']]),
      s('그리고 밥을 먹습니다.', 'Then he eats rice (a meal).', 'তারপর সে ভাত খায়।', [['밥', 'rice / meal', 'ভাত / খাবার'], ['먹습니다', 'eats', 'খায়']]),
      s('오늘은 날씨가 좋습니다.', 'The weather is good today.', 'আজ আবহাওয়া ভালো।', [['날씨', 'weather', 'আবহাওয়া'], ['좋습니다', 'is good', 'ভালো']]),
      s('민준은 가방을 멥니다.', 'Minjun puts on his bag.', 'মিনজুন ব্যাগটা কাঁধে নেয়।', [['가방', 'bag', 'ব্যাগ']]),
      s('학교에 걸어갑니다.', 'He walks to school.', 'সে হেঁটে স্কুলে যায়।', [['학교', 'school', 'স্কুল'], ['걸어갑니다', 'walks', 'হেঁটে যায়']]),
      s('학교에서 친구를 만납니다.', 'At school he meets his friend.', 'স্কুলে সে বন্ধুর সঙ্গে দেখা করে।', [['친구', 'friend', 'বন্ধু'], ['만납니다', 'meets', 'দেখা করে']]),
      s('“안녕하세요!”라고 말합니다.', 'He says, “Hello!”', 'সে বলে, “হ্যালো!”', [['말합니다', 'says', 'বলে']]),
      s('오늘도 좋은 하루입니다.', 'Today is a good day too.', 'আজও একটি ভালো দিন।', [['하루', 'day', 'দিন']]),
    ],
    questions: [
      q('What time does Minjun get up?', 'মিনজুন কয়টায় ওঠে?', [['일곱 시', 'Seven o’clock', 'সাতটা'], ['여덟 시', 'Eight o’clock', 'আটটা'], ['아홉 시', 'Nine o’clock', 'নয়টা']], 0, '아침 일곱 시에 일어납니다 — he gets up at seven.', '아침 일곱 시에 일어납니다 — সে সাতটায় ওঠে।'),
      q('What does he drink first?', 'প্রথমে সে কী পান করে?', [['우유', 'Milk', 'দুধ'], ['물', 'Water', 'পানি'], ['커피', 'Coffee', 'কফি']], 1, '먼저 물을 마십니다 — first he drinks water.', '먼저 물을 마십니다 — প্রথমে সে পানি পান করে।'),
      q('How does he go to school?', 'সে কীভাবে স্কুলে যায়?', [['버스로', 'By bus', 'বাসে'], ['걸어서', 'On foot', 'হেঁটে'], ['자전거로', 'By bicycle', 'সাইকেলে']], 1, '학교에 걸어갑니다 — he walks to school.', '학교에 걸어갑니다 — সে হেঁটে স্কুলে যায়।'),
      q('Who does he meet at school?', 'স্কুলে সে কার সঙ্গে দেখা করে?', [['선생님', 'His teacher', 'শিক্ষক'], ['어머니', 'His mother', 'মা'], ['친구', 'His friend', 'বন্ধু']], 2, '친구를 만납니다 — he meets his friend.', '친구를 만납니다 — সে বন্ধুর সঙ্গে দেখা করে।'),
    ],
  },
  {
    id: 'at-the-market',
    titleKo: '시장에서',
    titleEn: 'At the Market',
    titleBn: 'বাজারে',
    level: 1,
    fromDay: 15,
    minutes: 3,
    sentences: [
      s('수아는 시장에 갑니다.', 'Sua goes to the market.', 'সুআ বাজারে যায়।', [['시장', 'market', 'বাজার']]),
      s('시장에 사람이 많습니다.', 'There are many people at the market.', 'বাজারে অনেক মানুষ আছে।', [['사람', 'people', 'মানুষ'], ['많습니다', 'are many', 'অনেক']]),
      s('수아는 사과를 삽니다.', 'Sua buys apples.', 'সুআ আপেল কেনে।', [['사과', 'apple', 'আপেল'], ['삽니다', 'buys', 'কেনে']]),
      s('사과 다섯 개에 오천 원입니다.', 'Five apples cost 5,000 won.', 'পাঁচটি আপেলের দাম পাঁচ হাজার ওন।', [['다섯 개', 'five (items)', 'পাঁচটি'], ['원', 'won', 'ওন']]),
      s('그리고 생선도 삽니다.', 'She also buys fish.', 'সে মাছও কেনে।', [['생선', 'fish', 'মাছ']]),
      s('“얼마예요?”라고 묻습니다.', '“How much is it?” she asks.', '“কত দাম?” সে জিজ্ঞেস করে।', [['얼마예요', 'how much is it?', 'কত দাম?'], ['묻습니다', 'asks', 'জিজ্ঞেস করে']]),
      s('아주머니가 웃으며 대답합니다.', 'The shopkeeper answers with a smile.', 'দোকানি হেসে উত্তর দেন।', [['아주머니', 'shopkeeper / auntie', 'দোকানি / খালা'], ['대답합니다', 'answers', 'উত্তর দেন']]),
      s('수아는 집에 돌아옵니다.', 'Sua comes back home.', 'সুআ বাড়ি ফিরে আসে।', [['집', 'home', 'বাড়ি'], ['돌아옵니다', 'returns', 'ফিরে আসে']]),
      s('가족과 같이 저녁을 먹습니다.', 'She eats dinner with her family.', 'সে পরিবারের সঙ্গে রাতের খাবার খায়।', [['가족', 'family', 'পরিবার'], ['저녁', 'dinner / evening', 'রাতের খাবার / সন্ধ্যা']]),
      s('사과가 아주 맛있습니다.', 'The apples are very delicious.', 'আপেলগুলো খুব মজা।', [['맛있습니다', 'is delicious', 'মজা']]),
    ],
    questions: [
      q('Where does Sua go?', 'সুআ কোথায় যায়?', [['학교', 'School', 'স্কুল'], ['시장', 'The market', 'বাজার'], ['병원', 'The hospital', 'হাসপাতাল']], 1, '시장에 갑니다 — she goes to the market.', '시장에 갑니다 — সে বাজারে যায়।'),
      q('How much are five apples?', 'পাঁচটি আপেলের দাম কত?', [['삼천 원', '3,000 won', 'তিন হাজার ওন'], ['오천 원', '5,000 won', 'পাঁচ হাজার ওন'], ['만 원', '10,000 won', 'দশ হাজার ওন']], 1, '다섯 개에 오천 원 — five for 5,000 won.', '다섯 개에 오천 원 — পাঁচটি পাঁচ হাজার ওন।'),
      q('What else does she buy?', 'সে আর কী কেনে?', [['고기', 'Meat', 'মাংস'], ['생선', 'Fish', 'মাছ'], ['빵', 'Bread', 'রুটি']], 1, '생선도 삽니다 — she buys fish too.', '생선도 삽니다 — সে মাছও কেনে।'),
      q('Who does she eat dinner with?', 'সে কার সঙ্গে রাতের খাবার খায়?', [['친구', 'Her friend', 'বন্ধু'], ['가족', 'Her family', 'পরিবার'], ['혼자', 'Alone', 'একা']], 1, '가족과 같이 먹습니다 — with her family.', '가족과 같이 먹습니다 — পরিবারের সঙ্গে।'),
    ],
  },
  {
    id: 'rainy-day',
    titleKo: '비 오는 날',
    titleEn: 'A Rainy Day',
    titleBn: 'বৃষ্টির দিন',
    level: 1,
    fromDay: 22,
    minutes: 4,
    sentences: [
      s('오늘은 비가 옵니다.', 'It is raining today.', 'আজ বৃষ্টি হচ্ছে।', [['비', 'rain', 'বৃষ্টি'], ['옵니다', 'comes / falls', 'আসে / পড়ে']]),
      s('하늘이 어둡습니다.', 'The sky is dark.', 'আকাশ অন্ধকার।', [['하늘', 'sky', 'আকাশ'], ['어둡습니다', 'is dark', 'অন্ধকার']]),
      s('지호는 우산을 찾습니다.', 'Jiho looks for an umbrella.', 'জিহো ছাতা খোঁজে।', [['우산', 'umbrella', 'ছাতা'], ['찾습니다', 'looks for', 'খোঁজে']]),
      s('그런데 우산이 없습니다.', 'But there is no umbrella.', 'কিন্তু ছাতা নেই।', [['없습니다', 'there is not', 'নেই']]),
      s('지호는 모자를 씁니다.', 'Jiho puts on a hat.', 'জিহো টুপি পরে।', [['모자', 'hat', 'টুপি'], ['씁니다', 'wears (hat)', 'পরে']]),
      s('버스 정류장까지 빨리 뜁니다.', 'He runs quickly to the bus stop.', 'সে তাড়াতাড়ি বাস স্টপ পর্যন্ত দৌড়ায়।', [['정류장', 'bus stop', 'বাস স্টপ'], ['뜁니다', 'runs', 'দৌড়ায়']]),
      s('버스 안에서 창밖을 봅니다.', 'On the bus, he looks out of the window.', 'বাসের ভেতরে সে জানালার বাইরে তাকায়।', [['창밖', 'outside the window', 'জানালার বাইরে'], ['봅니다', 'looks', 'তাকায়']]),
      s('비가 그치고 무지개가 뜹니다.', 'The rain stops and a rainbow appears.', 'বৃষ্টি থামে আর রংধনু ওঠে।', [['그치고', 'stops', 'থামে'], ['무지개', 'rainbow', 'রংধনু']]),
      s('지호는 사진을 찍습니다.', 'Jiho takes a photo.', 'জিহো ছবি তোলে।', [['사진', 'photo', 'ছবি'], ['찍습니다', 'takes (a photo)', 'তোলে']]),
      s('비 오는 날도 나쁘지 않습니다.', 'A rainy day is not bad either.', 'বৃষ্টির দিনও খারাপ নয়।', [['나쁘지 않습니다', 'is not bad', 'খারাপ নয়']]),
    ],
    questions: [
      q('What is the weather like today?', 'আজ আবহাওয়া কেমন?', [['눈이 옵니다', 'It is snowing', 'তুষার পড়ছে'], ['비가 옵니다', 'It is raining', 'বৃষ্টি হচ্ছে'], ['맑습니다', 'It is clear', 'পরিষ্কার']], 1, '비가 옵니다 — it is raining.', '비가 옵니다 — বৃষ্টি হচ্ছে।'),
      q('What can Jiho not find?', 'জিহো কী খুঁজে পায় না?', [['모자', 'A hat', 'টুপি'], ['가방', 'A bag', 'ব্যাগ'], ['우산', 'An umbrella', 'ছাতা']], 2, '우산이 없습니다 — there is no umbrella.', '우산이 없습니다 — ছাতা নেই।'),
      q('What appears after the rain?', 'বৃষ্টির পর কী দেখা যায়?', [['무지개', 'A rainbow', 'রংধনু'], ['달', 'The moon', 'চাঁদ'], ['별', 'Stars', 'তারা']], 0, '무지개가 뜹니다 — a rainbow appears.', '무지개가 뜹니다 — রংধনু ওঠে।'),
      q('What does Jiho do at the end?', 'শেষে জিহো কী করে?', [['잡니다', 'Sleeps', 'ঘুমায়'], ['사진을 찍습니다', 'Takes a photo', 'ছবি তোলে'], ['노래합니다', 'Sings', 'গান গায়']], 1, '사진을 찍습니다 — he takes a photo.', '사진을 찍습니다 — সে ছবি তোলে।'),
    ],
  },
  {
    id: 'library-friend',
    titleKo: '도서관 친구',
    titleEn: 'A Library Friend',
    titleBn: 'লাইব্রেরির বন্ধু',
    level: 2,
    fromDay: 30,
    minutes: 4,
    sentences: [
      s('아미나 씨는 한국어를 공부하고 있어요.', 'Amina is studying Korean.', 'আমিনা কোরিয়ান পড়ছে।', [['공부하고 있어요', 'is studying', 'পড়ছে']]),
      s('매일 도서관에서 책을 읽어요.', 'Every day she reads books at the library.', 'প্রতিদিন সে লাইব্রেরিতে বই পড়ে।', [['매일', 'every day', 'প্রতিদিন'], ['도서관', 'library', 'লাইব্রেরি'], ['책', 'book', 'বই']]),
      s('어느 날 옆자리에 한국 학생이 앉았어요.', 'One day, a Korean student sat next to her.', 'একদিন পাশের আসনে একজন কোরিয়ান ছাত্র বসল।', [['옆자리', 'seat next to', 'পাশের আসন'], ['앉았어요', 'sat', 'বসল']]),
      s('“한국어 공부해요? 대단해요!”라고 말했어요.', '“You study Korean? That’s amazing!” he said.', '“কোরিয়ান পড়েন? দারুণ!” সে বলল।', [['대단해요', 'that’s amazing', 'দারুণ']]),
      s('두 사람은 매일 같이 공부하기 시작했어요.', 'The two of them started studying together every day.', 'দুজনে প্রতিদিন একসঙ্গে পড়া শুরু করল।', [['같이', 'together', 'একসঙ্গে'], ['시작했어요', 'started', 'শুরু করল']]),
      s('아미나 씨는 발음을 연습했어요.', 'Amina practised pronunciation.', 'আমিনা উচ্চারণ অনুশীলন করল।', [['발음', 'pronunciation', 'উচ্চারণ'], ['연습했어요', 'practised', 'অনুশীলন করল']]),
      s('친구는 어려운 단어를 설명해 줬어요.', 'Her friend explained difficult words for her.', 'বন্ধু কঠিন শব্দগুলো বুঝিয়ে দিল।', [['어려운', 'difficult', 'কঠিন'], ['단어', 'word', 'শব্দ'], ['설명해 줬어요', 'explained for her', 'বুঝিয়ে দিল']]),
      s('한 달 후 아미나 씨는 한국어로 편지를 썼어요.', 'A month later, Amina wrote a letter in Korean.', 'এক মাস পরে আমিনা কোরিয়ান ভাষায় চিঠি লিখল।', [['한 달 후', 'a month later', 'এক মাস পরে'], ['편지', 'letter', 'চিঠি'], ['썼어요', 'wrote', 'লিখল']]),
      s('친구가 편지를 읽고 감동했어요.', 'Her friend read the letter and was moved.', 'বন্ধু চিঠি পড়ে আবেগে আপ্লুত হলো।', [['감동했어요', 'was moved', 'আবেগে আপ্লুত হলো']]),
      s('언어는 사람을 이어 줘요.', 'Language connects people.', 'ভাষা মানুষকে যুক্ত করে।', [['언어', 'language', 'ভাষা'], ['이어 줘요', 'connects', 'যুক্ত করে']]),
    ],
    questions: [
      q('Where does Amina study every day?', 'আমিনা প্রতিদিন কোথায় পড়ে?', [['카페', 'A café', 'ক্যাফে'], ['도서관', 'The library', 'লাইব্রেরি'], ['집', 'Home', 'বাড়ি']], 1, '도서관에서 책을 읽어요 — at the library.', '도서관에서 책을 읽어요 — লাইব্রেরিতে।'),
      q('What did Amina practise?', 'আমিনা কী অনুশীলন করল?', [['발음', 'Pronunciation', 'উচ্চারণ'], ['노래', 'Singing', 'গান'], ['요리', 'Cooking', 'রান্না']], 0, '발음을 연습했어요 — pronunciation.', '발음을 연습했어요 — উচ্চারণ।'),
      q('What did she write a month later?', 'এক মাস পরে সে কী লিখল?', [['책', 'A book', 'বই'], ['편지', 'A letter', 'চিঠি'], ['시', 'A poem', 'কবিতা']], 1, '한국어로 편지를 썼어요 — a letter in Korean.', '한국어로 편지를 썼어요 — কোরিয়ানে চিঠি।'),
      q('What is the message of the story?', 'গল্পের বার্তা কী?', [['언어는 어려워요', 'Language is difficult', 'ভাষা কঠিন'], ['언어는 사람을 이어 줘요', 'Language connects people', 'ভাষা মানুষকে যুক্ত করে'], ['책은 비싸요', 'Books are expensive', 'বই দামি']], 1, '언어는 사람을 이어 줘요 — language connects people.', '언어는 사람을 이어 줘요 — ভাষা মানুষকে যুক্ত করে।'),
    ],
  },
  {
    id: 'busan-trip',
    titleKo: '부산 여행',
    titleEn: 'A Trip to Busan',
    titleBn: 'বুসান ভ্রমণ',
    level: 2,
    fromDay: 38,
    minutes: 4,
    sentences: [
      s('지난 주말에 부산에 갔어요.', 'Last weekend I went to Busan.', 'গত সপ্তাহান্তে আমি বুসানে গিয়েছিলাম।', [['지난 주말', 'last weekend', 'গত সপ্তাহান্তে'], ['갔어요', 'went', 'গিয়েছিলাম']]),
      s('서울에서 기차로 세 시간 걸렸어요.', 'It took three hours by train from Seoul.', 'সিউল থেকে ট্রেনে তিন ঘণ্টা লেগেছিল।', [['기차', 'train', 'ট্রেন'], ['걸렸어요', 'took (time)', 'লেগেছিল']]),
      s('바다를 보자마자 기분이 좋아졌어요.', 'As soon as I saw the sea, I felt happy.', 'সমুদ্র দেখামাত্র মন ভালো হয়ে গেল।', [['바다', 'sea', 'সমুদ্র'], ['기분', 'mood / feeling', 'মন / অনুভূতি']]),
      s('해운대 해변에서 산책했어요.', 'I took a walk on Haeundae Beach.', 'হেউন্দে সৈকতে হাঁটলাম।', [['해변', 'beach', 'সৈকত'], ['산책했어요', 'took a walk', 'হাঁটলাম']]),
      s('점심으로 돼지국밥을 먹었는데 정말 맛있었어요.', 'For lunch I ate pork soup rice, and it was really delicious.', 'দুপুরে শূকরের স্যুপ-ভাত খেলাম, সত্যিই মজা ছিল।', [['점심', 'lunch', 'দুপুরের খাবার'], ['정말', 'really', 'সত্যিই']]),
      s('시장에서 기념품도 샀어요.', 'I also bought souvenirs at the market.', 'বাজারে স্মারকও কিনলাম।', [['기념품', 'souvenir', 'স্মারক']]),
      s('저녁에는 광안대교의 야경을 봤어요.', 'In the evening I saw the night view of Gwangan Bridge.', 'সন্ধ্যায় গোয়াংআন সেতুর রাতের দৃশ্য দেখলাম।', [['야경', 'night view', 'রাতের দৃশ্য']]),
      s('다리가 반짝반짝 빛났어요.', 'The bridge sparkled brightly.', 'সেতুটি ঝলমল করছিল।', [['다리', 'bridge', 'সেতু'], ['빛났어요', 'shone', 'ঝলমল করছিল']]),
      s('다음에는 가족과 함께 오고 싶어요.', 'Next time I want to come with my family.', 'পরেরবার পরিবারের সঙ্গে আসতে চাই।', [['다음에는', 'next time', 'পরেরবার'], ['오고 싶어요', 'want to come', 'আসতে চাই']]),
      s('부산은 잊을 수 없는 도시예요.', 'Busan is an unforgettable city.', 'বুসান ভোলার মতো শহর নয়।', [['잊을 수 없는', 'unforgettable', 'ভোলার মতো নয়'], ['도시', 'city', 'শহর']]),
    ],
    questions: [
      q('How did the writer travel to Busan?', 'লেখক কীভাবে বুসানে গেলেন?', [['버스', 'By bus', 'বাসে'], ['기차', 'By train', 'ট্রেনে'], ['비행기', 'By plane', 'বিমানে']], 1, '기차로 세 시간 — three hours by train.', '기차로 세 시간 — ট্রেনে তিন ঘণ্টা।'),
      q('What did they eat for lunch?', 'দুপুরে কী খেলেন?', [['비빔밥', 'Bibimbap', 'বিবিমবাপ'], ['돼지국밥', 'Pork soup rice', 'শূকরের স্যুপ-ভাত'], ['냉면', 'Cold noodles', 'ঠান্ডা নুডলস']], 1, '돼지국밥을 먹었어요 — pork soup rice.', '돼지국밥을 먹었어요 — শূকরের স্যুপ-ভাত।'),
      q('What did they see in the evening?', 'সন্ধ্যায় কী দেখলেন?', [['야경', 'The night view', 'রাতের দৃশ্য'], ['영화', 'A movie', 'সিনেমা'], ['공연', 'A performance', 'অনুষ্ঠান']], 0, '광안대교의 야경 — the bridge night view.', '광안대교의 야경 — সেতুর রাতের দৃশ্য।'),
      q('Who do they want to bring next time?', 'পরেরবার কাকে নিয়ে আসতে চান?', [['친구', 'A friend', 'বন্ধু'], ['가족', 'Family', 'পরিবার'], ['선생님', 'A teacher', 'শিক্ষক']], 1, '가족과 함께 오고 싶어요 — with family.', '가족과 함께 오고 싶어요 — পরিবারের সঙ্গে।'),
    ],
  },
  {
    id: 'grandmas-kimchi',
    titleKo: '할머니의 김치',
    titleEn: "Grandma's Kimchi",
    titleBn: 'দাদির কিমচি',
    level: 2,
    fromDay: 44,
    minutes: 4,
    sentences: [
      s('겨울이 오면 할머니는 김치를 담그세요.', 'When winter comes, Grandma makes kimchi.', 'শীত এলে দাদি কিমচি বানান।', [['겨울', 'winter', 'শীত'], ['할머니', 'grandmother', 'দাদি'], ['담그세요', 'makes (kimchi)', 'বানান']]),
      s('배추를 소금에 절이고 양념을 만드세요.', 'She salts the cabbage and makes the seasoning.', 'তিনি বাঁধাকপি লবণে মাখান আর মসলা বানান।', [['배추', 'cabbage', 'বাঁধাকপি'], ['소금', 'salt', 'লবণ'], ['양념', 'seasoning', 'মসলা']]),
      s('고춧가루 때문에 양념이 빨개요.', 'The seasoning is red because of the chili powder.', 'মরিচের গুঁড়োর জন্য মসলা লাল।', [['고춧가루', 'chili powder', 'মরিচের গুঁড়ো'], ['빨개요', 'is red', 'লাল']]),
      s('온 가족이 모여서 함께 일해요.', 'The whole family gathers and works together.', 'পুরো পরিবার জড়ো হয়ে একসঙ্গে কাজ করে।', [['온 가족', 'the whole family', 'পুরো পরিবার'], ['모여서', 'gathers and', 'জড়ো হয়ে']]),
      s('저는 배추에 양념을 발랐어요.', 'I spread the seasoning on the cabbage.', 'আমি বাঁধাকপিতে মসলা মাখালাম।', [['발랐어요', 'spread', 'মাখালাম']]),
      s('손이 조금 매웠지만 재미있었어요.', 'My hands stung a little, but it was fun.', 'হাতে একটু ঝাল লাগল, কিন্তু মজা ছিল।', [['매웠지만', 'was spicy, but', 'ঝাল লাগল, কিন্তু'], ['재미있었어요', 'was fun', 'মজা ছিল']]),
      s('할머니는 김치를 큰 통에 넣으셨어요.', 'Grandma put the kimchi in a big container.', 'দাদি কিমচি বড় পাত্রে রাখলেন।', [['큰 통', 'big container', 'বড় পাত্র'], ['넣으셨어요', 'put in', 'রাখলেন']]),
      s('“맛있게 익어라”라고 말씀하셨어요.', '“Ripen deliciously,” she said.', '“মজা করে পাকো,” তিনি বললেন।', [['익어라', 'ripen!', 'পাকো'], ['말씀하셨어요', 'said (honorific)', 'বললেন']]),
      s('한 달 후 김치가 딱 맞게 익었어요.', 'A month later the kimchi ripened just right.', 'এক মাস পরে কিমচি ঠিকমতো পাকল।', [['딱 맞게', 'just right', 'ঠিকমতো'], ['익었어요', 'ripened', 'পাকল']]),
      s('할머니의 김치는 사랑의 맛이에요.', "Grandma's kimchi tastes like love.", 'দাদির কিমচির স্বাদ ভালোবাসার মতো।', [['사랑', 'love', 'ভালোবাসা'], ['맛', 'taste', 'স্বাদ']]),
    ],
    questions: [
      q('When does Grandma make kimchi?', 'দাদি কখন কিমচি বানান?', [['여름', 'In summer', 'গ্রীষ্মে'], ['겨울', 'In winter', 'শীতে'], ['봄', 'In spring', 'বসন্তে']], 1, '겨울이 오면 — when winter comes.', '겨울이 오면 — শীত এলে।'),
      q('Why is the seasoning red?', 'মসলা লাল কেন?', [['소금 때문에', 'Because of salt', 'লবণের জন্য'], ['고춧가루 때문에', 'Because of chili powder', 'মরিচের গুঁড়োর জন্য'], ['배추 때문에', 'Because of cabbage', 'বাঁধাকপির জন্য']], 1, '고춧가루 때문에 빨개요 — because of chili powder.', '고춧가루 때문에 빨개요 — মরিচের গুঁড়োর জন্য।'),
      q('How did the writer’s hands feel?', 'লেখকের হাত কেমন লাগল?', [['차가웠어요', 'Cold', 'ঠান্ডা'], ['조금 매웠어요', 'A little spicy/stinging', 'একটু ঝাল'], ['아팠어요', 'Painful', 'ব্যথা']], 1, '손이 조금 매웠지만 — stung a little, but fun.', '손이 조금 매웠지만 — একটু ঝাল, কিন্তু মজা।'),
      q('How long until the kimchi ripened?', 'কিমচি পাকতে কতদিন লাগল?', [['일주일', 'One week', 'এক সপ্তাহ'], ['한 달', 'One month', 'এক মাস'], ['일 년', 'One year', 'এক বছর']], 1, '한 달 후 익었어요 — after one month.', '한 달 후 익었어요 — এক মাস পরে।'),
    ],
  },
  {
    id: 'momo-the-cat',
    titleKo: '작은 고양이 모모',
    titleEn: 'Momo the Little Cat',
    titleBn: 'ছোট বিড়াল মোমো',
    level: 3,
    fromDay: 50,
    minutes: 5,
    sentences: [
      s('어느 비 오는 저녁, 현관 앞에서 작은 소리가 들렸어요.', 'One rainy evening, a small sound was heard at the front door.', 'এক বৃষ্টির সন্ধ্যায় দরজার সামনে ছোট শব্দ শোনা গেল।', [['현관', 'front door / entrance', 'দরজা'], ['소리', 'sound', 'শব্দ'], ['들렸어요', 'was heard', 'শোনা গেল']]),
      s('문을 열어 보니 젖은 고양이 한 마리가 떨고 있었어요.', 'When I opened the door, a wet cat was trembling.', 'দরজা খুলে দেখি ভেজা একটি বিড়াল কাঁপছে।', [['젖은', 'wet', 'ভেজা'], ['고양이', 'cat', 'বিড়াল'], ['떨고 있었어요', 'was trembling', 'কাঁপছিল']]),
      s('저는 수건으로 고양이를 닦아 주고 우유를 줬어요.', 'I dried the cat with a towel and gave it milk.', 'আমি তোয়ালে দিয়ে বিড়ালটাকে মুছে দুধ দিলাম।', [['수건', 'towel', 'তোয়ালে'], ['닦아 주고', 'dried and', 'মুছে'], ['우유', 'milk', 'দুধ']]),
      s('고양이는 우유를 다 마시고 제 무릎에서 잠들었어요.', 'The cat drank all the milk and fell asleep on my lap.', 'বিড়ালটা সব দুধ খেয়ে আমার কোলে ঘুমিয়ে পড়ল।', [['무릎', 'lap / knees', 'কোল / হাঁটু'], ['잠들었어요', 'fell asleep', 'ঘুমিয়ে পড়ল']]),
      s('다음 날 동물병원에 데려갔더니 건강하다고 했어요.', 'The next day I took it to the vet, and they said it was healthy.', 'পরের দিন পশু হাসপাতালে নিলে তারা বলল সুস্থ আছে।', [['동물병원', 'vet / animal hospital', 'পশু হাসপাতাল'], ['건강하다고', 'that it is healthy', 'সুস্থ আছে']]),
      s('저는 고양이에게 “모모”라는 이름을 지어 줬어요.', 'I gave the cat the name “Momo”.', 'আমি বিড়ালটার নাম দিলাম “মোমো”।', [['이름', 'name', 'নাম'], ['지어 줬어요', 'gave (a name)', 'দিলাম']]),
      s('모모는 이제 아침마다 저를 깨워요.', 'Now Momo wakes me up every morning.', 'মোমো এখন প্রতিদিন সকালে আমাকে জাগায়।', [['아침마다', 'every morning', 'প্রতিদিন সকালে'], ['깨워요', 'wakes up', 'জাগায়']]),
      s('제가 공부할 때는 책상 위에 앉아 가만히 쳐다봐요.', 'When I study, it sits on the desk and quietly watches me.', 'আমি পড়ার সময় সে টেবিলে বসে চুপচাপ তাকিয়ে থাকে।', [['책상', 'desk', 'টেবিল'], ['가만히', 'quietly / still', 'চুপচাপ'], ['쳐다봐요', 'watches', 'তাকিয়ে থাকে']]),
      s('가끔은 제 노트를 베개처럼 베고 자기도 해요.', 'Sometimes it even sleeps using my notebook as a pillow.', 'মাঝে মাঝে আমার খাতাকে বালিশের মতো করে ঘুমায়ও।', [['가끔은', 'sometimes', 'মাঝে মাঝে'], ['노트', 'notebook', 'খাতা'], ['베개', 'pillow', 'বালিশ']]),
      s('작은 고양이 한 마리가 제 일상을 따뜻하게 만들었어요.', 'One little cat made my everyday life warm.', 'একটি ছোট বিড়াল আমার প্রতিদিনের জীবন উষ্ণ করে দিল।', [['일상', 'everyday life', 'প্রতিদিনের জীবন'], ['따뜻하게', 'warmly', 'উষ্ণ করে']]),
    ],
    questions: [
      q('Where was the cat found?', 'বিড়ালটাকে কোথায় পাওয়া গেল?', [['공원', 'In a park', 'পার্কে'], ['현관 앞', 'At the front door', 'দরজার সামনে'], ['학교', 'At school', 'স্কুলে']], 1, '현관 앞에서 소리가 들렸어요 — at the front door.', '현관 앞에서 소리가 들렸어요 — দরজার সামনে।'),
      q('What did the writer give the cat?', 'লেখক বিড়ালটাকে কী দিলেন?', [['물', 'Water', 'পানি'], ['우유', 'Milk', 'দুধ'], ['생선', 'Fish', 'মাছ']], 1, '우유를 줬어요 — gave it milk.', '우유를 줬어요 — দুধ দিলেন।'),
      q('What did the vet say?', 'পশু চিকিৎসক কী বললেন?', [['아프다고', 'That it was sick', 'অসুস্থ'], ['건강하다고', 'That it was healthy', 'সুস্থ'], ['어리다고', 'That it was young', 'ছোট']], 1, '건강하다고 했어요 — said it was healthy.', '건강하다고 했어요 — সুস্থ বললেন।'),
      q('What does Momo do while the writer studies?', 'লেখক পড়ার সময় মোমো কী করে?', [['놀아요', 'Plays', 'খেলে'], ['책상 위에 앉아 쳐다봐요', 'Sits on the desk and watches', 'টেবিলে বসে তাকায়'], ['밖에 나가요', 'Goes outside', 'বাইরে যায়']], 1, '책상 위에 앉아 가만히 쳐다봐요 — sits and watches quietly.', '책상 위에 앉아 가만히 쳐다봐요 — চুপচাপ তাকায়।'),
    ],
  },
  {
    id: 'test-day',
    titleKo: '한국어 시험 날',
    titleEn: 'Korean Test Day',
    titleBn: 'কোরিয়ান পরীক্ষার দিন',
    level: 3,
    fromDay: 56,
    minutes: 5,
    sentences: [
      s('오늘은 드디어 한국어 시험 날이에요.', 'Today is finally the day of the Korean test.', 'আজ অবশেষে কোরিয়ান পরীক্ষার দিন।', [['드디어', 'finally', 'অবশেষে'], ['시험', 'test / exam', 'পরীক্ষা']]),
      s('라힘 씨는 두 달 동안 매일 공부했어요.', 'Rahim studied every day for two months.', 'রহিম দুই মাস ধরে প্রতিদিন পড়েছে।', [['두 달 동안', 'for two months', 'দুই মাস ধরে']]),
      s('아침에 일찍 일어나서 단어를 복습했어요.', 'He woke up early in the morning and reviewed vocabulary.', 'সকালে তাড়াতাড়ি উঠে শব্দ রিভিশন দিল।', [['일찍', 'early', 'তাড়াতাড়ি'], ['복습했어요', 'reviewed', 'রিভিশন দিল']]),
      s('시험장에 도착했을 때 조금 긴장됐어요.', 'When he arrived at the test centre, he was a little nervous.', 'পরীক্ষা কেন্দ্রে পৌঁছে সে একটু নার্ভাস হলো।', [['시험장', 'test centre', 'পরীক্ষা কেন্দ্র'], ['긴장됐어요', 'was nervous', 'নার্ভাস হলো']]),
      s('하지만 문제를 읽어 보니 아는 내용이 많았어요.', 'But when he read the questions, there was a lot he knew.', 'কিন্তু প্রশ্ন পড়ে দেখল জানা বিষয় অনেক।', [['문제', 'question / problem', 'প্রশ্ন'], ['내용', 'content', 'বিষয়']]),
      s('듣기 문제도 천천히 들으니 이해할 수 있었어요.', 'He could understand the listening questions too when he listened slowly.', 'শোনার প্রশ্নও ধীরে শুনলে বুঝতে পারল।', [['듣기', 'listening', 'শোনা'], ['이해할 수 있었어요', 'could understand', 'বুঝতে পারল']]),
      s('쓰기에서는 자기소개를 썼어요.', 'In the writing section, he wrote a self-introduction.', 'লেখার অংশে সে আত্মপরিচয় লিখল।', [['쓰기', 'writing', 'লেখা'], ['자기소개', 'self-introduction', 'আত্মপরিচয়']]),
      s('시험이 끝난 후 친구들과 떡볶이를 먹었어요.', 'After the test ended, he ate tteokbokki with friends.', 'পরীক্ষা শেষে বন্ধুদের সঙ্গে তকবোক্কি খেল।', [['끝난 후', 'after it ended', 'শেষে'], ['떡볶이', 'tteokbokki', 'তকবোক্কি']]),
      s('일주일 후 결과는 합격이었어요!', 'A week later, the result was a pass!', 'এক সপ্তাহ পরে ফলাফল পাস!', [['결과', 'result', 'ফলাফল'], ['합격', 'pass', 'পাস']]),
      s('라힘 씨는 이제 한국 유학을 꿈꾸고 있어요.', 'Rahim now dreams of studying in Korea.', 'রহিম এখন কোরিয়ায় পড়ার স্বপ্ন দেখে।', [['유학', 'studying abroad', 'বিদেশে পড়া'], ['꿈꾸고 있어요', 'is dreaming of', 'স্বপ্ন দেখে']]),
    ],
    questions: [
      q('How long did Rahim study?', 'রহিম কতদিন পড়েছে?', [['한 달', 'One month', 'এক মাস'], ['두 달', 'Two months', 'দুই মাস'], ['일 년', 'One year', 'এক বছর']], 1, '두 달 동안 매일 공부했어요 — every day for two months.', '두 달 동안 매일 공부했어요 — দুই মাস ধরে প্রতিদিন।'),
      q('How did he feel at the test centre?', 'পরীক্ষা কেন্দ্রে সে কেমন অনুভব করল?', [['조금 긴장됐어요', 'A little nervous', 'একটু নার্ভাস'], ['졸렸어요', 'Sleepy', 'ঘুম পাচ্ছিল'], ['화가 났어요', 'Angry', 'রাগ হলো']], 0, '조금 긴장됐어요 — a little nervous.', '조금 긴장됐어요 — একটু নার্ভাস।'),
      q('What did he write in the writing section?', 'লেখার অংশে সে কী লিখল?', [['편지', 'A letter', 'চিঠি'], ['자기소개', 'A self-introduction', 'আত্মপরিচয়'], ['일기', 'A diary', 'ডায়েরি']], 1, '자기소개를 썼어요 — a self-introduction.', '자기소개를 썼어요 — আত্মপরিচয়।'),
      q('What was the result?', 'ফলাফল কী হলো?', [['불합격', 'Fail', 'ফেল'], ['합격', 'Pass', 'পাস'], ['아직 몰라요', 'Not known yet', 'এখনো জানা যায়নি']], 1, '결과는 합격이었어요 — he passed.', '결과는 합격이었어요 — পাস।'),
    ],
  },
];

export function getStory(id: string): Story | null {
  return STORIES.find((story) => story.id === id) ?? null;
}

/** Unique glossary for a story, in first-appearance order. */
export function storyGlossary(story: Story): StoryVocab[] {
  const seen = new Set<string>();
  const out: StoryVocab[] = [];
  for (const sentence of story.sentences) {
    for (const word of sentence.vocab) {
      if (seen.has(word.ko)) continue;
      seen.add(word.ko);
      out.push(word);
    }
  }
  return out;
}

export interface StoryGrade {
  correct: number;
  total: number;
  /** Per-question correctness; unanswered counts as wrong. */
  results: boolean[];
}

export function gradeStory(story: Story, answers: (number | null)[]): StoryGrade {
  const results = story.questions.map((question, i) => answers[i] === question.answer);
  return { correct: results.filter(Boolean).length, total: story.questions.length, results };
}

/** Base XP for finishing a story at this level, before the score bonus. */
export function storyBaseXp(level: Story['level']): number {
  return level === 1 ? 15 : level === 2 ? 20 : 25;
}

/**
 * XP for a completion. Full award the first time; afterwards only the
 * improvement over the previous best score earns XP, so re-reading a story
 * cannot farm XP. Always within recordPracticeXp's 50 cap.
 */
export function storyXp(story: Story, correct: number, previousBest: number | null): number {
  const base = storyBaseXp(story.level);
  const perCorrect = 5;
  if (previousBest === null) return Math.min(50, base + correct * perCorrect);
  const improvement = Math.max(0, correct - previousBest);
  return improvement * perCorrect;
}

export interface StoryProgressEntry {
  best: number;
  total: number;
  completions: number;
  completedAt: string;
}

export type StoryProgress = Record<string, StoryProgressEntry>;

export function storyStorageKey(userId: string | null | undefined): string {
  return `hangul60:stories:${userId || 'guest'}`;
}

/** Defensive parse: anything malformed is dropped, never thrown. */
export function parseStoryProgress(raw: string | null): StoryProgress {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: StoryProgress = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!getStory(id) || !value || typeof value !== 'object') continue;
      const entry = value as Partial<StoryProgressEntry>;
      if (typeof entry.best !== 'number' || typeof entry.total !== 'number') continue;
      out[id] = {
        best: Math.max(0, Math.floor(entry.best)),
        total: Math.max(0, Math.floor(entry.total)),
        completions: typeof entry.completions === 'number' ? Math.max(1, Math.floor(entry.completions)) : 1,
        completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : '',
      };
    }
    return out;
  } catch {
    return {};
  }
}

export function loadStoryProgress(userId: string | null | undefined): StoryProgress {
  if (typeof localStorage === 'undefined') return {};
  try {
    return parseStoryProgress(localStorage.getItem(storyStorageKey(userId)));
  } catch {
    return {};
  }
}

/** Records a completion, keeping the best score. Returns the new progress. */
export function recordStoryCompletion(
  progress: StoryProgress,
  story: Story,
  correct: number,
  now: Date = new Date(),
): StoryProgress {
  const prev = progress[story.id];
  return {
    ...progress,
    [story.id]: {
      best: Math.max(prev?.best ?? 0, correct),
      total: story.questions.length,
      completions: (prev?.completions ?? 0) + 1,
      completedAt: now.toISOString(),
    },
  };
}

export function saveStoryProgress(userId: string | null | undefined, progress: StoryProgress): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(storyStorageKey(userId), JSON.stringify(progress));
  } catch {
    // Storage full/blocked: the story still counts for this session.
  }
}

export function storiesCompletedCount(progress: StoryProgress): number {
  return STORIES.filter((story) => progress[story.id]).length;
}
