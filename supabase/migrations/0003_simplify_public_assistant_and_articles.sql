-- ============================================================================
-- منصة يونس — Phase 3: simplify to public content site + open AI Assistant
-- ============================================================================

-- ----------------------------------------------------------------------------
-- The AI Assistant no longer requires login, so per-user chat history in the
-- database is no longer used (conversations now live client-side in the
-- browser). Drop the tables that existed only to serve that.
-- ----------------------------------------------------------------------------
drop table if exists public.messages;
drop table if exists public.conversations;

-- ----------------------------------------------------------------------------
-- Knowledge base must now be readable by anonymous visitors too, since the
-- assistant is public. Writing remains admin-only (unchanged).
-- ----------------------------------------------------------------------------
drop policy if exists "knowledge_documents: read for authenticated" on public.knowledge_documents;
create policy "knowledge_documents: public read" on public.knowledge_documents
  for select using (true);

drop policy if exists "knowledge_chunks: read for authenticated" on public.knowledge_chunks;
create policy "knowledge_chunks: public read" on public.knowledge_chunks
  for select using (true);

-- ----------------------------------------------------------------------------
-- Articles: the first admin-managed educational content type.
-- Public visitors see only published articles; admins manage everything.
-- ----------------------------------------------------------------------------
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  body text not null,
  category text not null default 'عام',
  cover_emoji text not null default '📘',
  published boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index articles_published_idx on public.articles (published, created_at desc);

alter table public.articles enable row level security;

create policy "articles: public read published" on public.articles
  for select using (published = true or public.current_role() = 'admin');

create policy "articles: admin write" on public.articles
  for all using (public.current_role() = 'admin')
  with check (public.current_role() = 'admin');
