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
  'Day {day} of {total}': 'দিন {day} / {total}',
  'Day {day}': 'দিন {day}',
  'Day {day} login streak': 'দিন {day} স্ট্রিক',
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

  // Dashboard plan
  'Recommended next': 'এরপর আপনার জন্য',
  'Start lesson': 'পাঠ শুরু করুন',
  'cards due': 'কার্ড রিভিউ বাকি',
  'Practice today': 'আজকের অনুশীলন',
  'Final exam': 'চূড়ান্ত পরীক্ষা',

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

  // Saved words
  words: 'শব্দ',
  Remove: 'মুছুন',
  'Open saved words': 'সেভ করা শব্দ খুলুন',
  'Every word you bookmark, with search and CSV or Anki export.':
    'আপনার বুকমার্ক করা প্রতিটি শব্দ, সার্চ ও CSV বা Anki রপ্তানিসহ।',
  'Every word you bookmark lands here. Export the list to Excel, Google Sheets or Anki.':
    'আপনি যে শব্দ বুকমার্ক করেন সব এখানে জমা হয়। তালিকাটি Excel, Google Sheets বা Anki-তে রপ্তানি করুন।',
  'Search Korean, Bangla or English': 'কোরিয়ান, বাংলা বা ইংরেজিতে খুঁজুন',
  'No saved words yet': 'এখনো সেভ করা শব্দ নেই',
  'Tap the bookmark icon on any word in a lesson, and it will appear here.':
    'লেসনে যেকোনো শব্দের পাশে বুকমার্ক আইকনে চাপ দিন, সেটি এখানে দেখা যাবে।',
  'Nothing matches that search': 'এই সার্চে কিছু মেলেনি',
  'Try a different word or clear the search.': 'অন্য শব্দ দিয়ে দেখুন বা সার্চ মুছে দিন।',
  'Removed from saved words.': 'সেভ করা শব্দ থেকে মুছে ফেলা হয়েছে।',
  'Practice these in Smart revision': 'স্মার্ট রিভিশনে এগুলো অনুশীলন করুন',
  'Browse lessons': 'লেসন দেখুন',

  // Install app
  'Install app': 'অ্যাপ ইনস্টল করুন',
  'Add HANGUL 60 to your home screen and lessons keep working offline after the first visit.':
    'HANGUL 60 হোম স্ক্রিনে যোগ করুন; প্রথমবার খোলার পর লেসনগুলো অফলাইনেও চলবে।',
  'Installed — open HANGUL 60 from your home screen.':
    'ইনস্টল হয়েছে — হোম স্ক্রিন থেকে HANGUL 60 খুলুন।',
  'On iPhone or iPad: open the Share menu in Safari, then choose "Add to Home Screen".':
    'iPhone বা iPad-এ: Safari-র Share মেনু খুলে "Add to Home Screen" বেছে নিন।',
  'In Chrome or Edge, use the install icon in the address bar — or the browser menu → Install app.':
    'Chrome বা Edge-এ অ্যাড্রেস বারের ইনস্টল আইকন ব্যবহার করুন — অথবা ব্রাউজার মেনু → Install app।',

  // Account
  Account: 'অ্যাকাউন্ট',
  'Password and personal data': 'পাসওয়ার্ড ও ব্যক্তিগত তথ্য',
  'Change password': 'পাসওয়ার্ড বদলান',
  'New password': 'নতুন পাসওয়ার্ড',
  'Confirm new password': 'নতুন পাসওয়ার্ড আবার লিখুন',
  'Update password': 'পাসওয়ার্ড আপডেট করুন',
  'Password updated.': 'পাসওয়ার্ড আপডেট হয়েছে।',
  'Use at least 8 characters for the new password.': 'নতুন পাসওয়ার্ডে অন্তত ৮টি অক্ষর দিন।',
  'The two passwords do not match.': 'দুটি পাসওয়ার্ড মিলছে না।',
  'Saving…': 'সেভ হচ্ছে…',
  'Sign out': 'সাইন আউট',
  'Signed in — your progress syncs to this account.':
    'সাইন ইন করা আছে — আপনার অগ্রগতি এই অ্যাকাউন্টে সিঙ্ক হয়।',
  'Delete my data': 'আমার ডেটা মুছুন',
  'Delete my data…': 'আমার ডেটা মুছুন…',
  'Delete failed': 'মুছে ফেলা যায়নি',
  'unknown error': 'অজানা ত্রুটি',
  'Deleting…': 'মুছে ফেলা হচ্ছে…',
  'Yes, delete everything': 'হ্যাঁ, সব মুছে ফেলুন',
  'Confirm deleting all data': 'সব ডেটা মুছে ফেলার নিশ্চিতকরণ',
  'Delete all learning data and profile details? This cannot be undone.':
    'সব শেখার ডেটা ও প্রোফাইলের তথ্য মুছে ফেলবেন? এটি ফিরিয়ে আনা যাবে না।',
  'Removes lesson progress, quiz attempts, bookmarks and study history from this device and your account, and clears your profile name and avatar. Your email login stays until the project owner removes it.':
    'এই ডিভাইস ও আপনার অ্যাকাউন্ট থেকে লেসনের অগ্রগতি, কুইজের প্রচেষ্টা, বুকমার্ক ও পড়ার ইতিহাস মুছে দেয় এবং প্রোফাইলের নাম ও অ্যাভাটার খালি করে। প্রজেক্ট মালিক মুছে না দেওয়া পর্যন্ত আপনার ইমেইল লগইন থেকে যাবে।',
  'To remove the email login itself, open a request at': 'ইমেইল লগইন নিজে মুছতে চাইলে এখানে অনুরোধ খুলুন:',
  'Your learning data and profile details have been deleted.':
    'আপনার শেখার ডেটা ও প্রোফাইলের তথ্য মুছে ফেলা হয়েছে।',

  // Legal and misc
  Cancel: 'বাতিল',
  Certificate: 'সার্টিফিকেট',
  Open: 'খুলুন',
  'Privacy Policy': 'গোপনীয়তা নীতি',
  'Terms of Use': 'ব্যবহারের শর্তাবলি',
  'Privacy and terms': 'গোপনীয়তা ও শর্তাবলি',
  'What we store, and the rules for using HANGUL 60': 'আমরা কী সংরক্ষণ করি এবং HANGUL 60 ব্যবহারের নিয়ম',
  'All 60 days are finished. Take the final exam, then open your certificate.':
    'সব ৬০ দিন শেষ। ফাইনাল পরীক্ষা দিন, তারপর সার্টিফিকেট খুলুন।',
  'Reading 20 min · Listening 20 min · Speaking 20 min. A short test closes the day.':
    'পড়া ২০ মিনিট · শোনা ২০ মিনিট · বলা ২০ মিনিট। দিনের শেষে একটি ছোট পরীক্ষা।',
  'Start here': 'এখান থেকে শুরু',
  'Start Day 1': 'দিন ১ দিয়ে শুরু করুন',
  'New here? Start with Day 1': 'নতুন? দিন ১ দিয়ে শুরু করুন',
  'No lesson is locked — you can open anything. But begin with Day 1. The next day is always highlighted as "Start here".':
    'কোনো লেসন লক নেই — সবকিছু খুলতে পারবেন। তবে Day ১ দিয়ে শুরু করুন। পরের দিনটি সবসময় "Start here" চিহ্ন দিয়ে দেখানো হয়।',
  'Welcome, {name}': 'স্বাগতম, {name}',
  'Welcome to HANGUL 60': 'HANGUL 60-এ স্বাগতম',
  'Three small steps and you are learning Korean today.': 'তিনটি ছোট ধাপ, আজই কোরিয়ান শেখা শুরু।',
  'Choose your language': 'ভাষা বাছুন',
  'Begin with Hangul': 'হাঙ্গুল দিয়ে শুরু',
  'Day 1 teaches the first vowels. No previous Korean needed.':
    'Day ১-এ প্রথম স্বরবর্ণ শেখানো হয়। আগে কোরিয়ান জানার দরকার নেই।',
  'Twenty minutes each': 'প্রতিদিন বিশ মিনিট',
  'Read, listen and speak for about 20 minutes each, then a short test.':
    'পড়া, শোনা ও বলা — প্রতিটি প্রায় ২০ মিনিট, শেষে ছোট পরীক্ষা।',
  'One day at a time': 'একদিনে একটি পাঠ',
  'The dashboard always shows your next day. All lessons stay open if you want to look ahead.':
    'ড্যাশবোর্ড সবসময় পরের দিন দেখাবে। সামনে দেখতে চাইলে সব লেসন খোলা থাকে।',
  'Open the course map': 'কোর্স ম্যাপ খুলুন',
  'Skip to dashboard': 'ড্যাশবোর্ডে যান',
  'You can change the language later in Settings. Nothing here changes your learning progress.':
    'ভাষা পরে Settings থেকে বদলাতে পারবেন। এখানে কিছুতেই আপনার শেখার অগ্রগতি বদলায় না।',

  // Today’s plan
  'Today’s plan': 'আজকের পরিকল্পনা',
  'Saved-word practice': 'সেভ করা শব্দের অনুশীলন',
  saved: 'সেভ করা',
  'Progress preview': 'অগ্রগতির পূর্বদর্শন',
  'Current progress': 'বর্তমান অগ্রগতি',
  'If recommended lesson is complete': 'প্রস্তাবিত লেসন শেষ হলে',
  'Estimated time': 'আনুমানিক সময়',
  min: 'মিনিট',
  'Roughly, for what remains in this plan; full lessons and short practices are estimates.':
    'আনুমানিক, এই পরিকল্পনায় বাকি কাজের জন্য; পূর্ণ লেসন ও ছোট অনুশীলনের সময় অনুমান।',
  'open tasks today': 'আজকের খোলা কাজ',
  'completed now': 'এখন সম্পূর্ণ',
  'Practice saved words': 'সেভ করা শব্দ অনুশীলন',
  'Practice matching words': 'মিল পাওয়া শব্দ অনুশীলন',
  'Practice 8 weakest': 'দুর্বল ৮টি অনুশীলন',

  // Mistake review additions
  'Search mistake words': 'ভুল করা শব্দে খোঁজুন',

  // Accessibility
  'Skip to main content': 'মূল কনটেন্টে যান',

  // PWA polish
  'A new version is ready': 'নতুন সংস্করণ তৈরি',
  'Reload to get the latest lessons, practice and fixes. Your progress is not reset.':
    'নতুন লেসন, অনুশীলন ও সংশোধন পেতে reload করুন। আপনার অগ্রগতি reset হয় না।',
  Reload: 'Reload',
  Dismiss: 'বাদ দিন',
  'Dismiss update notice': 'আপডেট বার্তা বাদ দিন',

  // Cleaner dashboard, lessons and practice
  'Weakest skill': 'সবচেয়ে দুর্বল দক্ষতা',
  due: 'বাকি',
  'Fix what you miss': 'ভুলগুলো শুধরে নিন',
  '80 useful phrases for real life.': 'বাস্তব জীবনের ৮০টি দারকারি বাক্য।',
  'Two focused labs for reading and typing.': 'পড়া ও টাইপিংয়ের দুটি ফোকাসড ল্যাব।',
  'Syllable sprint, vocabulary and short passages.': 'সিলেবল স্প্রিন্ট, শব্দভাণ্ডার ও ছোট প্যাসেজ।',
  'Korean 2-set keyboard and key sequences.': 'কোরিয়ান ২-সেট কিবোর্ড ও কী সিকোয়েন্স।',
  'The full course': 'পুরো কোর্স',
  'Work through the days in order. Each lesson takes about 60 minutes.':
    'দিনগুলো ক্রমানুসারে শেষ করুন। প্রতিটি লেসনে প্রায় ৬০ মিনিট লাগে।',
  "No lesson is locked - you can open anything. Begin with Day 1; the next day is marked \"Start here\".":
    'কোনো লেসন লক নেই — যেকোনোটি খুলতে পারেন। Day 1 দিয়ে শুরু করুন; পরের দিনটি "Start here" চিহ্নিত।',
  'Try the guided learning path': 'গাইডেড লার্নিং পাথ দেখুন',
  'Four stages, eight units and mixed practice.': 'চারটি ধাপ, আটটি ইউনিট ও মিশ্র অনুশীলন।',
  'Search lessons by title or Korean word…': 'শিরোনাম বা কোরিয়ান শব্দ দিয়ে লেসন খুঁজুন…',
  'Search lessons': 'লেসন খুঁজুন',
  done: 'সম্পূর্ণ',
  Completed: 'সম্পূর্ণ',
  Now: 'এখন',
  'No lessons match your search.': 'আপনার খোঁজে কোনো লেসন মেলেনি।',
  'Every lesson stays open. The next day is always marked.': 'সব লেসন খোলা থাকে। পরের দিনটি সবসময় চিহ্নিত।',
  'Practise what you learn': 'যা শেখেন, তা অনুশীলন করুন',
  'Fix what you miss, then build reading, typing and real-life Korean.':
    'ভুলগুলো শুধরে নিন, তারপর পড়া, টাইপিং ও বাস্তব কোরিয়ান দক্ষতা বাড়ান।',
  'Fix & review': 'ভুল শুধরে নিন',
  Labs: 'ল্যাব',
  'Mistake Notebook': 'ভুলের নোটবুক',
  'Cards that return exactly when you are about to forget.': 'যে কার্ডগুলো ভুলে যাওয়ার ঠিক আগে ফিরে আসে।',
  'Wrong answers and weak skills collected in one place.': 'ভুল উত্তর আর দুর্বল দক্ষতা এক জায়গায়।',
  "Eight mixed questions from today's date.": 'আজকের তারিখ থেকে আটটি মিশ্র প্রশ্ন।',
  'Real-life Seoul and Busan phrases with quick quizzes.': 'বাস্তব সিউল ও বুসানের বাক্য, সাথে ছোট কুইজ।',
  'Build reading speed with sprints and short passages.': 'স্প্রিন্ট ও ছোট প্যাসেজে পড়ার গতি বাড়ান।',
  'Bookmarked words with search, CSV and Anki export.': 'বুকমার্ক করা শব্দ, খোঁজা, CSV ও Anki এক্সপোর্ট সহ।',
  'Due cards · schedule': 'বাকি কার্ড · সময়সূচি',
  'Weak words · insights': 'দুর্বল শব্দ · বিশ্লেষণ',
  '8 questions · daily': '৮টি প্রশ্ন · প্রতিদিন',
  '10 scenarios · 80 phrases': '১০ দৃশ্য · ৮০ বাক্য',
  'Sprint · words · passages': 'স্প্রিন্ট · শব্দ · প্যাসেজ',
  '2-set keyboard drills': '২-সেট কিবোর্ড ড্রিল',
  'Bookmarks · CSV · Anki': 'বুকমার্ক · CSV · Anki',
  'Want the full 60-day course?': 'পুরো ৬০ দিনের কোর্স চান?',
  'Go back to Lessons and continue where you left off.': 'Lessons-এ ফিরে যেখানে ছিলেন সেখান থেকেই চালিয়ে যান।',

  // Your week (profile insights)
  'Your week': 'আপনার সপ্তাহ',
  'Last seven days of study, plus the revision coming up.': 'গত সাত দিনের পড়াশোনা আর সামনের রিভিশন।',
  '{n}-day streak': '{n} দিনের স্ট্রিক',
  Lessons: 'লেসন',
  Accuracy: 'নির্ভুলতা',
  Minutes: 'মিনিট',
  Reviewed: 'রিভিউ হয়েছে',
  'Last 12 weeks': 'গত ১২ সপ্তাহ',
  'Active on {active} of the last {total} days': 'শেষ {total} দিনের মধ্যে {active} দিন সক্রিয়',
  Less: 'কম',
  More: 'বেশি',
  'Review forecast': 'রিভিশন পূর্বাভাস',
  'Next 7 days': 'আগামী ৭ দিন',
  overdue: 'সময় পার হয়েছে',

  // Listening lab
  'Ear training': 'কান তৈরি',
  'Listening lab': 'শ্রবণ ল্যাব',
  'Train your ear on sounds that are easy to mix up.': 'সহজে গুলিয়ে ফেলা শব্দগুলো কানে তালিম দিন।',
  '10 rounds · minimal pairs': '১০ রাউন্ড · কাছাকাছি শব্দ',
  'Drill complete': 'ড্রিল শেষ',
  'You scored {score} out of {total}.': 'আপনি {total} এর মধ্যে {score} পেয়েছেন।',
  'Start again': 'আবার শুরু',
  'Back to Practice Lab': 'প্র্যাকটিস ল্যাবে ফিরুন',
  'This drill does not change your progress.': 'এই ড্রিল আপনার প্রোগ্রেস বদলায় না।',
  'Round {n} of {total}': 'রাউন্ড {n} / {total}',
  'Score {score}': 'স্কোর {score}',
  'Which one did you hear?': 'কোনটা শুনলেন?',
  'Playing…': 'বাজছে…',
  'Play again': 'আবার শুনুন',
  'Play sound': 'শব্দ শুনুন',
  Slow: 'ধীরে',
  'Choose what you heard': 'যা শুনেছেন সেটা বাছুন',
  'Correct!': 'ঠিক আছে!',
  'Not quite — the answer is {answer}.': 'ঠিক হয়নি — উত্তর {answer}।',
  'See result': 'ফলাফল দেখুন',
  Next: 'পরেরটি',

  // Quick search
  Search: 'খুঁজুন',
  'Search lessons, words and pages': 'লেসন, শব্দ আর পেজ খুঁজুন',
  Results: 'ফলাফল',
  'No matches. Try a lesson title, a Korean word or a page.':
    'কিছু পাওয়া যায়নি। লেসনের নাম, কোরিয়ান শব্দ বা পেজ লিখে দেখুন।',
  'Quick links': 'দ্রুত লিংক',
  '↑↓ to navigate · ↵ to open': '↑↓ দিয়ে চলুন · ↵ দিয়ে খুলুন',
  '{n} results': '{n} টি ফলাফল',
  Lesson: 'লেসন',
  Word: 'শব্দ',
  Page: 'পেজ',
  'Today’s plan and progress': 'আজকের পরিকল্পনা ও অগ্রগতি',
  'All eight modules at a glance': 'আটটি মডিউল এক নজরে',
  'Browse all 60 days': '৬০ দিনের সব লেসন দেখুন',
  'Every practice mode in one place': 'সব প্র্যাকটিস এক জায়গায়',
  'Spaced-repetition cards': 'স্পেসড রিপিটিশন কার্ড',
  'Bookmarks, CSV and Anki export': 'বুকমার্ক, CSV ও Anki এক্সপোর্ট',
  'Wrong answers and weak skills': 'ভুল উত্তর আর দুর্বল দক্ষতা',
  'Eight mixed questions today': 'আজকের আটটি মিশ্র প্রশ্ন',
  'Sprints and short passages': 'স্প্রিন্ট আর ছোট প্যাসেজ',
  'Minimal-pair ear training': 'কাছাকাছি শব্দের কান-প্রশিক্ষণ',
  'Real-life Seoul and Busan phrases': 'সিউল ও বুসানের বাস্তব বাক্য',
  'Badges and milestones': 'ব্যাজ ও মাইলস্টোন',
  'Your account, week and progress file': 'আপনার অ্যাকাউন্ট, সপ্তাহ ও প্রোগ্রেস ফাইল',
  'Thirty questions to finish the course': 'কোর্স শেষ করার ৩০টি প্রশ্ন',
  'Print or save your certificate': 'সার্টিফিকেট প্রিন্ট বা সেভ করুন',
  'Audio, language, reminders and appearance': 'অডিও, ভাষা, রিমাইন্ডার ও চেহারা',
  'First-day guide': 'প্রথম দিনের গাইড',

  // Profile, certificate, audio player and shared chrome
  'You have passed the final exam. Your certificate is ready.': 'আপনি ফাইনাল পরীক্ষায় পাস করেছেন। আপনার সার্টিফিকেট তৈরি।',
  'All 60 lessons are complete. Take the final exam to earn your certificate.': '৬০টি লেসন শেষ। সার্টিফিকেট পেতে ফাইনাল পরীক্ষা দিন।',
  'Complete all {total} lessons to unlock the final exam ({done} of {total} done).':
    'ফাইনাল পরীক্ষা খুলতে সব {total}টি লেসন শেষ করুন ({total}টির মধ্যে {done}টি হয়েছে)।',
  'Guest — progress is saved on this device only': 'গেস্ট — প্রোগ্রেস শুধু এই ডিভাইসে সেভ থাকে',
  'Sign in to save to your account': 'অ্যাকাউন্টে সেভ করতে সাইন ইন করুন',
  'Display name': 'প্রদর্শনের নাম',
  'Saved. Your display name is now "{name}".': 'সেভ হয়েছে। আপনার প্রদর্শনের নাম এখন "{name}"।',
  'Profile updated.': 'প্রোফাইল আপডেট হয়েছে।',
  Saved: 'সেভ হয়েছে',
  'Save profile': 'প্রোফাইল সেভ করুন',
  'Your progress file': 'আপনার প্রোগ্রেস ফাইল',
  'Export a backup as JSON, or restore from one. Imported files are checked before use.':
    'JSON হিসেবে ব্যাকআপ এক্সপোর্ট করুন, বা ফাইল থেকে রিস্টোর করুন। ইমপোর্টের আগে ফাইল চেক করা হয়।',
  'Export JSON': 'JSON এক্সপোর্ট',
  'Import JSON': 'JSON ইমপোর্ট',
  'Progress exported.': 'প্রোগ্রেস এক্সপোর্ট হয়েছে।',
  'Progress imported.': 'প্রোগ্রেস ইমপোর্ট হয়েছে।',
  'That file is too large to be a progress file.': 'ফাইলটি প্রোগ্রেস ফাইলের জন্য বড়।',
  'The file is not valid JSON.': 'ফাইলটি বৈধ JSON নয়।',
  'Progress has been reset.': 'প্রোগ্রেস রিসেট হয়েছে।',
  'Reset failed: {message}': 'রিসেট ব্যর্থ: {message}',
  'Reset progress': 'প্রোগ্রেস রিসেট',
  'This deletes all lesson progress, test scores, bookmarks and study history':
    'এতে সব লেসনের প্রোগ্রেস, টেস্ট স্কোর, বুকমার্ক ও পড়াশোনার ইতিহাস মুছে যাবে',
  ' on this device and in your account': ' এই ডিভাইসে ও আপনার অ্যাকাউন্টে',
  ' on this device': ' এই ডিভাইসে',
  '. It cannot be undone.': '। এটি পূর্বাবস্থায় ফেরানো যাবে না।',
  'Reset progress…': 'প্রোগ্রেস রিসেট করুন…',
  'Are you sure you want to delete all progress?': 'আপনি কি নিশ্চিত, সব প্রোগ্রেস মুছে ফেলতে চান?',
  'Yes, reset everything': 'হ্যাঁ, সব রিসেট করুন',
  'Resetting…': 'রিসেট হচ্ছে…',
  'Your progress stays in your account. Sign in again to continue.': 'আপনার প্রোগ্রেস অ্যাকাউন্টে থাকবে। আবার সাইন ইন করে চালিয়ে যান।',
  'You have been signed out.': 'আপনি সাইন আউট হয়েছেন।',
  'Audio playback is not supported in this browser.': 'এই ব্রাউজারে অডিও প্লেব্যাক সাপোর্ট নেই।',
  'Play {text}': '{text} শুনুন',
  Play: 'শুনুন',
  Pause: 'বিরতি',
  Resume: 'চালিয়ে যান',
  Replay: 'আবার শুনুন',
  Stop: 'বন্ধ করুন',
  'Normal speed': 'স্বাভাবিক গতি',
  'Slow practice': 'ধীরে অনুশীলন',
  'No Korean voice is installed on this device, so the app plays online audio instead (needs internet). For offline audio, install a Korean speech voice in your system settings.':
    'এই ডিভাইসে কোনো কোরিয়ান ভয়েস ইনস্টল নেই, তাই অ্যাপ অনলাইনে অডিও বাজায় (ইন্টারনেট লাগবে)। অফলাইন অডিওর জন্য সিস্টেম সেটিংসে কোরিয়ান ভয়েস ইনস্টল করুন।',
  'Your certificate is not ready yet.': 'আপনার সার্টিফিকেট এখনও তৈরি হয়নি।',
  'Complete all 60 lessons and pass the final exam (70% or more) to earn it.':
    'সার্টিফিকেট পেতে ৬০টি লেসন শেষ করে ফাইনাল পরীক্ষায় পাস করুন (৭০% বা তার বেশি)।',
  'Go to the final exam': 'ফাইনাল পরীক্ষায় যান',
  'Print or save as PDF': 'প্রিন্ট বা PDF সেভ করুন',
  'Certificate of Completion': 'সমাপন সার্টিফিকেট',
  'This certifies that': 'এতদ্বারা প্রমাণিত যে',
  'has completed the 60-day Korean course: Hangul, vocabulary, grammar, listening, speaking and TOPIK I foundations, and passed the final exam with {score}%.':
    '৬০ দিনের কোরিয়ান কোর্স সম্পন্ন করেছেন: হাঙ্গুল, শব্দভাণ্ডার, ব্যাকরণ, শ্রবণ, বলা ও TOPIK I ভিত্তি, এবং {score}% নিয়ে ফাইনাল পরীক্ষায় পাস করেছেন।',
  Learner: 'শিক্ষার্থী',
  Advertisement: 'বিজ্ঞাপন',
  'Something went wrong': 'কিছু একটা ভুল হয়েছে',
  'This page hit an unexpected error. Your saved progress is safe — try again, or reload the app.':
    'এই পেজে অপ্রত্যাশিত ত্রুটি হয়েছে। আপনার সেভ করা প্রোগ্রেস নিরাপদ — আবার চেষ্টা করুন, বা অ্যাপ রিলোড করুন।',
  'Try again': 'আবার চেষ্টা করুন',
  'Reload the app': 'অ্যাপ রিলোড করুন',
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
