-- Restore the original bundled gita.webp portrait on the cover only.
-- This only clears the site's photo override. It does not delete any uploaded files.
insert into public.settings (key, value)
values ('photo_url', '')
on conflict (key) do update set value = excluded.value;
