-- Run once in Supabase SQL Editor (project mephi-supremacy)
alter table public.votes add column if not exists institute text;
create or replace function public.outcome_totals()
returns table(cool bigint, okay bigint, poor bigint, total bigint)
language sql security definer set search_path = ''
as $$
 select count(*) filter(where choice='cool'),
        count(*) filter(where choice='okay'),
        count(*) filter(where choice='poor'),
        count(*) from public.votes;
$$;
revoke all on function public.outcome_totals() from public;
grant execute on function public.outcome_totals() to anon, authenticated;
