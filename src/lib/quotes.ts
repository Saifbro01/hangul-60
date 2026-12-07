import type { Language } from './i18n';

export interface Quote {
  en: string;
  bn: string;
}

/** Short study-motivation lines shown under the dashboard greeting. */
export const QUOTES: Quote[] = [
  {
    en: 'One quiet hour today keeps the whole path moving.',
    bn: 'আজ এক ঘণ্টার নীরব পড়া পুরো পথটাকে এগিয়ে রাখবে।',
  },
  {
    en: 'Small steps every day become a language before you notice.',
    bn: 'প্রতিদিনের ছোট ছোট পদক্ষেপই একদিন ভাষা হয়ে ওঠে।',
  },
  {
    en: "You don't need perfect days — you need returning days.",
    bn: 'পারফেক্ট দিন লাগে না, ফিরে আসার দিনগুলোই যথেষ্ট।',
  },
  {
    en: 'Every Korean word you learn is a door opening.',
    bn: 'প্রতিটি নতুন কোরিয়ান শব্দ একটা দরজা খুলে দেয়।',
  },
  {
    en: 'Consistency beats intensity. Show up again today.',
    bn: 'তীব্রতার চেয়ে ধারাবাহিকতা বড়; আজও আবার হাজির হোন।',
  },
  {
    en: 'The alphabet felt impossible once too. Keep going.',
    bn: 'হরফগুলোও একসময় অসম্ভব লেগেছিল; চালিয়ে যান।',
  },
  {
    en: 'Twenty focused minutes beat two distracted hours.',
    bn: 'মনোযোগী বিশ মিনিট উদ্ভ্রান্ত দুই ঘণ্টার চেয়ে ভালো।',
  },
  {
    en: 'Speak badly today so you can speak well tomorrow.',
    bn: 'আজ ভুল করে বলুন, কাল ভালো বলতে শিখবেন।',
  },
  {
    en: 'Your future self is already fluent. Meet them halfway.',
    bn: 'ভবিষ্যতের আপনি ইতিমধ্যে সাবলীল; অর্ধেক পথ এগিয়ে যান।',
  },
  {
    en: 'Review is not repetition — it is remembering made easy.',
    bn: 'রিভিশন পুনরাবৃত্তি নয়, মনে রাখার সহজ উপায়।',
  },
  {
    en: 'A little every day is how 60 days becomes a habit.',
    bn: 'প্রতিদিন অল্প করলেই ৬০ দিন অভ্যাস হয়ে যায়।',
  },
  {
    en: 'Mistakes are proof you are practising, not failing.',
    bn: 'ভুল মানে আপনি অনুশীলন করছেন, ব্যর্থ হচ্ছেন না।',
  },
  {
    en: 'Listen first, understand second, speak third.',
    bn: 'আগে শুনুন, তারপর বুঝুন, শেষে বলুন।',
  },
  {
    en: "The hardest part is opening the lesson. You're already here.",
    bn: 'সবচেয়ে কঠিন কাজটা লেসন খোলা; আপনি ইতিমধ্যে এখানে।',
  },
  {
    en: 'Learn one sentence today; use it for a lifetime.',
    bn: 'আজ একটা বাক্য শিখুন, সারা জীবন কাজে লাগান।',
  },
  {
    en: 'Fluency is a habit disguised as talent.',
    bn: 'সাবলীলতা আসলে প্রতিভার ছদ্মবেশে থাকা একটা অভ্যাস।',
  },
];

/** How long each quote stays on screen before the next one. */
export const QUOTE_INTERVAL_MS = 12_000;

export function quoteText(quote: Quote, language: Language): string {
  return language === 'bn' ? quote.bn : quote.en;
}

/**
 * Picks a different quote index. `random` is injectable so the behaviour can
 * be tested without waiting for the timer.
 */
export function nextQuoteIndex(count: number, current: number, random: () => number = Math.random): number {
  if (count <= 1) return 0;
  const offset = Math.floor(random() * (count - 1)) + 1;
  return (current + offset) % count;
}
