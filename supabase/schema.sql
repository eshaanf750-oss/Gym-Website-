-- Run once in the Supabase SQL editor. Each person can reach only their own row.
create table public.plans (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb check (data is null or octet_length(data::text) < 500000), -- null means the plan was deleted
  rev integer not null default 1 check (rev > 0),
  updated_at timestamptz not null default now()
);

alter table public.plans enable row level security;
revoke all on public.plans from anon, authenticated;
grant select, insert, update, delete on public.plans to authenticated;

create policy "own plan" on public.plans for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Lets a logged-in person delete their own account. The plan goes with it.
create function public.delete_my_account() returns void
language sql security definer set search_path = ''
as $$ delete from auth.users where id = (select auth.uid()) $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
