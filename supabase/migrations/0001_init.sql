-- ============================================================================
-- منصة يونس — Phase 1: auth + roles + core data foundation
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- profiles: one row per auth.users row, carries the app role
-- ----------------------------------------------------------------------------
create type public.user_role as enum ('admin', 'teacher', 'parent');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'parent',
  full_name text not null,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up.
-- Role defaults to 'parent'; admins upgrade roles manually or via the admin panel later.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'parent')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper used inside RLS policies to avoid recursive lookups against `profiles`.
create function public.current_role()
returns public.user_role
language sql
security definer set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ----------------------------------------------------------------------------
-- students
-- ----------------------------------------------------------------------------
create table public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  birth_date date,
  gender text,
  diagnosis text,
  skill_level text,
  class_name text,
  teacher_id uuid references public.profiles (id) on delete set null,
  parent_id uuid references public.profiles (id) on delete set null,
  progress smallint not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now()
);

create table public.student_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.evaluations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  domain_slug text not null,
  score smallint not null check (score between 0 and 100),
  recorded_by uuid not null references public.profiles (id) on delete cascade,
  recorded_at date not null default current_date
);

create index students_teacher_id_idx on public.students (teacher_id);
create index students_parent_id_idx on public.students (parent_id);
create index student_notes_student_id_idx on public.student_notes (student_id);
create index evaluations_student_id_idx on public.evaluations (student_id);

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.student_notes enable row level security;
alter table public.evaluations enable row level security;

-- profiles: everyone can read their own row; admins read/update all; users update own name/phone/avatar
create policy "profiles: read own" on public.profiles
  for select using (id = auth.uid() or public.current_role() = 'admin');

create policy "profiles: update own" on public.profiles
  for update using (id = auth.uid() or public.current_role() = 'admin');

create policy "profiles: admin insert" on public.profiles
  for insert with check (public.current_role() = 'admin');

-- students: parents see their own children, teachers see their assigned students, admins see all
create policy "students: select scoped" on public.students
  for select using (
    public.current_role() = 'admin'
    or teacher_id = auth.uid()
    or parent_id = auth.uid()
  );

create policy "students: admin/teacher insert" on public.students
  for insert with check (public.current_role() in ('admin', 'teacher'));

create policy "students: admin/teacher update" on public.students
  for update using (
    public.current_role() = 'admin' or teacher_id = auth.uid()
  );

create policy "students: admin delete" on public.students
  for delete using (public.current_role() = 'admin');

-- student_notes: visible to admin, the assigned teacher, and the linked parent; only staff write
create policy "student_notes: select scoped" on public.student_notes
  for select using (
    public.current_role() = 'admin'
    or exists (
      select 1 from public.students s
      where s.id = student_notes.student_id
        and (s.teacher_id = auth.uid() or s.parent_id = auth.uid())
    )
  );

create policy "student_notes: staff insert" on public.student_notes
  for insert with check (
    public.current_role() in ('admin', 'teacher')
    and author_id = auth.uid()
  );

-- evaluations: same read scope as notes; only staff record scores
create policy "evaluations: select scoped" on public.evaluations
  for select using (
    public.current_role() = 'admin'
    or exists (
      select 1 from public.students s
      where s.id = evaluations.student_id
        and (s.teacher_id = auth.uid() or s.parent_id = auth.uid())
    )
  );

create policy "evaluations: staff insert" on public.evaluations
  for insert with check (
    public.current_role() in ('admin', 'teacher')
    and recorded_by = auth.uid()
  );
