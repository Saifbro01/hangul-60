-- 0004: add Day 21 (Grammar assessment, Module 3). Safe to re-run.
insert into public.lessons (id, day_number, module_number, title, description, is_published)
values (21, 21, 3, 'Grammar assessment', 'Review Days 15–20: word order, the particles, 이에요/예요 and 있어요/없어요.', true)
on conflict (id) do nothing;
