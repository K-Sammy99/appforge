-- Habits table for the AppForge habit tracker.
-- Paste this into the Supabase SQL Editor and click Run.

-- 1. The table: one row per habit, owned by the user who created it.
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  done_dates text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 2. Turn on Row Level Security: nobody can see any row until a policy allows it.
alter table public.habits enable row level security;

-- 3. Let signed-in users use this table through the API (RLS still applies).
grant select, insert, update, delete on table public.habits to authenticated;

-- 4. Policies: each user can only see and change their own habits.
create policy "Users can view their own habits"
  on public.habits for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own habits"
  on public.habits for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own habits"
  on public.habits for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own habits"
  on public.habits for delete
  to authenticated
  using ((select auth.uid()) = user_id);
