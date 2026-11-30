-- Esquema para sincronizar la historia y autorizar editores en Supabase.
-- Ejecuta este archivo una vez en el SQL Editor del proyecto conectado.
-- No incluye correos ni UID; agrega usuarios aprobados a karina_editors por UID.

create table if not exists public.karina_story (
  id integer primary key check (id = 1),
  owner uuid not null references auth.users(id),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.karina_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.karina_story enable row level security;
alter table public.karina_editors enable row level security;

revoke all on table public.karina_story from anon, authenticated;
revoke all on table public.karina_editors from anon, authenticated;
grant select on table public.karina_story to anon, authenticated;
grant insert, update on table public.karina_story to authenticated;
grant select on table public.karina_editors to authenticated;

drop policy if exists "Anyone can read the shared story" on public.karina_story;
create policy "Anyone can read the shared story"
  on public.karina_story for select to anon, authenticated using (true);

drop policy if exists "Editors can view only their own authorization" on public.karina_editors;
create policy "Editors can view only their own authorization"
  on public.karina_editors for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Authorized editors can create the shared story" on public.karina_story;
create policy "Authorized editors can create the shared story"
  on public.karina_story for insert to authenticated
  with check (
    owner = (select auth.uid())
    and exists (
      select 1 from public.karina_editors e
      where e.user_id = (select auth.uid())
    )
  );

drop policy if exists "Authorized editors can update the shared story" on public.karina_story;
create policy "Authorized editors can update the shared story"
  on public.karina_story for update to authenticated
  using (
    exists (
      select 1 from public.karina_editors e
      where e.user_id = (select auth.uid())
    )
  )
  with check (
    owner = (select auth.uid())
    and exists (
      select 1 from public.karina_editors e
      where e.user_id = (select auth.uid())
    )
  );

-- Agrega cada UID autorizado desde Table Editor. Ejemplo:
-- insert into public.karina_editors (user_id) values ('UID-DE-AUTH-USERS');
