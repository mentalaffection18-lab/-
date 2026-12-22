-- Выполни этот SQL в Supabase → SQL Editor.
create table if not exists public.votes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  choice text not null check (choice in ('best', 'bestest')),
  created_at timestamptz not null default now()
);

alter table public.votes enable row level security;

-- Клиент может добавить голос только от имени своего текущего пользователя.
drop policy if exists "Users can cast one vote" on public.votes;
create policy "Users can cast one vote"
on public.votes for insert to authenticated
with check (auth.uid() = user_id);

-- Не разрешаем читать строки голосов напрямую.
drop policy if exists "No direct vote reads" on public.votes;
create policy "No direct vote reads"
on public.votes for select to authenticated
using (false);

create or replace function public.vote_totals()
returns table(best bigint, bestest bigint, total bigint)
language sql
security definer
set search_path = ''
as $$
  select
    count(*) filter (where choice = 'best'),
    count(*) filter (where choice = 'bestest'),
    count(*)
  from public.votes;
$$;

revoke all on function public.vote_totals() from public;
grant execute on function public.vote_totals() to anon, authenticated;
grant insert on public.votes to authenticated;

-- В Supabase Dashboard включи Authentication → Sign In / Providers → Anonymous Sign-Ins.
