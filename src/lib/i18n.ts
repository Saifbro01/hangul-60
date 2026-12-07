// Interface language for HANGUL 60.
// English strings double as translation keys, so any string that has not been
// translated yet simply stays in English instead of showing a missing key.

export type Language = 'en' | 'bn';

export const LANGUAGES: { id: Language; label: string; native: string }[] = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'bn', label: 'Bangla', native: 'বাংলা' },
];

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'bn';
}

const BN: Record<string, string> = {
  // Navigation
  Overview: 'ওভারভিউ',
  Dashboard: 'ড্যাশবোর্ড',
  'The course': 'কোর্স',
  'Learning path': 'শেখার পথ',
  'All lessons': 'সব লেসন',
  Practice: 'অনুশীলন',
  'Reading lab': 'রিডিং ল্যাব',
  'Typing trainer': 'টাইপিং ট্রেইনার',
  'Survival Korean': 'সারভাইভাল কোরিয়ান',
  'Smart revision': 'স্মার্ট রিভিশন',
  You: 'আপনি',
  Profile: 'প্রোফাইল',
  Achievements: 'অর্জন',
  Settings: 'সেটিংস',
  Home: 'হোম',
  Learn: 'শিখুন',
  Revision: 'রিভিশন',
  'Current streak': 'চলমান স্ট্রিক',
  'day streak': 'দিনের স্ট্রিক',
  days: 'দিন',
  'day of showing up': 'দিন ধরে এগোচ্ছেন',
  'days of showing up': 'দিন ধরে এগোচ্ছেন',

  // Common
  Back: 'ফিরে যান',
  'Go to dashboard': 'ড্যাশবোর্ডে যান',
  'Unlocked': 'আনলকড',
  'Locked': 'লকড',
  'Saved on device': 'ডিভাইসে সেভ করা',
  Syncing: 'সিঙ্ক হচ্ছে',
  Synced: 'সিঙ্ক হয়েছে',
  Offline: 'অফলাইন',
  'Sync error': 'সিঙ্ক সমস্যা',

  // Settings
  'Personalize how HANGUL 60 looks, sounds and speaks. Nothing here changes your learning progress.':
    'HANGUL 60 কীভাবে দেখাবে, শোনাবে এবং বলবে তা ঠিক করুন। এখানে কিছুই আপনার শেখার অগ্রগতি বদলায় না।',
  'Appearance': 'অ্যাপিয়ারেন্স',
  'Open settings': 'সেটিংস খুলুন',
  'Audio, language, notifications and appearance. Saved on this device; never touches your progress.':
    'অডিও, ভাষা, নোটিফিকেশন ও অ্যাপিয়ারেন্স। এই ডিভাইসে সেভ থাকে; আপনার progress-এ হাত দেয় না।',
  'Audio': 'অডিও',
  'Korean audio, voice and speed': 'কোরিয়ান অডিও, ভয়েস ও গতি',
  'Language': 'ভাষা',
  'Menus, buttons and settings': 'মেনু, বাটন ও সেটিংস',
  'Notifications': 'নোটিফিকেশন',
  'A gentle daily study reminder': 'প্রতিদিন পড়ার জন্য একটি মৃদু রিমাইন্ডার',
  'Theme and colours': 'থিম ও রঙ',
  'Interface language': 'ইন্টারফেসের ভাষা',
  'Choose the language used for menus, buttons and settings. Lesson content stays in English for now.':
    'মেনু, বাটন ও সেটিংসের ভাষা বাছুন। লেসনের বিষয়বস্তু আপাতত ইংরেজিতে থাকবে।',
  'Korean voice': 'কোরিয়ান ভয়েস',
  'Device default': 'ডিভাইসের ডিফল্ট',
  'Speaking speed': 'বলার গতি',
  'Volume': 'ভলিউম',
  'Auto-play on lessons': 'লেসনে অটো-প্লে',
  'When audio controls appear, play the Korean text automatically after your first tap anywhere in the app.':
    'অডিও কন্ট্রোল দেখা গেলে, অ্যাপে প্রথমবার যেকোনো জায়গায় ট্যাপ করার পর কোরিয়ান টেক্সট নিজে থেকেই বাজবে।',
  'Play a short sample': 'ছোট নমুনা শুনুন',
  'No Korean voice is installed on this device. Online audio will be used instead (needs internet).':
    'এই ডিভাইসে কোনো কোরিয়ান ভয়েস ইনস্টল নেই। এর বদলে অনলাইন অডিও ব্যবহার হবে (ইন্টারনেট লাগবে)।',
  'Daily study reminder': 'প্রতিদিনের পড়ার রিমাইন্ডার',
  'Remind me at': 'কখন মনে করাব',
  'Enable reminder': 'রিমাইন্ডার চালু করুন',
  'Send a test notification': 'টেস্ট নোটিফিকেশন পাঠান',
  'Reminders work while HANGUL 60 is open in a browser tab. A true background push reminder needs a server, which is not configured yet.':
    'HANGUL 60 ব্রাউজার ট্যাবে খোলা থাকলে রিমাইন্ডার কাজ করে। ব্যাকগ্রাউন্ডে পুশ রিমাইন্ডারের জন্য সার্ভার দরকার, যা এখনো কনফিগার করা নেই।',
  'Notifications are blocked in this browser. Allow them in the site settings, then reload.':
    'এই ব্রাউজারে নোটিফিকেশন ব্লক করা আছে। সাইট সেটিংসে অনুমতি দিন, তারপর রিলোড করুন।',
  'This browser does not support notifications.': 'এই ব্রাউজার নোটিফিকেশন সাপোর্ট করে না।',
  'Reminder enabled.': 'রিমাইন্ডার চালু হয়েছে।',
  'Reminder turned off.': 'রিমাইন্ডার বন্ধ হয়েছে।',
  'Notification permission was not granted.': 'নোটিফিকেশনের অনুমতি দেওয়া হয়নি।',
  'Test notification sent.': 'টেস্ট নোটিফিকেশন পাঠানো হয়েছে।',
  'Could not send the test notification.': 'টেস্ট নোটিফিকেশন পাঠানো যায়নি।',
  'Saved on this device and to your profile. A new device starts in English.':
    'এই ডিভাইসে এবং আপনার প্রোফাইলে সেভ হয়। নতুন ডিভাইসে শুরুতে ইংরেজি থাকবে।',

  // Dashboard
  'Good morning': 'শুভ সকাল',
  'Good afternoon': 'শুভ অপরাহ্ন',
  'Good evening': 'শুভ সন্ধ্যা',
  'Syncing your progress…': 'আপনার অগ্রগতি সিঙ্ক হচ্ছে…',
  'Progress could not sync. It is saved on this device.':
    'অগ্রগতি সিঙ্ক করা যায়নি। এটি এই ডিভাইসে সেভ আছে।',
  'Study streak': 'পড়ার স্ট্রিক',
  'Smart practice': 'স্মার্ট প্র্যাকটিস',
  'Spaced repetition': 'স্পেসড রিপিটিশন',
  'Cards due today': 'আজকের কার্ড',
  'Mistake words': 'ভুল শব্দ',
  'Modules': 'মডিউল',
  'Open the path': 'পথ খুলুন',
  'Practice Lab': 'প্র্যাকটিস ল্যাব',
  'Course progress': 'কোর্সের অগ্রগতি',
  'The daily hour': 'দৈনিক এক ঘণ্টা',
  'A balanced sixty minutes': 'ভারসাম্যপূর্ণ ষাট মিনিট',
  'The arc': 'যাত্রাপথ',
  'Available': 'চালু',
  'Soon': 'শীঘ্রই',
  'This week': 'এই সপ্তাহ',
  'Study rhythm': 'পড়ার ছন্দ',
  'Goal 60 min': 'লক্ষ্য ৬০ মিনিট',
  'Minutes studied per day': 'প্রতিদিন পড়ার মিনিট',
  Milestones: 'মাইলস্টোন',
  'View all achievements': 'সব অর্জন দেখুন',
  Recent: 'সাম্প্রতিক',
  'Daily tests': 'দৈনিক টেস্ট',
  'No tests yet': 'এখনো কোনো টেস্ট নেই',
  "Finish a lesson's daily test to see your scores here.":
    'নিজের স্কোর দেখতে একটি লেসনের দৈনিক টেস্ট শেষ করুন।',
  'Words to revisit': 'আবার দেখার শব্দ',
  'Nothing to revise yet': 'এখনো রিভিশনের কিছু নেই',
  'Words you miss in daily tests will appear here.':
    'দৈনিক টেস্টে যে শব্দগুলো ভুল করেন সেগুলো এখানে দেখা যাবে।',
  'Open smart revision': 'স্মার্ট রিভিশন খুলুন',
  'Continue learning': 'শেখা চালিয়ে যান',
  'View the path': 'পথ দেখুন',
  'Course complete': 'কোর্স সম্পূর্ণ',
  'Read': 'পড়ুন',
  'Listen': 'শুনুন',
  'Speak': 'বলুন',

  // Achievements
  'Milestones on your Korean journey': 'কোরিয়ান যাত্রার মাইলস্টোন',
  'Every lesson, streak and saved word unlocks something here. Achievements are saved to your account when you are signed in.':
    'প্রতিটি লেসন, স্ট্রিক আর সেভ করা শব্দ এখানে কিছু আনলক করে। সাইন ইন থাকলে অর্জনগুলো আপনার অ্যাকাউন্টে সেভ হয়।',
  'Total XP': 'মোট XP',
  'Lessons done': 'শেষ করা লেসন',
  'Day streak': 'দিনের স্ট্রিক',
  'First step': 'প্রথম পদক্ষেপ',
  'Complete your first lesson.': 'আপনার প্রথম লেসন শেষ করুন।',
  'Module 1 complete': 'মডিউল ১ সম্পূর্ণ',
  'Finish all 10 lessons in Module 1.': 'মডিউল ১-এর সব ১০টি লেসন শেষ করুন।',
  'Half way there': 'অর্ধেক পথ পেরিয়ে',
  'Complete 30 of the 60 lessons.': '৬০টি লেসনের মধ্যে ৩০টি শেষ করুন।',
  'Complete all 60 lessons.': 'সব ৬০টি লেসন শেষ করুন।',
  'Three-day streak': 'তিন দিনের স্ট্রিক',
  'Study on three days in a row.': 'টানা তিন দিন পড়ুন।',
  'Seven-day streak': 'সাত দিনের স্ট্রিক',
  'Study on seven days in a row.': 'টানা সাত দিন পড়ুন।',
  'Thirty-day streak': 'ত্রিশ দিনের স্ট্রিক',
  'Study on thirty days in a row.': 'টানা ত্রিশ দিন পড়ুন।',
  'Perfect test': 'নিখুঁত টেস্ট',
  'Score 100% on any daily test.': 'যেকোনো দৈনিক টেস্টে ১০০% স্কোর করুন।',
  'Word collector': 'শব্দ সংগ্রাহক',
  'Save 5 words to your bookmarks.': '৫টি শব্দ বুকমার্কে সেভ করুন।',
  'Word hoarder': 'শব্দের ভাণ্ডার',
  'Save 25 words to your bookmarks.': '২৫টি শব্দ বুকমার্কে সেভ করুন।',
  '100 XP': '১০০ XP',
  'Earn 100 XP.': '১০০ XP অর্জন করুন।',
  '1000 XP': '১০০০ XP',
  'Earn 1000 XP.': '১০০০ XP অর্জন করুন।',
  'One hour in': 'এক ঘণ্টা পূর্ণ',
  'Study for 60 minutes in total.': 'মোট ৬০ মিনিট পড়ুন।',
  'Daily challenge': 'দৈনিক চ্যালেঞ্জ',
  'Complete one daily challenge.': 'একটি দৈনিক চ্যালেঞ্জ শেষ করুন।',
  'Final exam passed': 'ফাইনাল পরীক্ষা পাস',
  'Pass the final exam.': 'ফাইনাল পরীক্ষায় পাস করুন।',
  'Saved to your account': 'আপনার অ্যাকাউন্টে সেভ হয়েছে',
  'Saved on this device': 'এই ডিভাইসে সেভ হয়েছে',
  'Unlocked just now': 'এইমাত্র আনলক হয়েছে',
  'Could not sync achievements. They are still saved on this device.':
    'অর্জন সিঙ্ক করা যায়নি। এগুলো এখনো এই ডিভাইসে সেভ আছে।',
  'Sign in to save your achievements to your account.':
    'অর্জন আপনার অ্যাকাউন্টে সেভ করতে সাইন ইন করুন।',
  'Sign in': 'সাইন ইন',

  // Profile
  'Your account': 'আপনার অ্যাকাউন্ট',
  'Final exam and certificate': 'ফাইনাল পরীক্ষা ও সার্টিফিকেট',
  'Saved words': 'সেভ করা শব্দ',
  Badges: 'ব্যাজ',
  'View achievements': 'অর্জন দেখুন',
  'Change Avatar or Set Avatar': 'অ্যাভাটার বদলান বা সেট করুন',
  'Choose a pre-designed avatar for your profile.': 'প্রোফাইলের জন্য তৈরি অ্যাভাটার বেছে নিন।',
  'Choose avatar': 'অ্যাভাটার বাছুন',

  // Notifications copy
  'HANGUL 60 · Study time': 'HANGUL 60 · পড়ার সময়',
  "Today's Korean lesson is still waiting. Set aside 20 minutes.":
    'আজকের কোরিয়ান লেসন এখনো অপেক্ষা করছে। ২০ মিনিট সময় রাখুন।',
};

export function translate(language: Language, key: string, vars?: Record<string, string | number>): string {
  const template = language === 'bn' ? BN[key] ?? key : key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : `{${name}}`,
  );
}

/** Exposed for tests: number of Bangla strings currently available. */
export function banglaKeyCount(): number {
  return Object.keys(BN).length;
}
