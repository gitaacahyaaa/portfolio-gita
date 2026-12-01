-- Run in Supabase → SQL Editor for a new project or to upgrade the existing portfolio.
-- Safe to rerun. Public visitors can read; signed-in admins can edit through admin.html.

create table if not exists public.skills (
  id bigint generated always as identity primary key,
  name text unique not null,
  size int not null default 2 check (size between 1 and 3),
  level text not null default 'Used in projects',
  sort_order int not null default 0
);
alter table public.skills add column if not exists size int not null default 2;
alter table public.skills add column if not exists level text not null default 'Used in projects';
alter table public.skills add column if not exists sort_order int not null default 0;

create table if not exists public.interests (
  id bigint generated always as identity primary key,
  name text unique not null,
  sort_order int not null default 0
);
alter table public.interests add column if not exists sort_order int not null default 0;

create table if not exists public.settings (key text primary key, value text);

create table if not exists public.projects (
  id bigint generated always as identity primary key,
  name text not null,
  description text default '',
  image_url text,
  gallery_urls text[] not null default '{}',
  demo_url text,
  github_url text,
  skills text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.projects add column if not exists description text default '';
alter table public.projects add column if not exists image_url text;
alter table public.projects add column if not exists gallery_urls text[] not null default '{}';
alter table public.projects add column if not exists demo_url text;
alter table public.projects add column if not exists github_url text;
alter table public.projects add column if not exists skills text[] not null default '{}';
alter table public.projects add column if not exists sort_order int not null default 0;
alter table public.projects add column if not exists created_at timestamptz not null default now();
create unique index if not exists projects_name_key on public.projects (name);

alter table public.skills enable row level security;
alter table public.interests enable row level security;
alter table public.settings enable row level security;
alter table public.projects enable row level security;

do $$ declare t text; begin
  foreach t in array array['skills','interests','settings','projects'] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do nothing;
drop policy if exists "public read images" on storage.objects;
create policy "public read images" on storage.objects for select using (bucket_id = 'project-images');
drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects for insert to authenticated with check (bucket_id = 'project-images');
drop policy if exists "admin edit images" on storage.objects;
create policy "admin edit images" on storage.objects for update to authenticated using (bucket_id = 'project-images');
drop policy if exists "admin delete images" on storage.objects;
create policy "admin delete images" on storage.objects for delete to authenticated using (bucket_id = 'project-images');

-- Keep the original content grounded in the supplied project descriptions.
insert into public.skills (name, size, level, sort_order) values
 ('HTML',3,'Used in projects',1),('CSS',3,'Used in projects',2),('JavaScript',3,'Used in projects',3),
 ('React',2,'Used in projects',4),('Java (OOP)',2,'Used in projects',5),('C++',2,'Used in projects',6),
 ('Arduino',2,'Used in projects',7),('Tinkercad',1,'Used in projects',8),('Git & GitHub',1,'Used in projects',9),('UI Design',2,'Used in projects',10)
on conflict (name) do nothing;
delete from public.skills where name = 'Data Structures';

insert into public.projects (name, description, skills, sort_order) values
 ('Geelume','A skincare routine app with a skin tracker, designed in Figma and built as a responsive web app in React.',array['React','JavaScript','HTML','CSS','UI Design','Git & GitHub'],1),
 ('Deadline Odyssey','A pixel-art RPG that turns college assignments into quests. Finish them early and earn more XP.',array['JavaScript','HTML','CSS','UI Design'],2),
 ('Loreva','A pixel-art quiz adventure with monster battles, a teacher panel, and package codes for each quiz.',array['JavaScript','HTML','CSS'],3),
 ('Knightly','A chess learning site: lessons, guided openings, puzzles, and a Stockfish opponent with three levels.',array['JavaScript','HTML','CSS','UI Design'],4),
 ('Daymark','A mobile-first daily to-do list with an editorial journal look and progress that saves in the browser.',array['JavaScript','HTML','CSS','UI Design'],5),
 ('Dona''s Donut','A donut catalog for a small online shop. Pick flavors, fill the cart, and send the order on WhatsApp.',array['JavaScript','HTML','CSS'],6),
 ('Bali Food Map','A desktop app concept for Balinese food and local stories: catalog, warung info, favorites, and collections.',array['Java (OOP)'],7),
 ('Distance Indicator','An Arduino Uno circuit with an HC-SR04 sensor and three LEDs that show how close an object is.',array['Arduino','C++'],8),
 ('Smart Bedroom','A Tinkercad simulation of a bedroom light that switches on automatically using an LDR and a PIR sensor.',array['Arduino','Tinkercad'],9)
on conflict (name) do nothing;

insert into public.interests (name, sort_order) values
 ('Web development',1),('Game design',2),('UI design',3),('Arduino & electronics',4)
on conflict (name) do nothing;

insert into public.settings (key,value) values
 ('name','Gita Cahya'),('page_title','Gita Cahya — Portfolio'),('page_description','Portfolio of Gita Cahya: web apps, games, and Arduino projects.'),('role','Informatics Education Student'),('hero_title','PORTFOLIO'),
 ('brand_label','Creative Portfolio'),('footer_label','Portfolio 2026'),('toc_heading','Table of contents'),
 ('toc_text','Web apps, games, and a few Arduino circuits I built while studying Informatics Education. Pick a section to jump straight to it.'),
 ('toc_intro_label','Introduction'),('toc_about_label','About me'),('toc_skills_label','Tech stack'),('toc_projects_label','Project portfolio'),('toc_contact_label','Contact'),('toc_thanks_label','Thank you'),
 ('intro_heading','Introduction'),('intro_text','Hi, I''m Gita. I like turning an idea into something people can click, play, and use. I started with plain HTML, CSS and JavaScript and I''m still learning something new with every project.'),
 ('about_heading','About me'),('about_1','I''m a student in Informatics Education, currently in my third semester. I study how to build software and how to teach it, and I use my own projects as the practice ground.'),
 ('about_2','My projects range from a pixel-art quiz game to a skincare routine app, a chess learning site, and small Arduino circuits. I care about layouts that feel designed rather than templated.'),
 ('skills_heading','Tech stack'),('skills_note','Choose a skill to see the projects where I used it.'),('skill_back_label','Back to tech stack'),('empty_skill_text','No project with this skill yet. I''m still learning it.'),('modal_demo_label','View demo'),('github_link_label','Lihat di GitHub'),('modal_close_label','Close project details'),('next_section_label','Next section'),('projects_heading','Project portfolio'),('contact_heading','Contact'),('thanks_heading','Thank you'),
 ('email','gitaacahyaaa@gmail.com'),('email_label','Email'),('instagram','https://instagram.com/gittaaccn'),('instagram_label','Instagram'),('github','https://github.com/gitaacahyaaa'),('github_label','GitHub'),('linkedin','https://www.linkedin.com/in/ni-luh-gede-gita-cahya-narayani-746859376'),('linkedin_label','LinkedIn')
on conflict (key) do nothing;
