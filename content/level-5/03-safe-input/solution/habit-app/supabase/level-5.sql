-- Level 5 changes for the AppForge habit tracker.
-- Paste this into the Supabase SQL Editor and click Run.

-- 1. The database refuses empty or very long habit names, even if someone skips the app.
alter table public.habits
  add constraint habit_name_length check (char_length(name) between 1 and 60);
