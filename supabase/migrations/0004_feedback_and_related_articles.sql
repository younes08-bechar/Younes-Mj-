-- ============================================================================
-- منصة يونس — Phase 4: article embeddings (semantic "related articles") +
-- anonymous assistant feedback (👍/👎)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Articles get an embedding too, so the assistant can suggest genuinely
-- related articles after an answer (semantic match, not just category tags).
-- ----------------------------------------------------------------------------
alter table public.articles add column embedding vector(1536);

create index articles_embedding_idx on public.articles
  using ivfflat (embedding vector_cosine_ops) with (lists = 50);

create function public.match_articles(
  query_embedding vector(1536),
  match_count int default 3,
  min_similarity float default 0.25
)
returns table (
  id uuid,
  slug text,
  title text,
  excerpt text,
  category text,
  cover_emoji text,
  similarity float
)
language sql stable
as $$
  select
    a.id,
    a.slug,
    a.title,
    a.excerpt,
    a.category,
    a.cover_emoji,
    1 - (a.embedding <=> query_embedding) as similarity
  from public.articles a
  where a.published = true
    and a.embedding is not null
    and 1 - (a.embedding <=> query_embedding) >= min_similarity
  order by a.embedding <=> query_embedding
  limit match_count;
$$;

-- ----------------------------------------------------------------------------
-- Assistant feedback: anonymous 👍/👎 on AI answers. Write-only for the public
-- (no one can read others' feedback, including which question they asked);
-- only admins can review it, from the database directly for now.
-- ----------------------------------------------------------------------------
create table public.assistant_feedback (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  rating text not null check (rating in ('up', 'down')),
  sources text[],
  created_at timestamptz not null default now()
);

alter table public.assistant_feedback enable row level security;

create policy "assistant_feedback: anyone can submit" on public.assistant_feedback
  for insert with check (true);

create policy "assistant_feedback: admin can read" on public.assistant_feedback
  for select using (public.current_role() = 'admin');
