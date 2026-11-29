-- Module 8: TOPIK I Foundation and Graduation (Days 50-60).
-- Adds catalogue rows so user_progress.lesson_id (FK to lessons.id) can reference Days 50-60.

insert into public.lessons (id, day_number, module_number, title, description, learning_objectives, is_published) values
  (50, 50, 8, 'Introduction to TOPIK I', 'Learn what TOPIK I tests and how to plan your study for the exam.', '["Know that TOPIK I has listening and reading parts","Plan your time for each part","Use the read the question first strategy"]', true),
  (51, 51, 8, 'Reading: signs and notices', 'Understand common signs such as caution, prohibited, entry and opening hours.', '["Read signs: caution, prohibited, entry and exit","Read opening hours","Find the key information in a notice"]', true),
  (52, 52, 8, 'Reading: short messages and notes', 'Understand short messages from friends, and notes about meetings and changes.', '["Find who, when and where in a short message","Understand change words","Reply to a message politely"]', true),
  (53, 53, 8, 'Listening: dates, times and places', 'Catch dates, times and places in short listening clips.', '["Understand dates and weekdays","Understand times with 시 and 분","Understand places"]', true),
  (54, 54, 8, 'Writing: simple descriptions', 'Write short sentences that describe a person, a place or a thing.', '["Describe a person with 이에요/예요 and adjectives","Describe a place with 있어요 and 없어요","Join two sentences with 그리고"]', true),
  (55, 55, 8, 'Vocabulary review: daily life', 'Review the everyday words from Modules 2 to 4.', '["Recall family, food, place and time words","Use each word in a short sentence","Choose the right word from a list"]', true),
  (56, 56, 8, 'Grammar review: particles and tenses', 'Review the particles and tense endings learned in Modules 3 and 5.', '["Use 은/는, 이/가, 을/를 correctly","Use 에 and 에서 for place","Use past, present and future endings"]', true),
  (57, 57, 8, 'Listening: dialogues and announcements', 'Follow short dialogues and public announcements.', '["Follow a two-person dialogue","Understand a short announcement","Recognise a question and its answer"]', true),
  (58, 58, 8, 'Practice test: mixed questions', 'Try a mixed set of listening and reading questions, and check your answers.', '["Answer mixed questions in a set time","Note the questions you missed","Plan review for the questions you missed"]', true),
  (59, 59, 8, 'Final review and self-introduction', 'Review the whole course and practise introducing yourself in Korean.', '["Introduce yourself with name, origin, job and hobbies","Use 저는 ... 이에요/예요 and 좋아해요","Give a short self-introduction without notes"]', true),
  (60, 60, 8, 'Graduation: course summary', 'Finish the course with a final check and a summary of what you learned.', '["Summarise what you learned in each module","Complete the final check with 70% or more","Set a plan for the next stage"]', true)
on conflict (id) do nothing;
