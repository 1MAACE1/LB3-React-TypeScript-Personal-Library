insert into public.genres (id, name) values 
  ('work', 'Прикладные'),
  ('motivational', 'Мотивационные'),
  ('adventuries', 'Приключения'),
  ('fantasy', 'Фантастика'),
  ('historical', 'Исторические')
on conflict (id) do update set name = excluded.name;