export interface EpsWord { ko: string; rom: string; en: string; bn: string; cat: 'work'|'safety'|'tools'|'signs' }
export const EPS_WORDS: EpsWord[] = [
['공장','gongjang','factory','কারখানা','work'],['작업','jageop','work / task','কাজ','work'],['근로자','geulloja','worker','শ্রমিক','work'],['사장님','sajangnim','boss / owner','মালিক / বস','work'],['동료','dongnyo','coworker','সহকর্মী','work'],['출근','chulgeun','going to work','কাজে যাওয়া','work'],['퇴근','toegeun','leaving work','কাজ থেকে ফেরা','work'],['야근','yageun','night overtime','রাতের ওভারটাইম','work'],['월급','wolgeup','monthly salary','মাসিক বেতন','work'],['계약서','gyeyakseo','contract','চুক্তিপত্র','work'],['휴가','hyuga','holiday / leave','ছুটি','work'],['조립','jorip','assembly','জোড়া লাগানো','work'],
['안전','anjeon','safety','নিরাপত্তা','safety'],['위험','wiheom','danger','বিপদ','safety'],['조심','josim','be careful','সাবধান','safety'],['안전모','anjeonmo','safety helmet','নিরাপত্তা হেলমেট','safety'],['장갑','janggap','gloves','দস্তানা','safety'],['마스크','maseukeu','mask','মাস্ক','safety'],['화재','hwajae','fire (disaster)','অগ্নিকাণ্ড','safety'],['비상구','bisanggu','emergency exit','জরুরি বের হওয়ার পথ','safety'],['금지','geumji','prohibited','নিষেধ','safety'],['주의','juui','caution','সতর্কতা','safety'],['사고','sago','accident','দুর্ঘটনা','safety'],['병원','byeongwon','hospital','হাসপাতাল','safety'],
['기계','gigye','machine','মেশিন','tools'],['공구','gonggu','tools','যন্ত্রপাতি','tools'],['망치','mangchi','hammer','হাতুড়ি','tools'],['드릴','deuril','drill','ড্রিল','tools'],['나사','nasa','screw','স্ক্রু','tools'],['상자','sangja','box','বাক্স','tools'],['지게차','jigecha','forklift','ফর্কলিফট','tools'],['버튼','beoteun','button','বোতাম','tools'],['전원','jeonwon','power (electric)','বিদ্যুৎ / পাওয়ার','tools'],['부품','bupum','parts','যন্ত্রাংশ','tools'],['포장','pojang','packaging','প্যাকেজিং','tools'],['검사','geomsa','inspection','পরীক্ষা / যাচাই','tools'],
['입구','ipgu','entrance','প্রবেশপথ','signs'],['출구','chulgu','exit','বের হওয়ার পথ','signs'],['화장실','hwajangsil','toilet','টয়লেট','signs'],['식당','sikdang','cafeteria','ক্যান্টিন','signs'],['사무실','samusil','office','অফিস','signs'],['창고','changgo','warehouse','গুদাম','signs'],['주차장','juchajang','parking lot','পার্কিং','signs'],['흡연','heubyeon','smoking','ধূমপান','signs'],['금연','geumyeon','no smoking','ধূমপান নিষেধ','signs'],['관계자 외 출입금지','gwangyeja oe churip geumji','staff only','শুধু কর্মীদের জন্য','signs'],['작업 중','jageop jung','work in progress','কাজ চলছে','signs'],['사용 중','sayong jung','in use','ব্যবহার হচ্ছে','signs'],
].map(([ko,rom,en,bn,cat])=>({ko,rom,en,bn,cat:cat as EpsWord['cat']}));

export interface EpsQuestion { type:'listening'|'reading'; speak?:string; passage?:string; qEn:string; qBn:string; optionsEn:string[]; optionsBn:string[]; answer:number }
const Q = (type:EpsQuestion['type'],text:string,qEn:string,qBn:string,opts:[string,string][],answer:number):EpsQuestion=>({type,...(type==='listening'?{speak:text}:{passage:text}),qEn,qBn,optionsEn:opts.map(o=>o[0]),optionsBn:opts.map(o=>o[1]),answer});
export const EPS_QUESTIONS: EpsQuestion[] = [
Q('listening','안전모를 쓰세요.','What must you wear?','কী পরতে হবে?',[['Safety helmet','নিরাপত্তা হেলমেট'],['Gloves','দস্তানা'],['Mask','মাস্ক'],['Shoes','জুতা']],0),
Q('listening','오늘은 야근이 있습니다.','What is happening today?','আজ কী আছে?',[['A holiday','ছুটি'],['Night overtime','রাতের ওভারটাইম'],['A meeting','সভা'],['Salary day','বেতনের দিন']],1),
Q('listening','기계를 멈추세요.','What should you do?','কী করতে হবে?',[['Start the machine','মেশিন চালু'],['Clean the machine','মেশিন পরিষ্কার'],['Stop the machine','মেশিন বন্ধ'],['Move the machine','মেশিন সরানো']],2),
Q('listening','상자를 창고로 옮기세요.','Where should the box go?','বাক্স কোথায় নিতে হবে?',[['Office','অফিস'],['Warehouse','গুদাম'],['Cafeteria','ক্যান্টিন'],['Parking lot','পার্কিং']],1),
Q('listening','위험하니까 조심하세요.','Why be careful?','কেন সাবধান হতে হবে?',[['It is noisy','শব্দ বেশি'],['It is dangerous','বিপজ্জনক'],['It is late','দেরি হয়েছে'],['It is cold','ঠান্ডা']],1),
Q('listening','월급은 십 일에 받습니다.','When is salary received?','বেতন কবে পাওয়া যায়?',[['On the 1st','১ তারিখে'],['On the 5th','৫ তারিখে'],['On the 10th','১০ তারিখে'],['On the 25th','২৫ তারিখে']],2),
Q('listening','장갑을 끼고 작업하세요.','How should you work?','কীভাবে কাজ করতে হবে?',[['Wearing gloves','দস্তানা পরে'],['Quickly','দ্রুত'],['Alone','একা'],['Sitting down','বসে']],0),
Q('listening','화재가 나면 비상구로 나가세요.','If there is a fire, where do you go?','আগুন লাগলে কোথায় যাবে?',[['Warehouse','গুদাম'],['Emergency exit','জরুরি পথ'],['Office','অফিস'],['Toilet','টয়লেট']],1),
Q('listening','부품을 검사하세요.','What should you inspect?','কী যাচাই করতে হবে?',[['The contract','চুক্তি'],['The parts','যন্ত্রাংশ'],['The box','বাক্স'],['The helmet','হেলমেট']],1),
Q('listening','내일은 휴가입니다.','What is tomorrow?','আগামীকাল কী?',[['Overtime','ওভারটাইম'],['Inspection','যাচাই'],['A day off','ছুটি'],['Pay day','বেতন']],2),
Q('reading','금연','What does this sign mean?','এই সাইন মানে কী?',[['Smoking area','ধূমপানের জায়গা'],['No smoking','ধূমপান নিষেধ'],['Fire exit','আগুনের পথ'],['No entry','প্রবেশ নিষেধ']],1),
Q('reading','관계자 외 출입금지','Who may enter?','কারা ঢুকতে পারবে?',[['Everyone','সবাই'],['Visitors','অতিথি'],['Staff only','শুধু কর্মী'],['Drivers','চালক']],2),
Q('reading','작업 중','What is happening?','কী হচ্ছে?',[['Work in progress','কাজ চলছে'],['Lunch time','দুপুরের খাবার'],['Closed','বন্ধ'],['Cleaning','পরিষ্কার']],0),
Q('reading','비상구','What is this?','এটা কী?',[['Entrance','প্রবেশপথ'],['Emergency exit','জরুরি পথ'],['Warehouse','গুদাম'],['Office','অফিস']],1),
Q('reading','안전모 착용','What must workers do?','কর্মীদের কী করতে হবে?',[['Wear a helmet','হেলমেট পরা'],['Wear gloves','দস্তানা পরা'],['Wash hands','হাত ধোয়া'],['Show ID','আইডি দেখানো']],0),
Q('reading','식당: 점심 12시–1시','When is lunch?','দুপুরের খাবার কখন?',[['11–12','১১–১২'],['12–1','১২–১'],['1–2','১–২'],['6–7','৬–৭']],1),
Q('reading','위험: 고압 전기','What is the danger?','বিপদ কী?',[['Fire','আগুন'],['High-voltage electricity','উচ্চ ভোল্টেজ বিদ্যুৎ'],['Falling objects','জিনিস পড়া'],['Noise','শব্দ']],1),
Q('reading','주차 금지','What is prohibited?','কী নিষেধ?',[['Smoking','ধূমপান'],['Parking','পার্কিং'],['Entry','প্রবেশ'],['Photography','ছবি তোলা']],1),
Q('reading','사용 중','What does it mean?','মানে কী?',[['Broken','নষ্ট'],['In use','ব্যবহার হচ্ছে'],['For sale','বিক্রির জন্য'],['Empty','খালি']],1),
Q('reading','출근 시간: 오전 8시','When does work start?','কাজ কখন শুরু?',[['7 AM','সকাল ৭টা'],['8 AM','সকাল ৮টা'],['9 AM','সকাল ৯টা'],['8 PM','রাত ৮টা']],1),
];
export const epsXp = (correct:number)=>Math.min(30,Math.max(0,correct*2));
