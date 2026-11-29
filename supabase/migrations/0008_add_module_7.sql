-- Module 7: Listening and Speaking (Days 43-49).
-- Adds catalogue rows so user_progress.lesson_id (FK to lessons.id) can reference Days 43-49.

insert into public.lessons (id, day_number, module_number, title, description, learning_objectives, is_published) values
  (43, 43, 7, 'Listening: asking someone to repeat', 'When you did not catch something, ask politely for it again.', '["Ask someone to repeat with 다시 한 번 말해 주세요","Say you did not hear well with 잘 못 들었어요","Ask what someone said with 뭐라고요?"]', true),
  (44, 44, 7, 'Speaking: short replies', 'Answer simply with yes, no, okay and that is right.', '["Answer with 네, 아니요, 좋아요, 그래요","Confirm with 맞아요 and deny with 아니에요","Keep a conversation going with short replies"]', true),
  (45, 45, 7, 'Listening: phone calls', 'Answer a call, ask who is calling, and ask someone to wait.', '["Answer the phone with 여보세요","Ask who is calling with 누구세요?","Ask someone to wait with 잠시만요"]', true),
  (46, 46, 7, 'Speaking: small talk', 'Greet people, talk about the weather and ask about someone weekend.', '["Ask how someone is with 어떻게 지내요?","Answer with 잘 지내요","Make small talk about the weather and the weekend"]', true),
  (47, 47, 7, 'Listening: instructions and polite commands', 'Understand when someone asks you to come in, sit down or wait.', '["Understand -세요 commands","Know that 세요 here means please do","Respond with 네, 알겠어요"]', true),
  (48, 48, 7, 'Speaking: opinions and feelings', 'Say what you like, what you do not like, and what you think.', '["Say you like or dislike with 좋아요 and 싫어요","Describe something with 재미있어요","Give an opinion with 같아요"]', true),
  (49, 49, 7, 'Listening and speaking assessment', 'Review Days 43-48: repeating, short replies, phone calls, small talk, commands and opinions.', '["Ask someone to repeat and reply with short answers","Handle a phone call and make small talk","Understand polite commands and give an opinion"]', true)
on conflict (id) do nothing;
