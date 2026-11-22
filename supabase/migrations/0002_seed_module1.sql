-- Seeds the course catalogue for Days 1–10 (Module 1).
-- Lesson text is delivered from the bundled app data (src/data/lessons/module1.ts).
-- Days 11–60 are added in later migrations, only when their content is complete.
insert into public.lessons (id, day_number, module_number, title, description, is_published)
values
  (1,  1, 1, 'Vowels: the first 10 letters',            'Learn the 10 basic vowel letters and their sounds.', true),
  (2,  2, 1, 'Consonants: the first 10 letters',        'Learn 10 basic consonants and how they sound at the start of a syllable.', true),
  (3,  3, 1, 'Building syllable blocks',                'Combine consonants and vowels into readable blocks.', true),
  (4,  4, 1, 'Compound vowels',                         'Learn vowels made from two vowels, such as ㅐ, ㅔ, ㅘ, ㅢ.', true),
  (5,  5, 1, 'Tense and aspirated consonants',          'Hear the difference between plain, tense and breathy consonants.', true),
  (6,  6, 1, 'Final consonants (batchim)',              'Read the consonant at the bottom of a syllable.', true),
  (7,  7, 1, 'Reading real words',                      'Read everyday words built from the letters you have learned.', true),
  (8,  8, 1, 'Greetings and polite endings',            'Use the most important polite phrases in Korean.', true),
  (9,  9, 1, 'Numbers 1–10 (native Korean)',            'Count from one to ten with native Korean numbers.', true),
  (10, 10, 1, 'First sentences: introducing yourself',  'Say who you are and ask someone their name.', true)
on conflict (id) do nothing;
