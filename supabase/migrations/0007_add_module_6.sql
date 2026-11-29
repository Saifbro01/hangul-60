-- Module 6: Real Life in Korea (Days 36-42).
-- Adds catalogue rows so user_progress.lesson_id (FK to lessons.id) can reference Days 36-42.

insert into public.lessons (id, day_number, module_number, title, description, learning_objectives, is_published) values
  (36, 36, 6, 'Getting around: transport', 'Take the subway or bus, and say where you are going and where to get off.', '["Name common transport: subway, bus, taxi","Use 타다 (to get on) and 내리다 (to get off)","Ask where something is with 어디예요?"]', true),
  (37, 37, 6, 'Ordering food at a restaurant', 'Order a meal, ask for the menu, and say what you like.', '["Ask for something politely with 주세요","Ask for the menu with 메뉴 좀 주세요","Say what tastes good with 맛있어요"]', true),
  (38, 38, 6, 'In a café', 'Order a drink, choose hot or iced, and ask to eat here or take away.', '["Order a drink with a count and 주세요","Choose hot (따뜻한) or iced (아이스)","Say whether you eat here or take away"]', true),
  (39, 39, 6, 'Health: at the pharmacy and clinic', 'Say where it hurts and ask for medicine.', '["Say where it hurts with 아파요","Describe symptoms: fever and cough","Ask for medicine with 약 주세요"]', true),
  (40, 40, 6, 'Post office and bank: asking for a service', 'Send a letter and ask a clerk to do something for you with 아/어/해 주세요.', '["Use the stem + 아/어/해 주세요 to ask for help","Say you want to send a letter with 보내고 싶어요","Ask for a slower or repeated explanation"]', true),
  (41, 41, 6, 'Asking for help and emergencies', 'Ask for help, say you are lost or lost something, and call for help.', '["Ask for help with 도와주세요","Say you are lost or lost something","Know the emergency numbers 112 and 119"]', true),
  (42, 42, 6, 'Real life assessment', 'Review Days 36-41: transport, food, cafés, health, services and help.', '["Use 타다, 내리다 and 어디예요 for travel","Order food and drinks with 주세요","Describe symptoms and ask for help in a short conversation"]', true)
on conflict (id) do nothing;
