-- Add optional repository links to project details.
alter table public.projects add column if not exists github_url text;
