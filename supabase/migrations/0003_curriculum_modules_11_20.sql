-- 0003: move the course to 8 modules and add Days 11–20.
-- Safe for existing data:
--   * No lesson id is changed or deleted (user_progress keeps pointing at the same lessons).
--   * Only the module_number of Days 8–10 changes (1 -> 2), which matches the new syllabus.
--   * Days 11–20 are inserted with ON CONFLICT DO NOTHING, so re-running is harmless.
-- Run once in: Supabase Dashboard → SQL Editor → New query → paste → Run.

-- 1. Allow module numbers 1–8 (the original constraint only allowed 1–6).
alter table public.lessons drop constraint if exists lessons_module_number_check;
alter table public.lessons
  add constraint lessons_module_number_check check (module_number between 1 and 8);

-- 2. Days 8–10 now belong to Module 2 (Essential Vocabulary). Content and ids are unchanged.
update public.lessons
set module_number = 2, updated_at = now()
where id between 8 and 10 and module_number <> 2;

-- 3. Add the lesson rows for Days 11–20 (content itself ships in the app bundle).
insert into public.lessons (id, day_number, module_number, title, description, is_published)
values
  (11, 11, 2, 'Dates, days, months and time', 'Say today’s day, the month, and the time in Korean.', true),
  (12, 12, 2, 'Family and relationships', 'Name your family members, and say who is older or younger.', true),
  (13, 13, 2, 'Countries, nationalities and languages', 'Name countries, say your nationality, and name the languages you know.', true),
  (14, 14, 2, 'Essential vocabulary assessment', 'Review Days 8–13 and check what you have learned in Module 2.', true),
  (15, 15, 3, 'Korean sentence structure (Subject–Object–Verb)', 'Korean puts the verb at the end. Learn the basic word order.', true),
  (16, 16, 3, '은/는 (topic particles)', 'Mark the topic of a sentence with 은 or 는.', true),
  (17, 17, 3, '이/가 (subject particles)', 'Mark the subject with 이 or 가, often for new information.', true),
  (18, 18, 3, '을/를 (object particles)', 'Mark the object of a verb with 을 or 를.', true),
  (19, 19, 3, '이에요/예요 (to be)', 'Say “is” and “is not” with 이에요, 예요 and 아니에요.', true),
  (20, 20, 3, '있어요/없어요 (existence and possession)', 'Say that something exists, that you have something, or that you do not have it.', true)
on conflict (id) do nothing;

-- 4. Sanity check (returns one row per module with lesson counts). Read-only.
-- select module_number, count(*) from public.lessons group by module_number order by module_number;
