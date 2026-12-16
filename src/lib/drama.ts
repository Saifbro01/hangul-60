export interface DramaLine { speaker:string; ko:string; en:string; bn:string }
export interface DramaScene { id:string; titleEn:string; titleBn:string; placeEn:string; placeBn:string; lines:DramaLine[]; quiz:{qEn:string;qBn:string;optionsEn:string[];optionsBn:string[];answer:number}[] }
const L=(speaker:string,ko:string,en:string,bn:string):DramaLine=>({speaker,ko,en,bn});
export const DRAMA_SCENES: DramaScene[] = [
{id:'cafe',titleEn:'First Meeting at the Café',titleBn:'ক্যাফেতে প্রথম দেখা',placeEn:'A rainy café in Seoul',placeBn:'সিউলের বৃষ্টির ক্যাফে',lines:[
L('민준','우산이 없으세요?','Don’t you have an umbrella?','আপনার ছাতা নেই?'),
L('서연','네, 집에 두고 왔어요.','Yes, I left it at home.','হ্যাঁ, বাসায় রেখে এসেছি।'),
L('민준','같이 가요. 역까지 데려다줄게요.','Let’s go together. I’ll take you to the station.','একসাথে যাই। স্টেশন পর্যন্ত পৌঁছে দেব।'),
L('서연','정말요? 감사합니다.','Really? Thank you.','সত্যি? ধন্যবাদ।'),
L('민준','커피 한 잔 어때요? 비가 그칠 때까지요.','How about coffee, until the rain stops?','বৃষ্টি থামা পর্যন্ত কফি খাবেন?'),
L('서연','좋아요. 오늘은 제가 살게요.','Sounds good. Today it’s on me.','ভালো। আজ আমি খাওয়াব।')],
quiz:[{qEn:'Why does Seoyeon need help?',qBn:'সোইয়নের সাহায্য কেন দরকার?',optionsEn:['No umbrella','No money','Lost phone'],optionsBn:['ছাতা নেই','টাকা নেই','ফোন হারিয়েছে'],answer:0},{qEn:'Who pays for coffee?',qBn:'কফির টাকা কে দেবে?',optionsEn:['Minjun','Seoyeon','Nobody'],optionsBn:['মিনজুন','সোইয়ন','কেউ না'],answer:1}]},
{id:'office',titleEn:'The New Coworker',titleBn:'নতুন সহকর্মী',placeEn:'First day at the office',placeBn:'অফিসে প্রথম দিন',lines:[
L('지우','안녕하세요, 오늘부터 같이 일해요.','Hello, we’ll work together from today.','হ্যালো, আজ থেকে একসাথে কাজ করব।'),
L('현우','반갑습니다. 모르는 게 많으니까 도와주세요.','Nice to meet you. Please help me, there’s a lot I don’t know.','দেখা হয়ে ভালো লাগলো। অনেক কিছু জানি না, সাহায্য করবেন।'),
L('지우','걱정 마세요. 천천히 배우면 돼요.','Don’t worry. You can learn slowly.','চিন্তা করবেন না। ধীরে ধীরে শিখলেই হবে।'),
L('현우','점심은 같이 먹을까요?','Shall we eat lunch together?','দুপুরে একসাথে খাবেন?'),
L('지우','좋아요. 맛있는 식당을 알아요.','Sure. I know a delicious restaurant.','ঠিক আছে। মজার একটা রেস্টুরেন্ট জানি।')],
quiz:[{qEn:'What is Hyeonwoo worried about?',qBn:'হিয়নউ কী নিয়ে চিন্তিত?',optionsEn:['Lunch','Not knowing things','The weather'],optionsBn:['দুপুরের খাবার','অনেক কিছু না জানা','আবহাওয়া'],answer:1}]},
{id:'bus',titleEn:'The Last Bus',titleBn:'শেষ বাস',placeEn:'A bus stop at night',placeBn:'রাতে বাস স্টপ',lines:[
L('하린','막차가 벌써 갔어요?','Has the last bus already gone?','শেষ বাস কি চলে গেছে?'),
L('도윤','네, 오 분 전에요.','Yes, five minutes ago.','হ্যাঁ, পাঁচ মিনিট আগে।'),
L('하린','어떡하죠? 집이 멀어요.','What do I do? My home is far.','কী করব? বাসা অনেক দূরে।'),
L('도윤','택시를 불러 드릴까요?','Shall I call a taxi for you?','আপনার জন্য ট্যাক্সি ডাকব?'),
L('하린','고마워요. 오늘 정말 친절하시네요.','Thank you. You’re really kind today.','ধন্যবাদ। আজ আপনি সত্যিই দয়ালু।')],
quiz:[{qEn:'When did the last bus leave?',qBn:'শেষ বাস কখন গেছে?',optionsEn:['Five minutes ago','An hour ago','It hasn’t come'],optionsBn:['পাঁচ মিনিট আগে','এক ঘণ্টা আগে','এখনো আসেনি'],answer:0}]},
{id:'market',titleEn:'Grandma’s Market Stall',titleBn:'দাদির বাজারের দোকান',placeEn:'A traditional market',placeBn:'ঐতিহ্যবাহী বাজার',lines:[
L('할머니','어서 와요. 오늘 사과가 달아요.','Welcome. The apples are sweet today.','আসুন। আজ আপেল মিষ্টি।'),
L('준호','얼마예요?','How much are they?','দাম কত?'),
L('할머니','다섯 개에 오천 원이에요.','Five for 5,000 won.','পাঁচটা পাঁচ হাজার ওন।'),
L('준호','열 개 주세요.','Please give me ten.','দশটা দিন।'),
L('할머니','하나 더 드릴게요. 또 와요.','I’ll give you one extra. Come again.','একটা বেশি দিচ্ছি। আবার আসবেন।')],
quiz:[{qEn:'How many apples does Junho buy?',qBn:'জুনহো কয়টা আপেল কেনে?',optionsEn:['Five','Ten','One'],optionsBn:['পাঁচটা','দশটা','একটা'],answer:1}]},
{id:'rain',titleEn:'A Promise in the Rain',titleBn:'বৃষ্টিতে প্রতিশ্রুতি',placeEn:'Under one umbrella',placeBn:'এক ছাতার নিচে',lines:[
L('예린','왜 아직 안 갔어요?','Why haven’t you left yet?','এখনো যাননি কেন?'),
L('태오','당신을 기다렸어요.','I was waiting for you.','আপনার জন্য অপেক্ষা করছিলাম।'),
L('예린','비가 많이 오는데요.','But it’s raining a lot.','কিন্তু অনেক বৃষ্টি হচ্ছে।'),
L('태오','괜찮아요. 내일도 여기서 만나요.','It’s okay. Let’s meet here tomorrow too.','ঠিক আছে। কালও এখানে দেখা করি।'),
L('예린','약속해요.','I promise.','প্রতিশ্রুতি দিচ্ছি।')],
quiz:[{qEn:'Why did Taeo stay?',qBn:'তেও কেন থেকে গেল?',optionsEn:['Waiting for Yerin','Lost his key','Working late'],optionsBn:['ইয়েরিনের জন্য অপেক্ষা','চাবি হারিয়েছে','দেরি করে কাজ'],answer:0}]},
{id:'dream',titleEn:'Chasing the Dream',titleBn:'স্বপ্নের পেছনে',placeEn:'A small practice room',placeBn:'ছোট অনুশীলন ঘর',lines:[
L('수아','저는 가수가 되고 싶어요.','I want to become a singer.','আমি গায়িকা হতে চাই।'),
L('민재','매일 연습하고 있어요?','Do you practice every day?','প্রতিদিন অনুশীলন করো?'),
L('수아','네, 힘들지만 포기하지 않아요.','Yes, it’s hard but I won’t give up.','হ্যাঁ, কঠিন কিন্তু হাল ছাড়ব না।'),
L('민재','당신은 꼭 성공할 거예요.','You will definitely succeed.','তুমি অবশ্যই সফল হবে।'),
L('수아','응원해 줘서 고마워요.','Thanks for cheering me on.','উৎসাহ দেওয়ার জন্য ধন্যবাদ।')],
quiz:[{qEn:'What does Sua want to become?',qBn:'সুআ কী হতে চায়?',optionsEn:['A teacher','A singer','A doctor'],optionsBn:['শিক্ষক','গায়িকা','ডাক্তার'],answer:1}]},
];
export const dramaXp=(correct:number)=>Math.min(30,Math.max(0,correct*10));
