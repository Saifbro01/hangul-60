-- 0005: add Module 4 (Everyday Communication), Days 22–28. Safe to re-run.
insert into public.lessons (id, day_number, module_number, title, description, is_published)
values
  (22, 22, 4, 'Korean question words', 'Ask who, what, where, when, why, how and how much.', true),
  (23, 23, 4, 'Introducing yourself and your country', 'Say your name, age, job, university and hometown.', true),
  (24, 24, 4, 'Talking about your family members', 'Describe the people in your family: parents, siblings, relatives and how many live together.', true),
  (25, 25, 4, 'Food and drinks', 'Order food and drinks, and describe how things taste.', true),
  (26, 26, 4, 'Shopping and asking prices', 'Ask the price, say something is expensive, and pay or ask for a receipt.', true),
  (27, 27, 4, 'Places and directions', 'Ask where something is, and understand simple directions.', true),
  (28, 28, 4, 'Everyday conversation assessment', 'Review Days 22–27 in one everyday conversation.', true)
on conflict (id) do nothing;
