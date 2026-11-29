-- Ejecuta este SQL en Supabase > SQL Editor > New query.
create table if not exists public.karina_story (
  id integer primary key check (id = 1),
  owner uuid not null references auth.users(id),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.karina_story enable row level security;
revoke all on table public.karina_story from anon, authenticated;
grant select on table public.karina_story to anon, authenticated;
grant insert, update on table public.karina_story to authenticated;

drop policy if exists "Anyone can read the shared story" on public.karina_story;
create policy "Anyone can read the shared story"
  on public.karina_story for select to anon, authenticated using (true);

drop policy if exists "Owner can create the shared story" on public.karina_story;
create policy "Owner can create the shared story"
  on public.karina_story for insert to authenticated
  with check ((select auth.uid()) = owner);

drop policy if exists "Owner can update the shared story" on public.karina_story;
create policy "Owner can update the shared story"
  on public.karina_story for update to authenticated
  using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);
