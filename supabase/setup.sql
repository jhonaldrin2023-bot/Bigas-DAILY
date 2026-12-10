-- Run this once in Supabase: SQL Editor > New query > paste > Run
create table if not exists public.backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.backups enable row level security;

create policy "read own backup"   on public.backups for select using (auth.uid() = user_id);
create policy "insert own backup" on public.backups for insert with check (auth.uid() = user_id);
create policy "update own backup" on public.backups for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own backup" on public.backups for delete using (auth.uid() = user_id);
