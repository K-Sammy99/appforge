-- Level 5 changes for the AppForge habit tracker.
-- Paste this into the Supabase SQL Editor and click Run.

-- 1. The database refuses empty or very long habit names, even if someone skips the app.
alter table public.habits
  add constraint habit_name_length check (char_length(name) between 1 and 60);

-- 2. Let a signed-in user delete their own account. Their habits go too (on delete cascade).
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;

-- 3. Only signed-in users may call it.
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
