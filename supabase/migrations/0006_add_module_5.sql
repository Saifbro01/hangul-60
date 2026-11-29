-- Module 5: Verbs and Tenses (Days 29-35).
-- Adds catalogue rows so user_progress.lesson_id (FK to lessons.id) can reference Days 29-35.

insert into public.lessons (id, day_number, module_number, title, description, learning_objectives, is_published) values
  (29, 29, 5, 'Korean verb dictionary forms', 'Learn how verbs look in the dictionary, and find the stem.', '["Recognise a dictionary verb: it always ends in 다","Find the stem by removing 다","Know that 하다 verbs follow their own pattern"]', true),
  (30, 30, 5, 'Present tense (아요/어요)', 'Make the polite present tense from the stem.', '["Use 아요 when the last stem vowel is ㅏ or ㅗ","Use 어요 for all other vowels","Use 해요 for 하다 verbs"]', true),
  (31, 31, 5, 'Past tense (았어요/었어요)', 'Talk about what happened, using the past tense.', '["Use 았어요 after ㅏ or ㅗ stems","Use 었어요 after other stems","Use 했어요 for 하다 verbs"]', true),
  (32, 32, 5, 'Future tense ((으)ㄹ 거예요)', 'Talk about plans and what will happen, using 거예요.', '["Use ㄹ 거예요 after a vowel stem","Use 을 거예요 after a consonant stem","Say what you are going to do next"]', true),
  (33, 33, 5, 'Negation (안/못)', 'Say "I do not" with 안, and "I cannot" with 못.', '["Use 안 to say do not as a choice","Use 못 to say cannot","Know that 모르다 becomes 몰라요"]', true),
  (34, 34, 5, 'Expressing wants (고 싶어요)', 'Say what you want to do with 고 싶어요.', '["Build I want to with stem + 고 싶어요","Use the pattern with 하다 verbs","Make a short wish list in Korean"]', true),
  (35, 35, 5, 'Verb and tense assessment', 'Review Days 29-34: dictionary forms, present, past, future, negation and wants.', '["Change a verb to present, past and future polite forms","Use 안 and 못 correctly","Use 고 싶어요 to say what you want to do"]', true)
on conflict (id) do nothing;
